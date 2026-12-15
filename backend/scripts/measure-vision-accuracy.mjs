#!/usr/bin/env node
// Measures the accuracy of the live /api/vision-scan endpoint on held-out
// single-ingredient photos from the training test split.
//
// Usage:
//   cd backend && node scripts/measure-vision-accuracy.mjs [--per-class=1] [--api=http://localhost:5001]
//
// The server must be running with a valid GROQ_API_KEY.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BACKEND = path.resolve(HERE, '..');
const ROOT = path.resolve(BACKEND, '..');
dotenv.config({ path: path.join(BACKEND, '.env') });

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.split('=').slice(1).join('=') : fallback;
};
const API = arg('api', 'http://localhost:5001');
const PER_CLASS = Number(arg('per-class', '1'));

const dataDir = path.join(ROOT, 'training', 'data', 'processed-ingredients');
const classMap = JSON.parse(fs.readFileSync(path.join(dataDir, 'class_map.json'), 'utf8'));
const records = fs
  .readFileSync(path.join(dataDir, 'manifest.jsonl'), 'utf8')
  .trim()
  .split('\n')
  .map((line) => JSON.parse(line))
  .filter((r) => r.split === 'test' && r.kind === 'ingredient');

// Accept common naming variants the vision model may return.
const ALIASES = {
  chilli_pepper: ['chili', 'chilli', 'chili pepper', 'chilli pepper', 'red chili', 'green chili', 'hot pepper', 'jalapeno', 'jalapeño'],
  jalepeno: ['jalapeno', 'jalapeño', 'jalapeno pepper', 'chili'],
  raddish: ['radish', 'daikon'],
  soy_beans: ['soybean', 'soy bean', 'soybeans', 'edamame', 'soya'],
  sweetcorn: ['corn', 'sweetcorn', 'sweet corn', 'baby corn'],
  sweetpotato: ['sweet potato', 'sweetpotato', 'yam'],
  lemon_lime: ['lemon', 'lime', 'lemons', 'limes'],
  lettuce_salad_greens: ['lettuce', 'salad greens', 'salad', 'romaine'],
  bell_peppers_capsicum: ['bell pepper', 'capsicum', 'sweet pepper'],
  eggplant_brinjal: ['eggplant', 'brinjal', 'aubergine'],
  green_peas: ['green peas', 'peas', 'pea'],
};

const singular = (t) => {
  if (t.endsWith('ies')) return `${t.slice(0, -3)}y`;
  if (t.endsWith('oes')) return t.slice(0, -2);
  if (t.endsWith('s') && !t.endsWith('ss')) return t.slice(0, -1);
  return t;
};
const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const tokens = (s) => norm(s).split(' ').filter(Boolean).map(singular);

const matchesExpected = (detectedName, cls) => {
  const expectedNames = [cls.canonical || cls.name, cls.name, ...(ALIASES[cls.slug] || [])];
  const d = norm(detectedName);
  if (!d) return false;
  for (const eRaw of expectedNames) {
    const e = norm(eRaw);
    if (!e) continue;
    if (d === e || d.includes(e) || e.includes(d)) return true;
    const dTokens = tokens(d);
    const eTokens = tokens(e);
    if (eTokens.some((t) => t.length > 2 && dTokens.some((dt) => dt.includes(t) || t.includes(dt)))) return true;
  }
  return false;
};

const bySlug = new Map(classMap.classes.map((c) => [c.slug, c]));
const pools = new Map();
for (const record of records) {
  const slug = record.labels[0];
  if (!pools.has(slug)) pools.set(slug, []);
  pools.get(slug).push(record);
}

const cases = [];
for (const cls of classMap.classes) {
  const pool = pools.get(cls.slug) || [];
  let added = 0;
  for (const record of pool) {
    if (added >= PER_CLASS) break;
    const file = path.join(ROOT, 'training', 'data', record.image);
    if (!fs.existsSync(file)) continue;
    cases.push({ cls, file });
    added += 1;
  }
}

if (cases.length === 0) {
  console.error('No test images found under training/data/processed-ingredients. Aborting.');
  process.exit(1);
}

console.log(`Testing ${cases.length} held-out photos (${PER_CLASS} per class) against ${API}/api/vision-scan\n`);

const rows = [];
for (const { cls, file } of cases) {
  const expected = cls.canonical || cls.name;
  const started = Date.now();
  let result;
  try {
    const form = new FormData();
    form.append('image', new Blob([fs.readFileSync(file)], { type: 'image/jpeg' }), path.basename(file));
    const res = await fetch(`${API}/api/vision-scan`, { method: 'POST', body: form });
    result = await res.json();
  } catch (err) {
    result = { success: false, message: err.message, data: [] };
  }
  const ms = Date.now() - started;
  const detected = Array.isArray(result.data) ? result.data : [];
  const names = detected.map((d) => d.name);
  const hitAny = names.some((n) => matchesExpected(n, cls));
  const hitTop1 = names.length > 0 && matchesExpected(names[0], cls);
  const exact = hitAny && names.length === 1;

  rows.push({ expected, names, hitAny, hitTop1, exact, ms, source: result.source, ok: result.success });
  console.log(
    `${result.success ? (hitAny ? 'HIT ' : 'MISS') : 'ERR '} ${expected.padEnd(24)} -> ${
      names.length ? names.join(', ') : (result.message || 'no items')
    } (${ms}ms)`
  );
}

const n = rows.length;
const pct = (x) => `${((x / n) * 100).toFixed(1)}%`;
const found = rows.filter((r) => r.hitAny).length;
const top1 = rows.filter((r) => r.hitTop1).length;
const exact = rows.filter((r) => r.exact).length;
const errors = rows.filter((r) => !r.ok).length;
const avgMs = Math.round(rows.reduce((a, r) => a + r.ms, 0) / n);
const totalItems = rows.reduce((a, r) => a + r.names.length, 0);

console.log('\n===== SUMMARY =====');
console.log(`Photos tested:              ${n}`);
console.log(`Expected ingredient found:  ${found}/${n} (${pct(found)})`);
console.log(`Correct as first item:      ${top1}/${n} (${pct(top1)})`);
console.log(`Exact single item returned: ${exact}/${n} (${pct(exact)})`);
console.log(`Average items returned:     ${(totalItems / n).toFixed(2)}`);
console.log(`Request errors:             ${errors}`);
console.log(`Average response time:      ${avgMs}ms`);

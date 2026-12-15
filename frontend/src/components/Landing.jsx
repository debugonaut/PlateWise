import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Camera,
  ChefHat,
  ClipboardCheck,
  Compass,
  Moon,
  Sun,
  ScanLine,
  ListChecks,
  Bookmark,
  ShieldCheck,
} from 'lucide-react';

const STEPS = [
  {
    n: '01',
    icon: Camera,
    title: 'Scan a photo',
    copy: 'Upload any fridge, counter or grocery photo. The vision model reads every visible ingredient.',
  },
  {
    n: '02',
    icon: Compass,
    title: 'Get recipes',
    copy: 'Four recipes are generated for your meal time, season and cuisine from what you actually have.',
  },
  {
    n: '03',
    icon: ClipboardCheck,
    title: 'Audit the pantry',
    copy: 'See your match percentage, missing items, smart substitutions and what to use up first.',
  },
  {
    n: '04',
    icon: ChefHat,
    title: 'Cook and save',
    copy: 'Follow the step checklist, then save the dish to your recipe vault in MongoDB.',
  },
];

const NUMBERS = [
  { value: '88.6%', label: 'Expected ingredient found on 35 held-out test photos (31/35).', note: 'PlateWise scan measurement' },
  { value: '8–9', label: 'Ingredients read from one busy kitchen photo.', note: 'PlateWise scan test' },
  { value: '4', label: 'Distinct recipes generated per request, tuned to pantry and context.', note: 'Groq gpt-oss-120b' },
  { value: '~20s', label: 'Average time to read one photo with the vision model.', note: 'Measured across the test set' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.32, 0.72, 0, 1] } },
};

function Reveal({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function BrandMark() {
  return (
    <div className="flex items-center gap-2.5">
      <span
        className="grid size-8 place-items-center rounded-lg text-[11px] font-bold"
        style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
      >
        PW
      </span>
      <span className="text-[15px] font-bold tracking-tight">PlateWise</span>
    </div>
  );
}

export default function Landing({ onSignIn, onGetStarted }) {
  const [dark, setDark] = useState(false);

  return (
    <div className={`pw-root ${dark ? 'dark' : ''}`}>
      <div className="mx-auto w-full max-w-[1440px] px-0 lg:px-5 lg:py-5">
        <div className="pw-frame overflow-hidden">
          {/* Navbar */}
          <nav className="pw-nav">
            <BrandMark />
            <div className="hidden items-center gap-7 text-[12.5px] font-medium md:flex" style={{ color: 'var(--fg-muted)' }}>
              <a href="#problem" className="hover:opacity-100 opacity-80">Problem</a>
              <a href="#how" className="hover:opacity-100 opacity-80">How it works</a>
              <a href="#numbers" className="hover:opacity-100 opacity-80">Numbers</a>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setDark((d) => !d)}
                className="pw-btn pw-btn-ghost !h-9 !px-2.5"
                aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
              >
                {dark ? <Sun size={15} /> : <Moon size={15} />}
              </button>
              <button type="button" onClick={onSignIn} className="pw-btn pw-btn-ghost !h-9 !px-3">
                Sign in
              </button>
              <button type="button" onClick={onGetStarted} className="pw-btn pw-btn-primary !h-9 !px-4">
                Get started
              </button>
            </div>
          </nav>

          {/* Hero */}
          <section className="relative isolate overflow-hidden pw-grid-bg pt-28 pb-16 lg:pt-36 lg:pb-20">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 60% 50% at 78% 18%, color-mix(in srgb, var(--accent) 9%, transparent), transparent 70%)',
              }}
            />
            <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
              <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
                <div>
                  <span className="pw-tag" style={{ color: 'var(--accent)' }}>
                    Fridge-to-recipe kitchen intelligence
                  </span>
                  <h1 className="pw-display mt-4 text-[clamp(2.6rem,6vw,4.6rem)]">
                    Cook what
                    <br />
                    you <span style={{ color: 'var(--accent)' }}>already</span>
                    <br />
                    have.
                  </h1>
                  <p className="mt-5 max-w-[46ch] text-[14.5px] leading-relaxed pw-muted">
                    Open the fridge instead of the delivery app. PlateWise reads a photo of your
                    kitchen, lists the ingredients it sees, and turns them into recipes you can cook
                    tonight.
                  </p>
                  <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                    <button type="button" onClick={onGetStarted} className="pw-btn pw-btn-primary pw-btn-lg">
                      Launch PlateWise
                      <ArrowRight size={15} />
                    </button>
                    <a href="#how" className="pw-btn pw-btn-secondary pw-btn-lg">
                      See how it works
                    </a>
                  </div>
                  <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[12px] pw-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck size={14} style={{ color: 'var(--ok)' }} />
                      Email sign in
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ScanLine size={14} />
                      Any kitchen photo
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Bookmark size={14} />
                      Saved recipe vault
                    </span>
                  </div>
                </div>

                {/* Hero visual: photo on a plate card + stat cards */}
                <div className="relative">
                  <div
                    aria-hidden
                    className="pw-display pointer-events-none absolute -left-6 -top-10 hidden select-none text-[clamp(3rem,8vw,5.5rem)] opacity-[0.08] lg:block"
                  >
                    Scan
                  </div>
                  <div
                    aria-hidden
                    className="pw-display pointer-events-none absolute -bottom-12 -right-2 hidden select-none text-[clamp(3rem,8vw,5.5rem)] lg:block"
                    style={{ color: 'var(--accent)', opacity: 0.18 }}
                  >
                    Cook
                  </div>

                  <Reveal className="pw-card pw-hard relative z-10 overflow-hidden p-3">
                    <div className="overflow-hidden rounded-[1rem]" style={{ background: 'var(--surface-2)' }}>
                      <img
                        src="/demo/countertop-prep.jpg"
                        alt="Vegetables, herbs and spices on a kitchen counter"
                        className="h-56 w-full object-cover sm:h-72"
                      />
                    </div>
                    <div className="flex items-center justify-between px-2 pb-1 pt-3">
                      <div>
                        <p className="text-[12px] pw-muted">
                          Tomatoes · Onions · Garlic · Mushrooms · Olive oil
                        </p>
                      </div>
                      <span
                        className="pw-num rounded-md px-2 py-1 text-[11px] font-semibold"
                        style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                      >
                        8 items
                      </span>
                    </div>
                  </Reveal>

                  <div className="pw-card pw-hard-sm relative z-20 mt-3 ml-auto mr-1 w-52 p-3">
                    <span className="pw-tag pw-muted">Tonight</span>
                    <p className="pw-num mt-1 text-2xl font-semibold">4 recipes</p>
                    <p className="mt-1 text-[11.5px] leading-snug pw-muted">
                      Matched to your pantry, meal time and cuisine.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Tagline band */}
          <section
            className="border-y px-5 py-12 text-center sm:px-8"
            style={{ borderColor: 'var(--line)', background: 'var(--surface-2)' }}
          >
            <p className="pw-display mx-auto max-w-4xl text-[clamp(1.6rem,4.2vw,3rem)]">
              The best recipe is the one{' '}
              <span style={{ color: 'var(--accent)' }}>already</span> in your fridge.
            </p>
          </section>

          {/* Problem */}
          <section id="problem" className="px-5 py-20 sm:px-8">
            <div className="mx-auto max-w-6xl">
              <Reveal>
                <span className="pw-tag" style={{ color: 'var(--accent)' }}>
                  01 · The problem
                </span>
                <h2 className="mt-3 max-w-2xl text-[clamp(1.8rem,3.4vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.03em]">
                  Deciding what to cook is harder than cooking.
                </h2>
                <p className="mt-4 max-w-[62ch] text-sm leading-relaxed pw-muted">
                  Food goes bad while we stare at a full fridge and order out. Planning a meal from
                  loose ingredients takes time and effort most of us do not have at 8 pm.
                </p>
              </Reveal>

              <div className="mt-10 grid gap-4 md:grid-cols-3">
                {[
                  {
                    n: '01',
                    title: 'You cannot see the options',
                    copy: 'Half the ingredients are behind other jars. What is in the fridge is never obvious.',
                  },
                  {
                    n: '02',
                    title: 'Recipes assume a shopping trip',
                    copy: 'Most recipes ask for items you do not have. You need dishes built around your kitchen.',
                  },
                  {
                    n: '03',
                    title: 'Good food is thrown away',
                    copy: 'Open produce spoils because the right dish is never found in time.',
                  },
                ].map((item, i) => (
                  <Reveal key={item.n} delay={i * 0.08}>
                    <div className="pw-card pw-hard-sm h-full p-5">
                      <span className="pw-num text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                        {item.n}
                      </span>
                      <h3 className="mt-3 text-[15px] font-bold tracking-tight">{item.title}</h3>
                      <p className="mt-2 text-[13px] leading-relaxed pw-muted">{item.copy}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* How it works */}
          <section
            id="how"
            className="border-y px-5 py-20 sm:px-8"
            style={{ borderColor: 'var(--line)', background: 'var(--bg-subtle)' }}
          >
            <div className="mx-auto max-w-6xl">
              <Reveal>
                <span className="pw-tag" style={{ color: 'var(--accent)' }}>
                  02 · How it works
                </span>
                <h2 className="mt-3 max-w-2xl text-[clamp(1.8rem,3.4vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.03em]">
                  One photo in. Dinner planned out.
                </h2>
              </Reveal>

              <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {STEPS.map((step, i) => {
                  const Icon = step.icon;
                  return (
                    <Reveal key={step.n} delay={i * 0.07}>
                      <div className="pw-card pw-hard-sm relative h-full p-5">
                        <span
                          aria-hidden
                          className="absolute right-4 top-3 size-2"
                          style={{ background: 'var(--accent)' }}
                        />
                        <span className="pw-num text-xs font-semibold pw-muted">{step.n}</span>
                        <span
                          className="mt-4 grid size-10 place-items-center rounded-xl"
                          style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                        >
                          <Icon size={18} strokeWidth={1.75} />
                        </span>
                        <h3 className="mt-4 text-[15px] font-bold tracking-tight">{step.title}</h3>
                        <p className="mt-2 text-[13px] leading-relaxed pw-muted">{step.copy}</p>
                      </div>
                    </Reveal>
                  );
                })}
              </div>

              <Reveal delay={0.15} className="mt-10">
                <div
                  className="flex flex-col items-start justify-between gap-5 rounded-[1.375rem] border p-6 sm:flex-row sm:items-center"
                  style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className="grid size-11 shrink-0 place-items-center rounded-xl"
                      style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
                    >
                      <ScanLine size={20} strokeWidth={1.8} />
                    </span>
                    <div>
                      <p className="text-[15px] font-bold tracking-tight">Built around your pantry</p>
                      <p className="mt-1 max-w-[60ch] text-[13px] leading-relaxed pw-muted">
                        Recipes prioritise what you scanned. The audit tells you what is missing and
                        what to swap, so you cook more and shop less.
                      </p>
                    </div>
                  </div>
                  <button type="button" onClick={onGetStarted} className="pw-btn pw-btn-primary shrink-0">
                    Try it now
                    <ArrowRight size={14} />
                  </button>
                </div>
              </Reveal>
            </div>
          </section>

          {/* Numbers */}
          <section id="numbers" className="px-5 py-20 sm:px-8">
            <div className="mx-auto max-w-6xl">
              <Reveal>
                <span className="pw-tag" style={{ color: 'var(--accent)' }}>
                  03 · The numbers
                </span>
                <h2 className="mt-3 max-w-2xl text-[clamp(1.8rem,3.4vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.03em]">
                  Honest measurements, not guesses.
                </h2>
              </Reveal>

              <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {NUMBERS.map((stat, i) => (
                  <Reveal key={stat.value} delay={i * 0.07}>
                    <div className="pw-card h-full p-5">
                      <p className="pw-num text-3xl font-bold tracking-tight">{stat.value}</p>
                      <p className="mt-3 text-[13px] leading-relaxed">{stat.label}</p>
                      <p className="mt-3 border-t pt-2 text-[11px] pw-muted" style={{ borderColor: 'var(--line)' }}>
                        Source: {stat.note}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>

              <p className="mt-6 max-w-[70ch] text-[12px] leading-relaxed pw-muted">
                Scan results are a draft, not a promise. The model can miss a partly hidden item or
                read a quantity roughly. You can always add or remove items before choosing a recipe.
              </p>
            </div>
          </section>

          {/* CTA + footer */}
          <section
            className="border-t px-5 py-16 sm:px-8"
            style={{ borderColor: 'var(--line)', background: 'var(--surface-2)' }}
          >
            <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <span className="pw-tag" style={{ color: 'var(--accent)' }}>
                  Ready when you are
                </span>
                <h2 className="pw-display mt-3 text-[clamp(1.8rem,4vw,3rem)]">
                  Stop ordering.
                  <br />
                  Start cooking.
                </h2>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={onGetStarted} className="pw-btn pw-btn-primary pw-btn-lg">
                  Create an account
                  <ArrowRight size={15} />
                </button>
                <button type="button" onClick={onSignIn} className="pw-btn pw-btn-secondary pw-btn-lg">
                  Sign in
                </button>
              </div>
            </div>
            <div
              className="mx-auto mt-12 flex max-w-6xl flex-col items-start justify-between gap-3 border-t pt-5 text-[11.5px] pw-muted sm:flex-row sm:items-center"
              style={{ borderColor: 'var(--line)' }}
            >
              <span>PlateWise · AI fridge-to-recipe kitchen assistant</span>
              <span className="inline-flex items-center gap-1.5">
                <ListChecks size={13} /> Scan · Suggest · Audit · Cook · Save
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}


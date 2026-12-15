# PlateWise 🍳🥗
> **AI-Driven Fridge-to-Recipe Kitchen Intelligence & Food Waste Mitigation Platform**

---

## 📌 Overview
Household food waste is driven largely by the daily "what should I cook?" problem.
PlateWise lets a user upload any photo of a fridge, kitchen counter, or grocery haul.
The app reads the photo with a vision model, extracts the visible ingredients, checks
them against a recipe's ingredient list, and generates four recipes tailored to meal
time, season, and cuisine. Users can cook from a step checklist and save recipes to
their history.

---

## 🚀 Key Features
1. **Photo-to-Ingredients Vision Scan:** `qwen/qwen3.8-27b` on Groq reads any uploaded or demo photo and returns ingredient names, categories, and rough quantities.
2. **Context-Aware Recipe Suggestions:** 4 recipes per request based on meal time, season, cuisine, and the scanned pantry.
3. **Pantry Audit:** match percentage, missing items, substitutions, and surplus advice.
4. **Cooking Station:** step-by-step checklist and a YouTube tutorial search link.
5. **Saved Recipe Vault:** full recipes stored in MongoDB (create, read, update, delete), private to each account.
6. **Multi-Key Fallback:** if one Groq key runs out of tokens or is rate-limited, the next key and next model are tried automatically.
7. **Landing Page and Accounts:** SIH26236-inspired landing page (light and dark themes) with email + password sign up and sign in. Sessions use a signed JWT.
8. **Smart Recipe Photos:** each recommended dish gets an open-licensed photo from Openverse, chosen by dish type and checked against the recipe title. Photos are cached in `backend/cache/recipe-images/` and show a small credit. Dishes with no good match use a local dish photo from `frontend/public/recipes/`.
9. **Ingredient Thumbnails:** every ingredient row and pantry chip shows a local food thumbnail from `frontend/public/ingredients/`.

---

## 🛠️ Technology Stack (MERN)
- **MongoDB** — recipe vault (local `mongodb://127.0.0.1:27017/platewise` by default)
- **Express** — REST API in `backend/`
- **React 19 + Vite** — frontend in `frontend/`
- **Node.js** — runtime
- **Groq Cloud** — vision (`qwen/qwen3.8-27b`) and text (`openai/gpt-oss-120b`, `qwen/qwen3.8-27b`, `openai/gpt-oss-20b`)

---

## 💻 Local Setup and Running
### Prerequisites
- Node.js >= 20
- MongoDB running locally (or set `MONGODB_URI`)
- Groq API key(s) from [console.groq.com](https://console.groq.com/)

### Installation
```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

### Environment
Create `backend/.env`:
```bash
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/platewise
GROQ_API_KEY=gsk_your_first_key
GROQ_API_KEY_2=gsk_your_second_key   # optional fallback key
GROQ_API_KEY_3=gsk_your_third_key    # optional fallback key
JWT_SECRET=some_long_random_string
```
You can also pass any number of keys as `GROQ_API_KEYS=key1,key2,key3`.
Check that the server sees them: `GET /api/health` returns `groqKeys`.

### Start
```bash
npm run dev
```
This starts the Express API on `http://localhost:5001` and the Vite frontend on
`http://localhost:5188`. Open `http://localhost:5188`.

Secrets are read only from `backend/.env`. Never commit it.

---

## 🔌 API Endpoints
| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/auth/register` | Create an account with email and password |
| POST | `/api/auth/login` | Sign in and get a session token |
| GET | `/api/auth/me` | Current signed-in user (needs Bearer token) |
| GET | `/api/health` | Server status and number of configured Groq keys |
| GET | `/api/recipe-images/:file` | Cached web recipe photos (served from `backend/cache/recipe-images/`) |
| POST | `/api/vision-scan` | Photo to ingredient list (multipart `image` or JSON base64 data URL) |
| GET | `/api/recommendations` | Recipes from `timeOfDay`, `season`, `culture`, `inventory` |
| POST | `/api/audit-ingredients` | Match %, missing items, substitutions, surplus advice |
| GET | `/api/vault` | List the signed-in user's saved recipes |
| GET | `/api/vault/:id` | Get one saved recipe |
| POST | `/api/vault` | Save a cooked recipe |
| PUT | `/api/vault/:id` | Update rating, notes, or title |
| DELETE | `/api/vault/:id` | Delete a saved recipe |

If no Groq key is set, recommendations and audit use the built-in curated engine.
Vision scan has no fake fallback: it returns an error message when it cannot read a photo.
All `/api/vault` routes require a signed-in user, and each user sees only their own recipes.

The app opens on a landing page. Use **Get started** to create an account (email + password,
minimum 8 characters) or **Sign in** to enter the cooking workspace.

A demo account is created automatically on server start and shown on the login page:

- Email: `demo@platewise.app`
- Password: `platewise123`

Recipe photos are fetched from the Openverse API when a recipe is first generated. This needs internet access.
If the fetch fails or no accurate match is found, the frontend uses the local photo from `frontend/public/recipes/`.
Ingredient thumbnails are always local. Cached photos are gitignored.

---

## 📊 Vision Accuracy
Measured on 35 held-out single-ingredient photos (1 per produce class from the training test split):

- Expected ingredient found: **31 / 35 (88.6%)**; **31 / 34 (91.2%)** of calls that ran (one hit the daily token limit).
- Exact single item only: 27 / 35 (77.1%)
- Average response time: ~20 seconds per photo

Re-run it while the server is running:
```bash
cd backend && node scripts/measure-vision-accuracy.mjs --per-class=1
```

---

## 📁 Project Structure
```
platewise/
├── backend/                 Express + Mongoose API
│   ├── cache/recipe-images/ Cached Openverse photos (gitignored)
│   ├── config/              db.js, groq.js (multi-key + model fallback), auth.js, recipePhotos.js
│   ├── controllers/         auth, vision, recommendations, audit, vault
│   ├── models/              User.js, RecipeVault.js
│   ├── routes/, middleware/, validators/
│   ├── scripts/             measure-vision-accuracy.mjs
│   └── server.js
├── frontend/                React + Vite app
│   ├── public/demo/         sample kitchen photos (scanned live)
│   ├── public/fonts/        Google Sans and JetBrains Mono
│   ├── public/ingredients/  local ingredient thumbnails
│   ├── public/recipes/      local fallback dish photos
│   └── src/components/, steps/, data/, lib/, styles/
├── lib/curatedRecipes.js    offline recipe fallback
├── scripts/dev.js           starts backend + frontend together
└── training/                offline ML pipeline (not used by the app)
```

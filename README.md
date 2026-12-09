# FridgeIQ 🥘

**Turn what's in your fridge into your next meal.**

FridgeIQ is an AI-powered cooking assistant focused on practical Indian recipes. Enter the ingredients you already have, specify your dietary and meal preferences, and discover recipes that minimize additional purchases.

> **Project status:** Full-stack MVP implemented — React frontend connected to the Express recipe API. Production deployment and automated testing remain future work.

## Why FridgeIQ?

Deciding what to cook with limited ingredients can be harder than cooking itself. FridgeIQ aims to reduce food waste, simplify meal planning and make everyday Indian cooking more accessible without requiring a subscription to an AI service.

## Features

- **Ingredient-first recommendations:** Generate up to three recipes based on ingredients already available.
- **Indian cooking focus:** Practical dishes with quantities, cooking instructions, estimated cooking time and substitutions.
- **Dietary preferences:** Vegetarian, vegan, eggetarian and non-vegetarian options, alongside spice level, meal type and servings.
- **Smart pantry:** Common essentials such as salt, oil, water and spices are assumed available and listed separately.
- **Recipe matching:** Rank recipes by ingredient match score, required missing ingredients and cooking time.
- **Bring Your Own Key (BYOK):** Supply your own AI provider API key with each request. The application is designed not to persist these keys.
- **Multiple AI providers:** Groq and Google Gemini behind a shared provider interface.
- **Structured output:** JSON schema generation, Zod validation and ingredient classification checks.
- **Resilience:** Bounded retries, exponential backoff with jitter, provider timeouts and centralized error handling.
- **API protection:** Helmet, CORS and IP-based rate limiting.
- **Responsive interface:** Dedicated landing page and recipe generator, ingredient chips, quick-add suggestions and preference controls.
- **Recipe discovery:** Ranked recipe cards, match indicators, detailed cooking instructions, ingredient checklists and substitutions.
- **AI settings:** Provider selection, masked API key input and temporary in-memory key storage.
- **Generation feedback:** Loading skeletons, cancellation, empty states and actionable API errors.

## Tech stack

| Layer | Technology |
| --- | --- |
| Backend | Node.js, Express 5, JavaScript (ES modules) |
| AI | Groq SDK, Google Gen AI SDK |
| Validation | Zod, JSON Schema |
| Security | Helmet, CORS, express-rate-limit |
| Frontend | React, Vite, JavaScript, React Router, Tailwind CSS, Motion, Lucide React |
| Database | None for the current MVP |

## Architecture

```mermaid
flowchart TD
    A[React frontend] -->|JSON request and BYOK header| B[Express API]
    B --> C[Rate limiting and input validation]
    C --> D[BYOK key middleware]
    D --> E[Recipe controller]
    E --> F[Recipe service]
    F --> G[Pantry and prompt builder]
    G --> H[Provider factory]
    H --> I[Groq]
    H --> J[Gemini]
    I --> K[JSON parsing and response validation]
    J --> K
    K --> L[Recipe scoring and ranking]
    L --> M[JSON response]
    M --> N[Recipe cards and details]
    K -. Retryable failure .-> F
```

Provider-specific logic is separated from recipe generation, allowing additional AI providers to be integrated without redesigning the core service.

## Getting started

### Prerequisites

- Node.js 22 or newer and npm
- A Groq or Gemini API key

### Installation

Clone this repository, then run:

```bash
cd backend
npm ci
```

Create a local `backend/.env` file:

```dotenv
PORT=5000
CLIENT_URL=http://localhost:5173
```

Optional model overrides: `GROQ_MODEL` and `GEMINI_MODEL`. Use model identifiers supported by your provider and its structured-output API.

API keys are supplied per request, not required in the server environment.

```bash
npm run dev
```

For a normal server start, use `npm start`.

### Start the frontend

From the repository root, open a second terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The generator is available at `/generator`.

The frontend defaults to `http://localhost:5000` for API requests. To override it, create `frontend/.env` using `frontend/.env.example`:

```dotenv
VITE_API_BASE_URL=http://localhost:5000
```

Never place an AI API key in a Vite environment variable: client-side environment variables are public.

### Using FridgeIQ

1. Open the generator and add ingredients.
2. Select dietary preferences, spice level, meal type and servings.
3. Open AI Settings, choose Groq or Gemini and enter your own API key.
4. Generate recipes and explore ranked matches.
5. Open a recipe to view ingredient quantities, checklists, instructions and substitutions.

The key is held in React memory, not localStorage or sessionStorage, and is cleared on refresh or leaving the generator. Provider usage may incur charges. Cancelling a request stops the browser from waiting for the response but does not guarantee cancellation of upstream AI processing.

### Frontend build and checks

```bash
cd frontend
npm run lint
npm run build
npm run preview
```

The production build is generated in `frontend/dist/`. Configure SPA routing fallback, an HTTPS API URL and the matching allowed frontend origin when deploying. Production hosting and security headers have not yet been verified.

## API reference

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Check server health |
| POST | `/api/recipes/generate` | Generate and rank recipes |

### Generate recipes

Headers:

```http
Content-Type: application/json
X-AI-API-Key: YOUR_PROVIDER_API_KEY
```

Request body:

```json
{
  "ingredients": ["paneer", "onion", "tomato", "capsicum", "rice"],
  "preferences": {
    "diet": "vegetarian",
    "spiceLevel": "medium",
    "mealType": "dinner",
    "servings": 2
  },
  "ai": {
    "provider": "groq"
  }
}
```

The response contains a success flag, message, provider and a recipes array. Each recipe includes its name, description, cooking time in minutes, difficulty, servings, diet, available ingredients, pantry ingredients, missing ingredients, instructions, substitutions, match score and missing ingredient counts.

Supported preferences:

| Field | Values |
| --- | --- |
| diet | vegetarian, non-vegetarian, vegan, eggetarian, any |
| spiceLevel | mild, medium, hot |
| mealType | breakfast, lunch, dinner, snack, any |
| servings | 1–20 |
| provider | groq, gemini |

### Recipe scoring

```text
Match score = round(available / (available + required missing) × 100)
```

Pantry ingredients and optional missing ingredients are excluded. A recipe with no required non-pantry ingredients to purchase receives a 100% match. Scores reflect ingredient names, not actual inventory quantities.

### API limits

- General API: 100 requests per 15 minutes per IP.
- Recipe generation: 10 requests per minute per IP.
- Health endpoint: exempt.
- AI generation: up to two attempts, 20-second per-attempt timeout, 45-second retry budget and 400–600 ms initial retry delay.

Rate-limit counters are currently in memory. The retry budget depends on provider timeout enforcement.

## Project structure

```text
FridgeIQ/
├── README.md
├── backend/
│   ├── server.js
│   ├── package.json
│   └── src/
│       ├── index.js
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── prompts/
│       ├── providers/
│       ├── routes/
│       ├── services/
│       ├── utils/
│       └── validators/
└── frontend/
    ├── .env.example
    ├── package.json
    ├── public/
    └── src/
        ├── App.jsx
        ├── index.css
        ├── pages/
        │   ├── LandingPage.jsx
        │   └── GeneratorPage.jsx
        ├── features/
        │   ├── ingredients/
        │   ├── preferences/
        │   ├── ai-config/
        │   └── recipes/
        └── lib/
            └── api.js
```

## Development roadmap

- [x] Phase 1 — Project setup and backend architecture
- [x] Phase 2 — Core API and request validation
- [x] Phase 3 — AI integration, pantry management, scoring and retry implementation
- [ ] Phase 4 — Backend security and optimization
  - [x] Rate limiting
  - [ ] Concurrency control
  - [ ] Security hardening and dependency review
  - [ ] Secret-safe request logging
  - [ ] Graceful shutdown
  - [ ] Expanded API documentation
- [x] Phase 5 — React frontend and recipe discovery interface
- [x] Phase 6 — Frontend/backend integration, BYOK UI and error handling
- [ ] Phase 7 — Automated tests, production configuration and deployment

### Future possibilities

- Customizable pantry and ingredient inventory
- Saved recipes, favorites and meal planning
- Shopping lists based on missing ingredients
- Ingredient substitutions and improved dietary checks
- Optional accounts and database-backed preferences
- Additional AI providers

---

Built as a learning-focused full-stack project exploring AI integration, modular backend architecture and practical everyday problems.

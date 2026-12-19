# Andaaz Se — Frontend UI Audit

Audit date: 2026-12-18  
Scope: Read-only inspection of `d:\git\AWS-winter-hack` (`frontend/` and root deploy/config files). No application code was modified.

---

## 1. File Tree (`src/` and config files)

### Root config & deploy files
- `amplify.yml` — AWS Amplify Hosting build spec (`appRoot: frontend`, `npm ci`, `npm run build`, publishes `dist`).
- `amplify.yaml` — Pre-existing AWS Amplify Hosting build spec (`nvm install 22`, `npm ci`, `npm run build`, publishes `dist`).

### `frontend/` config, entry & public files
- `frontend/package.json` — Package manifest (`react` 19.3.1, `react-router` 8.5.5, `tailwindcss` 4.3.5, `@tailwindcss/vite`, `typescript` ~7.0.2, `oxlint` 1.97.0, `vite` 8.4.3).
- `frontend/package-lock.json` — Locked npm dependency tree.
- `frontend/.env.example` — Template env vars (`VITE_API_BASE_URL`, `VITE_USE_MOCK=true`).
- `frontend/.gitignore` — Git ignore rules for `node_modules`, `dist`, and local files.
- `frontend/.oxlintrc.json` — Oxlint config enabling `react`, `typescript`, `oxc` plugins.
- `frontend/tsconfig.json` — Root TypeScript project references (`tsconfig.app.json`, `tsconfig.node.json`).
- `frontend/tsconfig.app.json` — App TypeScript compiler config (`strict: true`, `ES2023`, `react-jsx`).
- `frontend/tsconfig.node.json` — Node-side TypeScript config for `vite.config.ts`.
- `frontend/vite.config.ts` — Vite configuration enabling `@vitejs/plugin-react` and `@tailwindcss/vite`.
- `frontend/index.html` — HTML shell loading Google Fonts (`Fraunces`, `Inter`, `Noto Sans Devanagari`) and mounting `#root`.
- `frontend/README.md` — Frontend setup, scripts, routes, and backend connection pointer.
- `frontend/CONNECT.md` — API endpoint specs, CORS rules (API Gateway + S3), and `VITE_USE_MOCK=false` instructions.
- `frontend/public/favicon.svg` — Site favicon asset (Vite default).
- `frontend/public/icons.svg` — Unused SVG sprite from Vite starter template.
- `frontend/public/sample.mp4` — **MISSING** (referenced by `SAMPLE_RECIPE.video_url` as `/sample.mp4`).
- `frontend/public/frames/ghee-spoon.svg` — Mock video frame SVG for ghee spoonful (`01:18`).
- `frontend/public/frames/khoya-bowl.svg` — Mock video frame SVG for khoya katori (`04:12`).
- `frontend/public/frames/cardamom-pinch.svg` — Mock video frame SVG for cardamom pinch (`05:36`).
- `tailwind.config.js` / `tailwind.config.ts` — **MISSING** (Tailwind v4 uses `@theme` in `frontend/src/index.css`).

### `frontend/src/`
- `frontend/src/main.tsx` — React 19 `createRoot` entry point importing `index.css` and `App`.
- `frontend/src/App.tsx` — Top-level `ErrorBoundary`, `HashRouter`, and route table.
- `frontend/src/index.css` — Tailwind v4 import, `:root` CSS variables, `@theme` tokens, base focus styles, `proof-pulse` animation, and reduced-motion rules.
- `frontend/src/App.css` — Unused Vite starter template stylesheet (not imported anywhere).
- `frontend/src/types.ts` — TypeScript interfaces and union types for the API contract.
- `frontend/src/assets/hero.png` — Unused Vite starter template image.
- `frontend/src/assets/react.svg` — Unused Vite starter template image.
- `frontend/src/assets/vite.svg` — Unused Vite starter template image.
- `frontend/src/api/client.ts` — Typed HTTP + XHR client switching between `mock.ts` (`VITE_USE_MOCK`) and `fetch`/`XMLHttpRequest` (`VITE_API_BASE_URL`).
- `frontend/src/api/mapper.ts` — Sole field-name normalization layer translating raw backend JSON into `src/types.ts` types.
- `frontend/src/api/mock.ts` — In-memory mock implementation of all 7 API endpoints plus seeded Gajar Ka Halwa sample recipe.
- `frontend/src/lib/format.ts` — Timestamp (`MM:SS`), verbose duration, countdown formatting, and URL/hash query-param reader.
- `frontend/src/lib/storage.ts` — `localStorage` helpers restricted strictly to `key:${id}` edit keys and `andaaz_lang` language preference.
- `frontend/src/lib/extractFrames.ts` — Browser `<video>` + `<canvas>` frame extractor (1 JPEG every 2s, 640px wide, max 300) and `readVideoDuration`.
- `frontend/src/lib/useRecipePolling.ts` — Hook fetching `getRecipe(id)` and polling every 3s (with exponential backoff up to 24s) until `READY` or `FAILED`.
- `frontend/src/components/Icons.tsx` — Inline `currentColor` SVG icon components.
- `frontend/src/components/StatusBadge.tsx` — Renders the three allowed trust badges (`Said`, `Shown on video`, `Not said`).
- `frontend/src/components/LanguageToggle.tsx` — `EN / हिं` pill toggle component.
- `frontend/src/components/ConfirmModal.tsx` — Accessible confirmation dialog with Escape-key and backdrop handling.
- `frontend/src/components/ErrorBoundary.tsx` — Global React class error boundary with reload and home links.
- `frontend/src/components/RecipeSkeleton.tsx` — Warm beige (`bg-skeleton`) pulsing loading skeleton for Recipe View.
- `frontend/src/components/Layout.tsx` — Shared page shell with skip link, `Andaaz Se` header, mock-mode badge link, and `Add recipe` link.
- `frontend/src/components/VideoPlayer.tsx` — Sticky HTML5 `<video>` player with `seekTo` handle, `"Jumping to MM:SS"` pill, orange border pulse, and missing-video placeholder.
- `frontend/src/components/TrustSummaryBar.tsx` — Segmented status summary bar (`X said · Y shown · Z not said`) with click-to-filter pills.
- `frontend/src/components/IngredientCard.tsx` — Ingredient card showing status badge, exact quote, `Shown` gesture frame, `Not said` + `Ask the cook` form, and `Added later` corrections.
- `frontend/src/components/StepCard.tsx` — Recipe step card with clickable time range, EN/HI text, check hints, timer badge, and `needs_review` amber callout.
- `frontend/src/components/QuestionsSection.tsx` — Lists open and answered cook questions with inline answer submission form.
- `frontend/src/pages/HomePage.tsx` — Home screen (`#/`) with promise, before/after ghee preview card, `Try a sample`, `Add a recipe`, and 3-step strip.
- `frontend/src/pages/UploadPage.tsx` — Upload screen (`#/new`) with 3-item checklist, dropzone duration check (>10 min guard), consent checkbox, progress bar, and frame upload.
- `frontend/src/pages/RecipeRoutePage.tsx` — Route controller for `#/r/:id` choosing between skeleton, error/restore view, `ProcessingPage`, and `RecipeViewPage`.
- `frontend/src/pages/RecipeViewPage.tsx` — Ready recipe screen (`#/r/:id`) combining sticky video, trust bar, ingredients, steps, questions, and edit-key delete footer.
- `frontend/src/pages/ProcessingPage.tsx` — Processing screen (`#/r/:id` non-READY) with 4-stage vertical stepper, elapsed timer, and `FAILED` retry button.
- `frontend/src/pages/CookModePage.tsx` — Hands-busy cooking mode (`#/r/:id/cook`) with large text, EN/HI toggle, Wake Lock, audio buttons, persistent timer bar, check cards, and bottom nav.
- `frontend/src/pages/DevStatusPage.tsx` — Mock-only directory (`#/dev/status`) linking to all screens and `?state=`/`?lang=` variants plus sample reset button.
- `frontend/src/pages/NotFoundPage.tsx` — 404 fallback page (`*`) with links to Home and Sample recipe.

---

## 2. Routes

Router: `HashRouter` in `frontend/src/App.tsx`.

| Route pattern | Component | `?state=` support | `?lang=` support |
|---|---|---|---|
| `#/` | `HomePage` | Ignored | Ignored |
| `#/new` | `UploadPage` | Ignored | Ignored |
| `#/r/:id` | `RecipeRoutePage` -> `ProcessingPage` (when status != `READY`) or `RecipeViewPage` (when status == `READY`) | **Yes (mock mode only):** `?state=UPLOADING`, `LISTENING`, `WRITING`, `LOOKING`, `READY`, `FAILED` in `mockGetRecipe` (`src/api/mock.ts:399-408`). Checked in both `window.location.search` and hash query string via `getQueryParam('state')`. | **Yes (on `RecipeViewPage`):** `?lang=hi` or `?lang=en` via `useSearchParams()` (`RecipeViewPage.tsx:38-40`). |
| `#/r/:id/cook` | `CookModePage` | Partial: `useRecipePolling` calls `mockGetRecipe`, so `?state=` mutates `recipe.status`, though `CookModePage` renders steps whenever `recipe.steps.length > 0` regardless of `status`. | **Yes:** `?lang=hi` or `?lang=en` via `useSearchParams()` (`CookModePage.tsx:38-40`). |
| `#/dev/status` | `DevStatusPage` (mounted only when `USE_MOCK` is `true`, i.e., `VITE_USE_MOCK !== 'false'`) | Ignored | Ignored |
| `*` | `NotFoundPage` | Ignored | Ignored |

---

## 3. Design Tokens

`tailwind.config.js` / `tailwind.config.ts`: **MISSING** (Tailwind v4 uses `@tailwindcss/vite` + `@theme` inside `frontend/src/index.css`).

### `frontend/src/index.css` (verbatim)

```css
@import "tailwindcss";

:root {
  /* Core palette */
  --color-cream: #FFF8EC;
  --color-paper: #FFFDF7;
  --color-paper-warm: #FBF3E4;
  --color-ink: #2B211C;
  --color-ink-muted: #5C4F47;
  --color-gajar: #E4652E;
  --color-gajar-hover: #D25520;
  --color-gajar-soft: #FCE5D8;
  --color-skeleton: #EFE6D5;
  --color-rule: #E3D5C1;
  --color-white: #FFFFFF;

  /* Trust status colors */
  --color-said: #4F6F52;
  --color-said-soft: #EAF1EA;
  --color-shown: #3B6EA8;
  --color-shown-soft: #E8F0F8;
  --color-unknown: #6F6760;
  --color-unknown-soft: #EFECE7;

  /* Callouts & feedback */
  --color-amber-surface: #FDF1D6;
  --color-amber-border: #D99B26;
  --color-danger: #B83B2B;
  --color-danger-soft: #FBE9E7;

  /* Typography */
  --font-serif: "Fraunces", Georgia, Cambria, serif;
  --font-sans: "Inter", "Noto Sans Devanagari", system-ui, -apple-system, sans-serif;
  --font-hindi: "Noto Sans Devanagari", "Inter", system-ui, sans-serif;

  --text-cook-body: 1.375rem;
  --text-cook-heading: 2rem;

  /* Radii & shadows */
  --radius-card: 1rem;
  --radius-control: 0.75rem;
  --radius-pill: 9999px;
  --shadow-card: 0 2px 10px -2px rgb(43 33 28 / 0.06), 0 1px 3px 0 rgb(43 33 28 / 0.04);
  --shadow-sticky: 0 8px 24px -6px rgb(43 33 28 / 0.14);

  /* Spacing & tap targets */
  --spacing-page: 1rem;
  --spacing-section: 1.75rem;
  --spacing-tap: 3rem;
  --spacing-tap-cook: 3.5rem;
}

@theme {
  --color-cream: var(--color-cream);
  --color-paper: var(--color-paper);
  --color-paper-warm: var(--color-paper-warm);
  --color-ink: var(--color-ink);
  --color-ink-muted: var(--color-ink-muted);
  --color-gajar: var(--color-gajar);
  --color-gajar-hover: var(--color-gajar-hover);
  --color-gajar-soft: var(--color-gajar-soft);
  --color-skeleton: var(--color-skeleton);
  --color-rule: var(--color-rule);
  --color-white: var(--color-white);

  --color-said: var(--color-said);
  --color-said-soft: var(--color-said-soft);
  --color-shown: var(--color-shown);
  --color-shown-soft: var(--color-shown-soft);
  --color-unknown: var(--color-unknown);
  --color-unknown-soft: var(--color-unknown-soft);

  --color-amber-surface: var(--color-amber-surface);
  --color-amber-border: var(--color-amber-border);
  --color-danger: var(--color-danger);
  --color-danger-soft: var(--color-danger-soft);

  --font-serif: var(--font-serif);
  --font-sans: var(--font-sans);
  --font-hindi: var(--font-hindi);

  --text-cook-body: var(--text-cook-body);
  --text-cook-heading: var(--text-cook-heading);

  --radius-card: var(--radius-card);
  --radius-control: var(--radius-control);
  --radius-pill: var(--radius-pill);

  --shadow-card: var(--shadow-card);
  --shadow-sticky: var(--shadow-sticky);

  --spacing-page: var(--spacing-page);
  --spacing-section: var(--spacing-section);
  --spacing-tap: var(--spacing-tap);
  --spacing-tap-cook: var(--spacing-tap-cook);
}

@layer base {
  html {
    background-color: var(--color-cream);
    color: var(--color-ink);
    font-family: var(--font-sans);
  }

  h1, h2, h3, .font-display {
    font-family: var(--font-serif);
  }

  :focus-visible {
    outline: 3px solid var(--color-gajar);
    outline-offset: 2px;
  }
}

@keyframes proof-pulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgb(228 101 46 / 0.6);
  }
  50% {
    box-shadow: 0 0 0 6px rgb(228 101 46 / 0.35);
  }
}

.animate-proof-pulse {
  animation: proof-pulse 0.8s ease-in-out 2;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

### Hardcoded hex colors or `px` font sizes in `src/**/*.{ts,tsx}`
- Hardcoded hex colors in `src/`: **None** (`0` matches).
- Hardcoded `px` font sizes in `src/`:
  - `frontend/src/pages/CookModePage.tsx:413` — `className={\`mt-6 text-[21px] leading-relaxed font-medium text-ink sm:text-[24px] \${...}\`}` (`text-[21px]` and `sm:text-[24px]` instead of `--text-cook-body`).

---

## 4. Data Contract

### `frontend/src/types.ts` (verbatim)

```ts
export type Status =
  | 'UPLOADING'
  | 'LISTENING'
  | 'WRITING'
  | 'LOOKING'
  | 'READY'
  | 'FAILED'

export type Source = 'said' | 'shown' | 'unknown'

export type Language = 'en' | 'hi'

export interface Ingredient {
  id: string
  name: string
  quantity: string | null
  unit: string | null
  source: Source
  her_words: string | null
  at: number
  gesture?: {
    url: string
    note: string
  }
  corrected?: {
    value: string
    by: string
  }
}

export interface Step {
  id: string
  text_en: string
  text_hi: string
  start: number
  end: number
  checks: string[]
  timer_seconds?: number
  needs_review: boolean
  audio_url?: string
}

export interface Question {
  id: string
  ingredient_id?: string
  step_id?: string
  text: string
  answered?: string
}

export interface Recipe {
  id: string
  title: string
  status: Status
  error?: string
  video_url: string
  ingredients: Ingredient[]
  steps: Step[]
  questions: Question[]
}

export interface CreateRecipeResponse {
  id: string
  upload_url: string
  edit_key: string
  frame_upload_urls?: string[]
}

export interface SpeechResponse {
  url: string
}

export interface AnswerPayload {
  question_id: string
  value: string
}
```

### `frontend/src/api/client.ts` exported function signatures
- `export async function createRecipe(): Promise<CreateRecipeResponse>`
- `export async function uploadVideo(uploadUrl: string, file: File, onProgress?: (percent: number) => void): Promise<void>`
- `export async function uploadFrame(uploadUrl: string, blob: Blob): Promise<void>`
- `export async function startProcessing(id: string): Promise<void>`
- `export async function getRecipe(id: string): Promise<Recipe>`
- `export async function submitAnswer(id: string, payload: AnswerPayload): Promise<void>`
- `export async function deleteRecipe(id: string): Promise<void>`
- `export async function getStepSpeech(id: string, stepId: string): Promise<SpeechResponse>`

*(Internal helpers in `client.ts`: `requireBaseUrl(): string`, `requestJson<T>(path: string, init?: RequestInit): Promise<T>`, `putBlobWithProgress(url: string, body: Blob, contentType: string, onProgress?: (percent: number) => void): Promise<void>`, and `export class ApiError extends Error`.)*

### `frontend/src/api/mapper.ts` (verbatim)

```ts
import type {
  CreateRecipeResponse,
  Ingredient,
  Question,
  Recipe,
  Source,
  SpeechResponse,
  Status,
  Step,
} from '../types'

type UnknownRecord = Record<string, unknown>

const VALID_STATUSES: ReadonlySet<Status> = new Set([
  'UPLOADING',
  'LISTENING',
  'WRITING',
  'LOOKING',
  'READY',
  'FAILED',
])

const VALID_SOURCES: ReadonlySet<Source> = new Set(['said', 'shown', 'unknown'])

function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === 'object' ? (value as UnknownRecord) : {}
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function asNullableString(value: unknown): string | null {
  if (value === null || value === undefined) return null
  if (typeof value === 'string') return value.trim() === '' ? null : value
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return null
}

function asNumber(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return fallback
}

function asOptionalNumber(value: unknown): number | undefined {
  if (value === null || value === undefined) return undefined
  const num = asNumber(value, Number.NaN)
  return Number.isFinite(num) ? num : undefined
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
}

function normalizeStatus(raw: unknown): Status {
  const upper = typeof raw === 'string' ? raw.toUpperCase() : ''
  if (VALID_STATUSES.has(upper as Status)) {
    return upper as Status
  }
  return 'UPLOADING'
}

function normalizeSource(raw: unknown): Source {
  const lower = typeof raw === 'string' ? raw.toLowerCase() : ''
  if (VALID_SOURCES.has(lower as Source)) {
    return lower as Source
  }
  if (lower === 'cook_said') return 'said'
  if (lower === 'video' || lower === 'visual') return 'shown'
  return 'unknown'
}

export function mapIngredient(raw: unknown, index: number): Ingredient {
  const r = asRecord(raw)
  const rawGesture = r.gesture ? asRecord(r.gesture) : null
  const rawCorrected = r.corrected ? asRecord(r.corrected) : null

  return {
    id: asString(r.id, `ing-${index + 1}`),
    name: asString(r.name, 'Unnamed ingredient'),
    quantity: asNullableString(r.quantity),
    unit: asNullableString(r.unit),
    source: normalizeSource(r.source),
    her_words: asNullableString(r.her_words ?? r.herWords ?? r.quote),
    at: asNumber(r.at ?? r.timestamp ?? r.time, 0),
    gesture:
      rawGesture && asString(rawGesture.url)
        ? {
            url: asString(rawGesture.url),
            note: asString(rawGesture.note, 'Shown on video'),
          }
        : undefined,
    corrected:
      rawCorrected && asString(rawCorrected.value)
        ? {
            value: asString(rawCorrected.value),
            by: asString(rawCorrected.by, 'Cook'),
          }
        : undefined,
  }
}

export function mapStep(raw: unknown, index: number): Step {
  const r = asRecord(raw)
  return {
    id: asString(r.id, `step-${index + 1}`),
    text_en: asString(r.text_en ?? r.textEn ?? r.text, ''),
    text_hi: asString(r.text_hi ?? r.textHi ?? r.text_en ?? r.text, ''),
    start: asNumber(r.start ?? r.start_sec, 0),
    end: asNumber(r.end ?? r.end_sec, 0),
    checks: asStringArray(r.checks),
    timer_seconds: asOptionalNumber(r.timer_seconds ?? r.timerSeconds),
    needs_review: Boolean(r.needs_review ?? r.needsReview ?? false),
    audio_url: asString(r.audio_url ?? r.audioUrl) || undefined,
  }
}

export function mapQuestion(raw: unknown, index: number): Question {
  const r = asRecord(raw)
  const answeredVal = asString(r.answered ?? r.answer)
  return {
    id: asString(r.id, `q-${index + 1}`),
    ingredient_id: asString(r.ingredient_id ?? r.ingredientId) || undefined,
    step_id: asString(r.step_id ?? r.stepId) || undefined,
    text: asString(r.text ?? r.question, ''),
    answered: answeredVal || undefined,
  }
}

export function mapRecipe(raw: unknown): Recipe {
  const r = asRecord(raw)
  const ingredientsRaw = Array.isArray(r.ingredients) ? r.ingredients : []
  const stepsRaw = Array.isArray(r.steps) ? r.steps : []
  const questionsRaw = Array.isArray(r.questions) ? r.questions : []

  return {
    id: asString(r.id ?? r.recipe_id, 'unknown'),
    title: asString(r.title, 'Family Kitchen Recipe'),
    status: normalizeStatus(r.status),
    error: asString(r.error) || undefined,
    video_url: asString(r.video_url ?? r.videoUrl, ''),
    ingredients: ingredientsRaw.map(mapIngredient),
    steps: stepsRaw.map(mapStep),
    questions: questionsRaw.map(mapQuestion),
  }
}

export function mapCreateRecipeResponse(raw: unknown): CreateRecipeResponse {
  const r = asRecord(raw)
  const frameUrls = Array.isArray(r.frame_upload_urls ?? r.frameUploadUrls)
    ? ((r.frame_upload_urls ?? r.frameUploadUrls) as unknown[]).filter(
        (u): u is string => typeof u === 'string',
      )
    : undefined

  return {
    id: asString(r.id ?? r.recipe_id),
    upload_url: asString(r.upload_url ?? r.uploadUrl),
    edit_key: asString(r.edit_key ?? r.editKey),
    frame_upload_urls: frameUrls,
  }
}

export function mapSpeechResponse(raw: unknown): SpeechResponse {
  const r = asRecord(raw)
  return {
    url: asString(r.url ?? r.audio_url ?? r.audioUrl),
  }
}
```

### Environment variables used
- `import.meta.env.VITE_USE_MOCK` (`src/api/client.ts:24`, defaults to `'true'`; any value other than `'false'` enables mock mode).
- `import.meta.env.VITE_API_BASE_URL` (`src/api/client.ts:25`, defaults to `''`, trailing slashes stripped).

---

## 5. Mock Data (`frontend/src/api/mock.ts`)

### Recipe header
```ts
const SAMPLE_RECIPE: Recipe = {
  id: 'sample',
  title: "Dadi's Winter Gajar Ka Halwa",
  status: 'READY',
  video_url: '/sample.mp4',
```

### Ingredient — `"said"` example
```ts
    {
      id: 'ing-1',
      name: 'Red winter carrots (Gajar), grated',
      quantity: '1',
      unit: 'kg',
      source: 'said',
      her_words: 'Ek kilo laal wali gaajar lena, dho kar kaddukas kar lena',
      at: 18,
    },
```

### Ingredient — `"shown"` example
```ts
    {
      id: 'ing-4',
      name: 'Desi ghee',
      quantity: '2',
      unit: 'tbsp',
      source: 'shown',
      her_words: 'Thoda ghee daal ke ache se bhoon lo',
      at: 78,
      gesture: {
        url: '/frames/ghee-spoon.svg',
        note: 'Cook scooped two brimming brass spoons of melted ghee into the kadhai.',
      },
    },
```

### Ingredient — `"unknown"` example
```ts
    {
      id: 'ing-7',
      name: 'Ghee for roasting nuts',
      quantity: null,
      unit: null,
      source: 'unknown',
      her_words: 'Zara sa ghee alag se tave pe le lena',
      at: 284,
    },
```

### Step with `needs_review: true`
```ts
    {
      id: 'step-4',
      text_en:
        'Stir in sugar (cook later clarified 3/4 cup instead of 1 full cup) and let the released sugar syrup cook down.',
      text_hi:
        'चीनी मिलाएँ (रसोइये ने बाद में 1 की जगह 3/4 कप बताया) और चीनी का पानी सूखने तक पकाएँ।',
      start: 194,
      end: 248,
      checks: [
        'Halwa looks glossy and pulls away from the sides',
        'No watery sugar syrup left at the pan base',
      ],
      timer_seconds: 360,
      needs_review: true,
    },
```

### Answered question
```ts
    {
      id: 'q-sugar',
      ingredient_id: 'ing-5',
      text: 'You said 1 cup sugar, or less if carrots are sweet — how much should a first-timer actually add?',
      answered: '3/4 cup',
    },
```

---

## 6. Video Layer

- **Player used:** Native HTML5 `<video>` element (`frontend/src/components/VideoPlayer.tsx:116`, plus a hidden `<video className="sr-only">` in `frontend/src/pages/CookModePage.tsx:294`). When `src` fails (`onError`) or is empty, `VideoPlayer` swaps to a simulated progress-bar placeholder (`simTime` / `simPlaying`), and `CookModePage` swaps to a `window.setTimeout` simulated clip notice.
- **Exact component & function names:**
  - `VideoPlayer` (`frontend/src/components/VideoPlayer.tsx`):
    - Imperative handle `VideoPlayerHandle.seekTo(seconds: number)` (`lines 52-93`) sets `jumpingLabel` + `isPulsing`, then calls inner `seekAndPlay()` (`lines 72-84`), which sets `video.currentTime = targetSec` and calls `video.play()`.
    - Called from `RecipeViewPage.handleSeek` (`frontend/src/pages/RecipeViewPage.tsx:73-75`) -> `videoPlayerRef.current?.seekTo(seconds)`.
  - `CookModePage` (`frontend/src/pages/CookModePage.tsx`):
    - `handleHearCook()` (`lines 192-235`) and inner `startClip()` (`lines 216-228`) seek `cookVideoRef.current.currentTime = step.start` and call `video.play()`.
    - Segment stop (start to end): inline `onTimeUpdate` prop on `<video>` (`lines 301-307`) checks `if (hearingCook && step.end > step.start && v.currentTime >= step.end) { v.pause(); setHearingCook(false) }`.
    - `stopAllAudio()` (`lines 112-130`) pauses `cookVideoRef.current`.
- **Small swappable interface?** **No — only partially.** `VideoPlayer` exposes only `{ seekTo: (seconds: number) => void }` (`VideoPlayerHandle`) without `play`, `pause`, or `playSegment`. Furthermore, `CookModePage` does not use `VideoPlayer` at all—it directly controls a separate raw `<video ref={cookVideoRef}>` element for segment playback (`start` to `end`).

---

## 7. Honesty Rules

### Status label rendering (`frontend/src/components/StatusBadge.tsx:7-31`)
```tsx
const SOURCE_META: Record<Source, { label: string; className: string }> = {
  said: {
    label: 'Said',
    className: 'bg-said text-white',
  },
  shown: {
    label: 'Shown on video',
    className: 'bg-shown text-white',
  },
  unknown: {
    label: 'Not said',
    className: 'bg-unknown text-white',
  },
}

export function StatusBadge({ source }: StatusBadgeProps) {
  const meta = SOURCE_META[source]
  return (
    <span
      className={`inline-flex items-center rounded-pill px-2.5 py-0.5 text-xs font-semibold tracking-wide ${meta.className}`}
    >
      {meta.label}
    </span>
  )
}
```

### `null` quantity handling
- In `frontend/src/components/IngredientCard.tsx:27-30`: `originalMeasure` is `null` whenever `ingredient.quantity === null`.
- In `lines 81-107`:
  - If `ingredient.corrected` is present, `{originalMeasure ?? 'Not said'}` renders struck through next to `{ingredient.corrected.value}`.
  - Else if `ingredient.source === 'unknown' || originalMeasure === null`, it explicitly renders `<span className="text-base font-semibold text-unknown">Not said</span>` (plus `"Ask the cook"` when an unanswered `linkedQuestion` exists).
- Confirmed: a `null` quantity is **never** rendered as `0` or blank (`mapper.ts:33-38` also turns empty strings into `null`).

### `frontend/src/components/IngredientCard.tsx` (verbatim)

```tsx
import { useState } from 'react'
import { formatTimestamp } from '../lib/format'
import type { Ingredient, Question } from '../types'
import { PlayIcon } from './Icons'
import { StatusBadge } from './StatusBadge'

interface IngredientCardProps {
  ingredient: Ingredient
  linkedQuestion?: Question
  canEdit: boolean
  onSeek: (seconds: number, label: string) => void
  onSubmitAnswer: (questionId: string, value: string) => Promise<void>
}

export function IngredientCard({
  ingredient,
  linkedQuestion,
  canEdit,
  onSeek,
  onSubmitAnswer,
}: IngredientCardProps) {
  const [askOpen, setAskOpen] = useState(false)
  const [answerText, setAnswerText] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const originalMeasure =
    ingredient.quantity !== null
      ? [ingredient.quantity, ingredient.unit].filter(Boolean).join(' ')
      : null

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!linkedQuestion || !answerText.trim()) return
    setSaving(true)
    setSaveError(null)
    try {
      await onSubmitAnswer(linkedQuestion.id, answerText.trim())
      setAnswerText('')
      setAskOpen(false)
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Could not save answer.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <article className="rounded-card border border-rule bg-paper p-4 shadow-card transition-colors hover:border-ink/25">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge source={ingredient.source} />
            {ingredient.corrected && (
              <span className="inline-flex items-center rounded-pill border border-gajar/40 bg-gajar-soft px-2.5 py-0.5 text-xs font-semibold text-ink">
                Added later · {ingredient.corrected.by}
              </span>
            )}
          </div>

          <h3 className="mt-2 font-serif text-lg font-semibold text-ink">
            {ingredient.name}
          </h3>
        </div>

        <button
          type="button"
          onClick={() => onSeek(ingredient.at, ingredient.name)}
          aria-label={`Jump video to ${formatTimestamp(ingredient.at)} for ${ingredient.name}`}
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-pill border border-rule bg-paper-warm px-3 text-xs font-semibold text-ink transition-colors hover:border-gajar hover:bg-gajar-soft"
        >
          <PlayIcon className="h-3.5 w-3.5 text-gajar" />
          <span>{formatTimestamp(ingredient.at)}</span>
        </button>
      </div>

      {/* Quantity display — never show null as 0 or blank */}
      <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
        {ingredient.corrected ? (
          <>
            <span className="text-sm text-ink-muted line-through">
              {originalMeasure ?? 'Not said'}
            </span>
            <span className="text-lg font-bold text-ink">
              {ingredient.corrected.value}
            </span>
          </>
        ) : ingredient.source === 'unknown' || originalMeasure === null ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-base font-semibold text-unknown">
              Not said
            </span>
            {linkedQuestion && !linkedQuestion.answered && (
              <button
                type="button"
                onClick={() => setAskOpen((open) => !open)}
                className="inline-flex min-h-9 items-center rounded-pill border border-gajar bg-gajar-soft px-3 text-xs font-semibold text-ink hover:bg-gajar hover:text-ink"
              >
                {askOpen ? 'Close' : 'Ask the cook'}
              </button>
            )}
          </div>
        ) : (
          <span className="text-lg font-bold text-ink">{originalMeasure}</span>
        )}
      </div>

      {/* Exact cook words */}
      {ingredient.her_words && (
        <blockquote className="mt-2.5 border-l-2 border-rule pl-3 text-sm italic leading-relaxed text-ink-muted">
          “{ingredient.her_words}”
        </blockquote>
      )}

      {/* Shown on video gesture frame */}
      {ingredient.source === 'shown' && ingredient.gesture && (
        <div className="mt-3 flex items-center gap-3 rounded-control border border-shown/25 bg-shown-soft p-2.5">
          <button
            type="button"
            onClick={() => onSeek(ingredient.at, ingredient.name)}
            className="shrink-0 overflow-hidden rounded-control border border-shown/30 bg-paper"
            aria-label={`Play video proof for ${ingredient.name} at ${formatTimestamp(ingredient.at)}`}
          >
            <img
              src={ingredient.gesture.url}
              alt={ingredient.gesture.note}
              className="h-16 w-24 object-cover"
            />
          </button>
          <p className="text-xs leading-relaxed text-ink">
            {ingredient.gesture.note}
          </p>
        </div>
      )}

      {/* Inline Ask-the-cook form */}
      {askOpen && linkedQuestion && (
        <form
          onSubmit={handleSave}
          className="mt-3 rounded-control border border-rule bg-cream p-3"
        >
          <p className="text-sm font-medium text-ink">{linkedQuestion.text}</p>
          {canEdit ? (
            <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
              <label htmlFor={`ask-${ingredient.id}`} className="sr-only">
                Cook’s answer for {ingredient.name}
              </label>
              <input
                id={`ask-${ingredient.id}`}
                type="text"
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="e.g. 2 spoons, 1/4 tsp"
                className="min-h-11 flex-1 rounded-control border border-rule bg-paper px-3 text-sm text-ink placeholder:text-ink-muted/70"
                required
              />
              <button
                type="submit"
                disabled={saving || !answerText.trim()}
                className="min-h-11 rounded-pill bg-gajar px-4 text-sm font-semibold text-ink hover:bg-gajar-hover disabled:opacity-55"
              >
                {saving ? 'Saving…' : 'Save answer'}
              </button>
            </div>
          ) : (
            <p className="mt-2 text-xs text-ink-muted">
              Only the browser that uploaded this video can save edits.
            </p>
          )}
          {saveError && (
            <p className="mt-2 text-xs font-medium text-danger">{saveError}</p>
          )}
        </form>
      )}
    </article>
  )
}
```

---

## 8. Network Calls

Grep across `frontend/src/**/*.{ts,tsx}` for `fetch(`, `axios`, `XMLHttpRequest`:
- `frontend/src/api/client.ts:49` — `const response = await fetch(\`${baseUrl}${path}\`, {`
- `frontend/src/api/client.ts:81` — `const xhr = new XMLHttpRequest()`

Confirmed: **all** network calls live exclusively in `frontend/src/api/client.ts`.

---

## 9. Checks

Command: `npm run build && npm run lint` inside `frontend/` (exit code `0`):

```text
> frontend@0.0.0 build
> tsc -b && vite build

vite v8.4.4 building client environment for production...
transforming...
✓ 120 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.91 kB │ gzip:   0.50 kB
dist/assets/index-B1TIk-mf.css   34.44 kB │ gzip:   6.92 kB
dist/assets/index-plP_hjCv.js   330.44 kB │ gzip: 100.41 kB

✓ built in 1.02s

> frontend@0.0.0 lint
> oxlint

Found 0 warnings and 0 errors.
Finished in 484ms on 31 files with 116 rules using 12 threads.
```

TypeScript errors: **0** (`tsc -b` passed with `"strict": true`).

---

## 10. Responsive and a11y

### Verification coverage (at `390x844` and `1280x800` via headless Microsoft Edge CDP)
- **Verified at 390px and 1280px** (0 horizontal overflows, 0 broken images, 0 console errors):
  - Home (`#/`)
  - Upload (`#/new` — verified 188px dropzone height, disabled submit, privacy note)
  - Processing (`#/r/sample?state=UPLOADING`, `LISTENING`, `WRITING`, `LOOKING`, `FAILED`)
  - Recipe View (`#/r/sample`, `?lang=hi`, filtered `3 shown`, timestamp seek `"Jumping to 01:18"`, `Ask the cook` form submission, `Delete Recipe` confirmation modal)
  - Cook Mode (`#/r/sample/cook`, `?lang=hi`, done-check toggles, Step 2 timer start & persistence across Step 3)
  - Dev Status (`#/dev/status`) and 404 (`#/not-a-route`)
- **NOT verified:**
  - Real `/sample.mp4` `<video>` playback (file is missing, so placeholder UI ran instead).
  - Live `UploadPage` file selection, `>10 min` rejection on an actual video file, `extractFrames` canvas extraction, and real `PUT` upload flow.
  - Real Amazon Polly `<audio>` playback in Cook Mode (`mockGetStepSpeech` returns `{ url: "" }`).
  - Live backend API mode (`VITE_USE_MOCK=false`) and CORS preflight/Range requests.
  - `ErrorBoundary` crash fallback UI.
  - Screen-reader navigation (NVDA/VoiceOver) and keyboard-only Tab traversal across all controls.

### Accessibility findings
- **Missing `alt` text:** None (`IngredientCard.tsx:128` and `HomePage.tsx:113` both set non-empty `alt` text).
- **Missing focus styles:** Global `:focus-visible` ring (`3px solid var(--color-gajar)`) applies to all visible buttons, links, inputs, and checkboxes, **except** the file dropzone in `UploadPage.tsx:167-214`: `<input type="file" className="sr-only">` is hidden off-screen and its `<label>` lacks `peer-focus-visible` / `focus-within` outline styling, so keyboard focus on the file picker is not visibly indicated.
- **Tap targets under 56px in Cook Mode (`CookModePage.tsx`, measured at `390x844`):**
  1. `Pause` / `Resume` button in sticky timer bar (`min-h-10`): **40px** height (`66x40`) — *under 56px*.
  2. `Dismiss` button in sticky timer bar (`min-h-10`): **40px** height (`76x40`) — *under 56px*.
  3. `EN` button in `LanguageToggle` (`large`, `min-h-12`): **48px** height (`54x48`) — *under 56px*.
  4. `हिं` button in `LanguageToggle` (`large`, `min-h-12`): **48px** height (`45x48`) — *under 56px*.
  *(All primary Cook Mode controls—`Recipe` link `56px`, `Hear the Cook` `56px`, `Read Aloud` `56px`, `Start timer` `56px`, done-check cards `82px`, `Back` `56px`, `Next` `56px`—meet the 56px minimum.)*

---

## 11. Spec Deviations & Assumptions

### Spec deviations
1. **Token location (`tailwind.config` missing):** No `tailwind.config.ts` or `tailwind.config.js` exists; Tailwind v4 uses `@theme` + `:root` inside `frontend/src/index.css`.
2. **Hardcoded `px` font size in Cook Mode:** `CookModePage.tsx:413` uses `text-[21px] sm:text-[24px]` instead of the `--text-cook-body` CSS token.
3. **Sub-56px Cook Mode secondary controls:** Top timer bar buttons (`40px`) and `LanguageToggle` (`48px`) in `CookModePage.tsx` are smaller than 56px.
4. **Missing `/public/sample.mp4`:** The sample video file is not present in `frontend/public/`.
5. **Amplify config duplication:** Both `amplify.yml` and pre-existing `amplify.yaml` exist at the repository root.
6. **Unused starter boilerplate files:** `src/App.css`, `src/assets/{hero.png,react.svg,vite.svg}`, and `public/icons.svg` remain from the Vite scaffold.
7. **Mock step count:** Sample recipe has 6 steps (`Step 1 of 6`) rather than 8 steps.
8. **Post-answer trust summary count:** Answering an `"unknown"` ingredient in `mockSubmitAnswer` sets `ingredient.corrected` without changing `ingredient.source`, so the Trust Summary Bar still counts that item under `not said`.

### Assumptions made
- **Auto-seeded edit key in mock mode:** `mock.ts:288-290` seeds `localStorage.setItem('key:sample', 'mock-sample-edit-key')` so judges can test `Ask the cook` and `Delete Recipe` immediately on `#/r/sample`.
- **Simulated video fallback:** `VideoPlayer.tsx` and `CookModePage.tsx` simulate playback timers when `/sample.mp4` fails to load so timestamp jumping remains demonstrable.
- **Read Aloud fallback:** When `GET /recipes/{id}/steps/{step_id}/speech` returns `{ url: "" }` in mock mode, `CookModePage.tsx` falls back to browser `window.speechSynthesis` (`hi-IN` / `en-IN`).

---

## 12. Known Bugs, TODOs, and Stubs

- **`TODO` / `FIXME` comments in `src/`:** None.
- **Fake / stubbed behavior (mock mode):**
  - `src/api/mock.ts` simulates all 7 endpoints in memory (`setTimeout` transitions every 2.4s from `LISTENING` -> `WRITING` -> `LOOKING` -> `READY`), returns `mock://` upload URLs, discards extracted frames (`mockUploadFrame`), returns `{ url: '' }` for speech (`mockGetStepSpeech`), and uses `/frames/*.svg` illustrations.
  - `VideoPlayer.tsx` (`simTime` hardcoded to `/ 06:40` = `400s`) and `CookModePage.tsx` (`simClipTimerRef`) run simulated timers when `/sample.mp4` is missing.
- **Known bugs / gaps:**
  1. `CookModePage.tsx`: `checkedByStep` state is in-memory only and is lost on refresh; `stepIndex` is not reset if route `:id` changes in place without unmounting.
  2. `UploadPage.tsx`: `<input type="file" className="sr-only">` does not trigger a visible focus ring on the dropzone `<label>`.
  3. `CookModePage.tsx`: `Pause`/`Dismiss` (`40px`) and `EN`/`हिं` (`48px`) tap targets are under `56px`.
  4. `mock.ts`: Answering an `"unknown"` ingredient updates `corrected`, but `TrustSummaryBar` continues counting it under `not said`.

---

## 13. Screenshots (`docs/shots/`)

All 26 PNGs saved in `d:\git\AWS-winter-hack\docs\shots\`:

- `home-390.png`, `home-1280.png`
- `upload-390.png`, `upload-1280.png`
- `processing-uploading-390.png`, `processing-uploading-1280.png`
- `processing-listening-390.png`, `processing-listening-1280.png`
- `processing-writing-390.png`, `processing-writing-1280.png`
- `processing-looking-390.png`, `processing-looking-1280.png`
- `processing-failed-390.png`, `processing-failed-1280.png`
- `recipe-ready-390.png`, `recipe-ready-1280.png`
- `recipe-ready-hi-390.png`, `recipe-ready-hi-1280.png`
- `recipe-filtered-shown-390.png`, `recipe-filtered-shown-1280.png`
- `recipe-delete-modal-390.png`, `recipe-delete-modal-1280.png`
- `cook-mode-390.png`, `cook-mode-1280.png`
- `cook-mode-hi-timer-390.png`, `cook-mode-hi-timer-1280.png`

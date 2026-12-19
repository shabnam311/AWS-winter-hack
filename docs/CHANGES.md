# Andaaz Se — Frontend Changes (Phases 1–4)

## 1. Files Changed, Added, and Deleted

### Added
- `frontend/src/lib/status.ts` — Derived display status (`getDisplayStatus`, `DISPLAY_STATUS_META`) for `'said' | 'shown' | 'answered' | 'not_said'`.
- `frontend/src/lib/scale.ts` — Honest `1x / 2x / 3x` ingredient scaler (`scaleMeasureString`, `scaleIngredient`).
- `frontend/src/player/PlayerController.ts` — Swappable player interface (`PlayerController`), `Html5Player`, and `YouTubePlayer`.
- `frontend/src/components/GalleryCard.tsx` — Gallery summary card with thumbnail, cook/duration metadata, mini 4-colour trust bar, and conditional `"Checked by"` eyebrow.
- `frontend/src/pages/RecipesPage.tsx` — Static recipe gallery page (`#/recipes`) with tag filter chips.
- `frontend/public/recipes/index.json` — Empty (`[]`) static gallery index.
- `frontend/public/recipes/_TEMPLATE.json` — Schema template for adding static recipes.
- `docs/shots/v2/*.png` — 14 updated verification screenshots at `390px` and `1280px` (`home`, `gallery`, `recipe-ready`, `recipe-ready-hi`, `recipe-scaled-2x`, `cook-mode`, `cook-mode-hi-timer`).

### Modified
- `amplify.yml` — Pinned `nvm install 22` and `nvm use 22` before `npm ci`.
- `frontend/src/index.css` — Added `--color-answered`, `--color-answered-soft`, and `@media print` stylesheet.
- `frontend/src/types.ts` — Added `DisplayStatus`, `RecipeVideo`, `CookInfo`, `RecipeNote`, `GalleryCounts`, `GalleryRecipeSummary`, `'PROCESSING'` status, optional `Ingredient.at`, `Step.ingredient_ids`/`frame_url`/`checks_hi`, and `Recipe.video`/`duration_sec`/`cook`/`prep_minutes`/`cook_minutes`/`servings`/`notes`/`verified`/`is_sample`.
- `frontend/src/api/mapper.ts` — Added `console.warn` dev fallbacks, `'PROCESSING'` unknown-status fallback, optional `at`, `mapVideo` (with legacy `video_url` fallback), `mapGalleryIndex`, and mappings for all new fields.
- `frontend/src/api/client.ts` — Added `listGalleryRecipes()` and static gallery `/recipes/{slug}.json` resolution inside `getRecipe(id)`.
- `frontend/src/api/mock.ts` — Updated `SAMPLE_RECIPE` to `video: { kind: 'file', url: '/sample.mp4' }`, `is_sample: true`, added `ing-15` (`source: 'unknown'`, `quantity: null`, answered question `q-badi-elaichi`), added `ingredient_ids` + `checks_hi` on steps, and added `PROCESSING` to `?state=`.
- `frontend/src/lib/storage.ts` — Added `sessionStorage` helpers `getIngredientTicks` and `saveIngredientTicks` (`ticks:${id}`).
- `frontend/src/lib/extractFrames.ts` — Added `captureFrameAt` canvas helper for file-video step thumbnails.
- `frontend/src/components/StatusBadge.tsx` — Switched to `DisplayStatus` and `DISPLAY_STATUS_META`.
- `frontend/src/components/TrustSummaryBar.tsx` — 4-way status bar/filter (`said`, `shown`, `not_said`, `answered`) omitting zero counts.
- `frontend/src/components/IngredientCard.tsx` — Uses `getDisplayStatus`, hides missing `at` timestamp/jump, adds checklist checkbox (`ticks:${id}`), and renders scaled values.
- `frontend/src/components/StepCard.tsx` — Renders `"Amount not said by the cook"`, `"Amounts in this step"` chips, `checks_hi`, and `frame_url` / canvas-captured step photo.
- `frontend/src/components/LanguageToggle.tsx` — Raised `large` buttons to `min-h-14 min-w-14` (`56px`).
- `frontend/src/components/VideoPlayer.tsx` — Uses `PlayerController` (`Html5Player` / `YouTubePlayer`), displays YouTube credit, keeps `"Jumping to MM:SS"` + orange pulse for both adapters, removes developer text (`"Video unavailable"` outside mock mode, `"Simulated playback"` only in mock mode), and sizes compact Play button to `min-h-14`.
- `frontend/src/pages/ProcessingPage.tsx` — Added `'PROCESSING'` (`"Working on it"`) view.
- `frontend/src/pages/HomePage.tsx` — Added `"Recipes from real kitchens"` grid (hidden when empty), updated `"Try a sample"` to open first gallery item when available, and updated `StatusBadge` usage.
- `frontend/src/pages/UploadPage.tsx` — Added visible `peer-focus-visible` focus ring on the dropzone `<label>`.
- `frontend/src/pages/RecipeViewPage.tsx` — Added `"Sample data, not from a real video"` ribbon, `"Checked by {by}"` eyebrow, header info strip, `"Jump to steps"`, `"Share"`, `1x/2x/3x` scaler, `sessionStorage` ticks, optional `"Cook's notes"`, and `.no-print` markers.
- `frontend/src/pages/CookModePage.tsx` — Added `"Sample data, not from a real video"` ribbon, embedded shared `VideoPlayer` mini-player (`playSegment`), `"Amounts in this step"`, `"Amount not said by the cook"`, `checks_hi`, `text-cook-body` token, and `min-h-14` on `Pause`/`Dismiss`.
- `frontend/src/pages/DevStatusPage.tsx` — Added `#/recipes` and `?state=PROCESSING` links.
- `frontend/src/App.tsx` — Added `/recipes` route.
- `frontend/README.md` & `frontend/CONNECT.md` — Documented Amplify monorepo env vars, static gallery files, and all new/updated contract fields.

### Deleted
- `amplify.yaml`
- `frontend/src/App.css`
- `frontend/src/assets/hero.png`, `frontend/src/assets/react.svg`, `frontend/src/assets/vite.svg`
- `frontend/public/icons.svg`

---

## 2. New & Changed Contract Fields

- `Status`: added `'PROCESSING'` (all unknown statuses from backend map here).
- `Ingredient.at`: changed from required `number` to optional `number | undefined` (`at?: number`).
- `Step`: added optional `ingredient_ids?: string[]`, `frame_url?: string`, `checks_hi?: string[]`.
- `Recipe.video`: `{ kind: 'file'; url: string } | { kind: 'youtube'; id: string; credit?: string }` (mapper still accepts legacy `video_url` as `kind: 'file'`).
- `Recipe` optional metadata: `duration_sec?: number`, `cook?: { name: string; relation?: string }`, `prep_minutes?: number`, `cook_minutes?: number`, `servings?: number`, `notes?: { text: string; at?: number }[]`, `verified?: { by: string }`, `is_sample?: boolean`.
- Static gallery files: `public/recipes/index.json` (array of up to 6 `GalleryRecipeSummary` entries) and `public/recipes/{slug}.json` (full `Recipe` JSON).

---

## 3. Still Untested

- **Real video file playback:** `/public/sample.mp4` is not present, so `Html5Player` real media seeking, segment playback, and canvas step-frame capture (`captureFrameAt`) were not exercised against an actual MP4/MOV file.
- **Real upload flow:** End-to-end `POST /recipes` -> `PUT` S3 upload -> `POST /recipes/{id}/process` -> `GET /recipes/{id}` polling against live API Gateway/S3 (`VITE_USE_MOCK=false`) is untested.
- **`extractFrames` on a phone:** Browser frame extraction (1 JPEG every 2s, 640px wide, max 300) was not tested on mobile Safari/Chrome hardware.
- **YouTube adapter with a real ID:** `YouTubePlayer` (`https://www.youtube.com/iframe_api`, `loadVideoById`, 250ms `getCurrentTime` polling) was type-checked and built, but has not been tested against a live YouTube video ID or populated `public/recipes/index.json` gallery item.

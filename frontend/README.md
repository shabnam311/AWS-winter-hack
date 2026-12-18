# Andaaz Se — Frontend

**Record someone cooking in Hindi. Get an honest recipe linked to every moment in the video.**

Vague phrases like *"thoda sa"* or *"andaaz se"* are never guessed as numbers—they are labelled **Not said** until the cook answers.

## Local Development

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

By default, `VITE_USE_MOCK=true`, which runs the app against the in-memory Gajar Ka Halwa sample recipe (with simulated playback when `/sample.mp4` is absent).

## Build & Lint

```bash
npm run lint
npm run build
```

Production static assets are emitted to `frontend/dist/` for AWS Amplify Hosting (`amplify.yml` at repo root).

In **AWS Amplify Console → Hosting → Environment variables**, set:
- `AMPLIFY_MONOREPO_APP_ROOT=frontend`
- `VITE_API_BASE_URL=https://<your-api-id>.execute-api.ap-south-1.amazonaws.com`
- `VITE_USE_MOCK=false`

## Adding a Static Gallery Recipe (No Backend)

1. Save the full `Recipe` JSON at `public/recipes/{slug}.json` using `public/recipes/_TEMPLATE.json` as the schema guide.
2. Add a summary entry (`slug`, `title`, `cook`, `tags`, `duration_sec`, optional `thumb`, `counts`, optional `verified`, `video`) to `public/recipes/index.json` (up to 6 entries).
3. Gallery recipes load directly from `/recipes/{slug}.json` as read-only `READY` recipes without any API call.

## Screens (HashRouter)

- `#/` — Home (before/after proof preview, Try a sample, Add a recipe, optional gallery strip)
- `#/recipes` — Static kitchen recipe gallery with tag filters
- `#/new` — Upload (3-item checklist, 10-minute duration check, consent, frame extraction)
- `#/r/:id` — Processing stepper (`UPLOADING`, `LISTENING`, `WRITING`, `LOOKING`, `PROCESSING`, `FAILED`) or Proof-first Recipe View (`READY`)
- `#/r/:id/cook` — Cook Mode (56px tap targets, `EN / हिं` toggle, mini player, done-checks, Hear the Cook, Read Aloud, persistent timer, Wake Lock)
- `#/dev/status` — Screen & state directory (only mounted when `VITE_USE_MOCK=true`)

## Connecting the Backend

See [CONNECT.md](./CONNECT.md) for the full API contract, CORS rules (API Gateway + S3), and steps to set `VITE_USE_MOCK=false`.

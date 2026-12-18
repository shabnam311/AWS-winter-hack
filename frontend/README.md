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

By default, `VITE_USE_MOCK=true`, which runs the app against the in-memory Gajar Ka Halwa sample recipe (`/sample.mp4` if placed in `public/sample.mp4`, or an interactive timestamp placeholder if absent).

## Build & Lint

```bash
npm run lint
npm run build
```

Production static assets are emitted to `frontend/dist/` for AWS Amplify Hosting (`amplify.yml` at repo root).

## Screens (HashRouter)

- `#/` — Home (before/after proof preview, Try a sample, Add a recipe)
- `#/new` — Upload (3-item checklist, 10-minute duration check, consent, frame extraction)
- `#/r/:id` — Processing stepper (`UPLOADING`, `LISTENING`, `WRITING`, `LOOKING`, `FAILED`) or Proof-first Recipe View (`READY`)
- `#/r/:id/cook` — Cook Mode (56px tap targets, `EN / हिं` toggle, done-checks, Hear the Cook, Read Aloud, persistent timer, Wake Lock)
- `#/dev/status` — Screen & state directory (only mounted when `VITE_USE_MOCK=true`)

## Connecting the Backend

See [CONNECT.md](./CONNECT.md) for the full API contract, CORS rules (API Gateway + S3), and steps to set `VITE_USE_MOCK=false`.

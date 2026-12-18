# Connecting the Andaaz Se Frontend to the Backend

All HTTP requests live in `src/api/client.ts`. All backend-to-frontend field mapping lives in `src/api/mapper.ts`. If a backend field name differs, update `src/api/mapper.ts` only—no UI components need to change.

## 1. Environment Variables

Configure these in `.env.local` (local) and in **AWS Amplify Console → Hosting → Environment variables** (production):

| Variable | Description | Example |
|---|---|---|
| `AMPLIFY_MONOREPO_APP_ROOT` | Amplify monorepo app root | `frontend` |
| `VITE_USE_MOCK` | `"true"` for in-memory mock mode, `"false"` for live backend | `false` |
| `VITE_API_BASE_URL` | Deployed API Gateway base URL (no trailing slash) | `https://xyz.execute-api.ap-south-1.amazonaws.com` |

## 2. Static Gallery Path (No Backend Required)

- `public/recipes/index.json` — Array of up to 6 summary entries (`{ slug, title, cook, tags, duration_sec, thumb?, counts: { said, shown, not_said, answered }, verified?: { by }, video }`).
- `public/recipes/{slug}.json` — Full `Recipe` JSON loaded directly when `#/r/{slug}` matches an entry in `index.json` (read-only, forced `READY`, no API call).
- `public/recipes/_TEMPLATE.json` — Reference schema for adding static recipes.

## 3. API Endpoints & Payloads

### `POST /recipes`
Creates a new recipe record and returns presigned S3 upload URLs plus a browser-held edit key (saved in `localStorage` as `key:{id}`).

**Response (`200` / `201`)**
```json
{
  "id": "rec_01JFX...",
  "upload_url": "https://bucket.s3.ap-south-1.amazonaws.com/...",
  "edit_key": "secret-edit-token",
  "frame_upload_urls": [
    "https://bucket.s3.ap-south-1.amazonaws.com/frames/000.jpg?...",
    "https://bucket.s3.ap-south-1.amazonaws.com/frames/001.jpg?..."
  ]
}
```
> `frame_upload_urls` is optional. If omitted or empty, frame extraction/upload is skipped silently.

---

### `PUT <upload_url>`
Direct browser-to-S3 upload of the raw video (`Content-Type: video/mp4` or the file's MIME type). Invoked with `XMLHttpRequest` to report upload progress.

---

### `PUT <frame_upload_url>` *(optional)*
Direct browser-to-S3 upload of JPEG frames extracted at 1 frame every 2 seconds (640px wide, max 300 frames) with `Content-Type: image/jpeg`.

---

### `POST /recipes/{id}/process`
Starts transcription and recipe generation (and retries a `FAILED` recipe).

**Response (`200` / `202`)**: empty body or status JSON.

---

### `GET /recipes/{id}`
Polled every 3 seconds while `status` is not `"READY"` or `"FAILED"` (with exponential backoff on transient errors).

**Response (`200`)**
```json
{
  "id": "rec_01JFX...",
  "title": "Dadi's Winter Gajar Ka Halwa",
  "status": "READY",
  "error": null,
  "duration_sec": 392,
  "cook": {
    "name": "Dadi",
    "relation": "Grandmother"
  },
  "prep_minutes": 15,
  "cook_minutes": 35,
  "servings": 4,
  "verified": {
    "by": "Family reviewer"
  },
  "is_sample": false,
  "video": {
    "kind": "file",
    "url": "https://bucket.s3.ap-south-1.amazonaws.com/..."
  },
  "notes": [
    {
      "text": "Stir often once the milk thickens.",
      "at": 115
    }
  ],
  "ingredients": [
    {
      "id": "ing-1",
      "name": "Red carrots (Gajar)",
      "quantity": "1",
      "unit": "kg",
      "source": "said",
      "her_words": "Ek kilo laal wali gaajar lena",
      "at": 18
    },
    {
      "id": "ing-4",
      "name": "Desi ghee",
      "quantity": "2",
      "unit": "tbsp",
      "source": "shown",
      "her_words": "Thoda ghee daal ke bhoon lo",
      "at": 78,
      "gesture": {
        "url": "https://bucket.s3.ap-south-1.amazonaws.com/frames/039.jpg?...",
        "note": "Cook scooped two full spoons of melted ghee."
      }
    },
    {
      "id": "ing-7",
      "name": "Saffron strands (Kesar)",
      "quantity": null,
      "unit": null,
      "source": "unknown",
      "her_words": "Thoda sa kesar upar se daal dena"
    }
  ],
  "steps": [
    {
      "id": "step-1",
      "text_en": "Add 1 litre milk and 1 kg grated carrots to a heavy kadhai.",
      "text_hi": "एक भारी कड़ाही में 1 लीटर दूध और 1 किलो कद्दूकस गाजर डालें।",
      "start": 14,
      "end": 72,
      "ingredient_ids": ["ing-1"],
      "frame_url": "https://bucket.s3.ap-south-1.amazonaws.com/steps/step-1.jpg?...",
      "checks": ["Milk covers carrots evenly"],
      "checks_hi": ["दूध गाजर को बराबर ढक ले"],
      "timer_seconds": 900,
      "needs_review": false
    }
  ],
  "questions": [
    {
      "id": "q-kesar",
      "ingredient_id": "ing-7",
      "text": "Roughly how many strands of saffron did you sprinkle?",
      "answered": null
    }
  ]
}
```

#### Field notes
- `status`: `"UPLOADING" | "LISTENING" | "WRITING" | "LOOKING" | "PROCESSING" | "READY" | "FAILED"`. Any unknown status string maps to `"PROCESSING"` (`"Working on it"`).
- `video`: `{ kind: "file", url: "..." }` or `{ kind: "youtube", id: "...", credit?: "..." }`. Legacy `video_url` string is still accepted by `mapper.ts` and normalized to `{ kind: "file", url }`.
- `ingredients[].at`: optional (`number`). When omitted, no timestamp pill is rendered.
- `ingredients[]`: display status is derived by `getDisplayStatus` (`corrected` -> `"Cook answered later"`, `quantity === null` -> `"Not said"`, `"shown"` -> `"Shown on video"`, `"said"` -> `"Said"`).
- `steps[].ingredient_ids`: optional `string[]` referencing ingredient IDs used in that step.
- `steps[].frame_url`: optional `string` thumbnail URL for the step.
- `steps[].checks_hi`: optional `string[]` Hindi check cues (falls back to `checks` when absent).
- `cook`, `prep_minutes`, `cook_minutes`, `servings`, `duration_sec`, `notes`, `verified`, `is_sample`: all optional on `Recipe`. `"Checked by {by}"` eyebrow renders only when `verified` is present; `"Sample data, not from a real video"` ribbon renders when `is_sample` is true or in mock mode.

---

### `POST /recipes/{id}/answers`
Submits the cook's answer to a question.

- **Headers**: `Content-Type: application/json`, `X-Edit-Key: <edit_key>`
- **Body**:
```json
{
  "question_id": "q-kesar",
  "value": "10-12 strands"
}
```
- **Response (`200` / `204`)**: empty or updated question/recipe. The frontend re-fetches `GET /recipes/{id}`.

---

### `DELETE /recipes/{id}`
Deletes the recipe and its media.

- **Headers**: `X-Edit-Key: <edit_key>`
- **Response (`200` / `204`)**: empty.

---

### `GET /recipes/{id}/steps/{step_id}/speech`
Returns a playable audio URL (e.g. Amazon Polly presigned MP3) for Read Aloud in Cook Mode.

**Response (`200`)**
```json
{
  "url": "https://bucket.s3.ap-south-1.amazonaws.com/speech/step-1.mp3?..."
}
```

---

## 4. Required CORS Configuration

### API Gateway (HTTP API) CORS
- **AllowOrigins**: your Amplify domain (`https://main.<appId>.amplifyapp.com`) and `http://localhost:5173` during development
- **AllowMethods**: `GET`, `POST`, `PUT`, `DELETE`, `OPTIONS`
- **AllowHeaders**: `Content-Type`, `X-Edit-Key`

### S3 Bucket CORS
Required for direct browser video/frame uploads (`PUT`) and HTML5 `<video>` seeking/playback (`GET` with `Range` requests):

```json
[
  {
    "AllowedOrigins": [
      "https://main.<appId>.amplifyapp.com",
      "http://localhost:5173"
    ],
    "AllowedMethods": ["GET", "PUT", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag", "Accept-Ranges", "Content-Range", "Content-Length"],
    "MaxAgeSeconds": 3600
  }
]
```

## 5. Flipping `VITE_USE_MOCK` to `false`

1. Verify API Gateway and S3 CORS rules above are deployed.
2. Set `AMPLIFY_MONOREPO_APP_ROOT=frontend`, `VITE_API_BASE_URL=https://<your-api-id>.execute-api.ap-south-1.amazonaws.com`, and `VITE_USE_MOCK=false`.
3. Run `npm run build` (or trigger an Amplify redeploy—Amplify bakes `VITE_*` variables at build time).
4. Test `/new` with a short 15-second MP4 and verify `/r/:id` transitions through `LISTENING → WRITING → LOOKING → READY` and video seeking works.

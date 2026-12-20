# Cook with Dadi

A cooking video in, a recipe with real amounts out. Every amount says where it came from.

Ask a grandmother how much ghee goes in and she says "thoda sa", then tells you to stop when the carrots look glossy. A student cooking alone in a hostel cannot follow that. Recipe apps fill the gap with confident numbers nobody measured.

Cook with Dadi takes a video of someone cooking and explaining as they go, in Hindi, English or a mix. It writes a step-by-step recipe from the cook's own words. Where the cook said an amount, it says so. Where she did not, it estimates from what the video shows and marks the amount as an estimate. Where the video gives no basis, it says "not told" and asks the cook. The cook can correct any amount, and the correction is kept next to the original.

Built for Winter Hacks (WeMakeDevs x AWS Builder Center), 17 to 20 December 2026.

| Link | URL |
|---|---|
| Live site | https://aws-winter-hack.amplify.app/ |
| Demo video | [FILL: YouTube link] |
| Repository | https://github.com/shabnam311/AWS-winter-hack |

## Try it in two minutes

No account and no login.

1. Open the live site. The homepage lists recipes recorded by the team. [FILL: say who cooked them]
2. Open one. Tap an ingredient or a step: the video jumps to the moment the cook said it.
3. Look at the amount labels (explained below). Find one marked **Estimated from video** and compare it with the amount in the cook's own words.
4. Find an amount marked **Amount not told** and answer it. Your answer appears as **Answered**, and the original stays visible.
5. Press **Start Cook Mode** for one step per screen, timers and read-aloud.
6. To make your own, press **Make a recipe**, tick the rights box and choose a short MP4 (a clip of 1 to 3 minutes is best).

## Why it is different

- **Every amount carries its source.** `Cook said`, `Estimated from video`, `Answered`, or `Amount not told`. The cook's exact words are kept as a quote beside the ingredient, with a timestamp that jumps the video.
- **Code checks what the model writes.** The model proposes a recipe. Plain code then checks that each quoted phrase really appears in the transcript and that each spoken amount was really spoken. Anything unproven is blanked or flagged.
- **A guess is never passed off as the cook's words.** An estimate is allowed only for an amount the cook did not give. It always starts with `~`, it carries the video frame it came from, and it is never shown as "Cook said".
- **Measured on our own cooking.** We cooked the dishes ourselves, so we know the true amounts. The results table below compares the estimates with them, including the misses.

## What the labels mean

| Label | Meaning |
|---|---|
| Cook said | The cook said this amount out loud. It is checked against the transcript. |
| Estimated from video | The cook gave no amount. We estimated it from the spoon, bowl, pan or portion in the video. Approximate. |
| Answered | The cook (or family) gave the amount later. The original stays visible. |
| Amount not told | The cook gave no amount and the video gave no basis. We ask instead of guessing. |

## What it does

- Upload a video (MP4). Progress is shown by stage: uploading, listening, writing, looking.
- A recipe with ingredients, steps, "look for this" cues the cook described, and timers the cook mentioned.
- Questions for the cook about anything missing, with tap-to-answer options.
- Cook mode: one step per screen, large text, done-checks, timer, read-aloud.
- Recipes in five interface languages: English, Hindi, Urdu, Tamil, Telugu. See Known limits for what that covers.
- Share a recipe by link. Anyone with the link can read it. Only the browser that uploaded it can change or delete it.

## How it works

```text
Browser (Amplify Hosting)
  |-- POST /uploads ------------> API Gateway -> Lambda (api) -> DynamoDB
  |-- video + up to 12 frames --> S3 (private, direct upload, size-limited)
  |-- POST /recipes/{id}/process -> Step Functions
        |-- Transcribe (Hindi, English, Tamil, Telugu)
        |-- Lambda (recipe): Bedrock Nova 2 Lite -> checks -> estimates -> Translate -> DynamoDB
        |-- on any failure: mark FAILED -> CloudWatch alarm -> SNS email
Browser polls GET /recipes/{id} until the recipe is ready or failed.
```

**What the AI does:** Transcribe turns speech into timed text. Nova writes the recipe from that text and, for amounts the cook did not give, looks at up to five video frames. Amazon Translate adds Hindi, Tamil, Telugu and Urdu text. **What plain code does:** timestamps, quote checking, number checking, labels, permissions, limits.

## Where AWS fits

| Service | Job |
|---|---|
| Amplify Hosting | Serves the React app |
| API Gateway (HTTP API) | Routes and throttles requests |
| Lambda (Python 3.12, arm64) | The API, and the recipe pipeline step |
| S3 | Videos, frames, audio. Private. Media expires after 90 days |
| DynamoDB (on demand) | Recipes, answers, the homepage list, the daily upload counter |
| Step Functions | Runs the pipeline with waits, retries and a failure state |
| Transcribe | Speech to text with timestamps, multi-language |
| Bedrock, Amazon Nova 2 Lite (global inference profile), via Strands Agents | Writes the recipe as structured output and estimates missing amounts from frames |
| Translate | Hindi, Tamil, Telugu and Urdu text for steps, cues and ingredient names |
| Polly (Kajal, neural) | Read-aloud audio in Cook mode, English and Hindi |
| CloudWatch, SNS | Logs and an email alarm when a run fails |
| AWS SAM / CloudFormation | The whole backend as code (`backend/template.yaml`) |

## Results

Observed across 5 cooking videos uploaded and published to the homepage (`Coffee Preparation`, `Chicken Biryani`, `Gud Wali Poha Kheer`, `Milk Coffee`, `Hot Chocolate`).

| Measure | Result |
|---|---|
| Recordings tested | 5 |
| Total ingredients extracted | 28 |
| Ingredients with a spoken amount (`Cook said`) | 7 |
| Ingredients with no spoken amount, estimated (`Estimated from video`) | 18 |
| Ingredients left as `Amount not told` | 3 |
| Estimates close to the true amount | Not measured (exact ground-truth amounts were not recorded beforehand) |
| Estimates wrongly shown as "Cook said" | 0 |

Only claim what was counted. Misses go in this table too.

## What is built, and what is not

| Part | State |
|---|---|
| Upload, transcribe, recipe, labels, questions, corrections, Cook mode, delete | Built and used on the live site |
| Quote check and spoken-number check | Built, covered by automated tests |
| Estimates from video frames | Built. Accuracy is in the table above. Weak for small amounts and for still photos |
| Five-language interface | Built. Hindi, Urdu, Tamil and Telugu strings should be checked by native speakers |
| Translated recipe text for real videos | Built with Amazon Translate. [FILL: say whether you tested a Tamil or Telugu clip end to end] |
| Accounts, "My recipes", sharing feed | Not built |
| Load testing | Not done |

## Known limits

- Speech is recognised in Hindi, English, Tamil and Telugu. A cook speaking another language will be misheard. Urdu is available as an interface and translated text only.
- The model can mishear or mis-structure. The checks catch wrong numbers and unheard quotes, not every error.
- Estimates from video are approximate. They are weaker for spices and small amounts, and for recordings that are photos with a voiceover.
- A gesture in a video is not a measurement. A pinch is not 1/4 teaspoon.
- Translated text is machine translated. Check ingredients for allergies before you cook.
- The edit key lives in the uploader's browser. Clearing browser data loses edit access.
- Not load tested. The real ceilings are AWS account quotas (Bedrock tokens, Lambda concurrency, Transcribe jobs).
- We do not fetch videos from YouTube or Instagram. You upload a file you have the right to use.

## Cost and safety limits

- Daily upload cap (default 50), API throttling (10 requests per second, burst 20), up to 300 MB per video, up to 12 frames.
- S3 bucket is private. Edit keys are stored only as hashes. Recipe IDs are random.
- Uploaders confirm they have the right to use the video. The cook can delete everything with one button.
- Media expires after 90 days.

## Run it yourself

Prerequisites: Python 3.12, Node 22, AWS SAM CLI, AWS credentials for `ap-south-1`, Bedrock model access for Nova 2 Lite.

```bash
# backend tests (AWS is simulated, the model is faked)
cd backend
pip install pytest "moto[s3,dynamodb,stepfunctions]" boto3 -r src/requirements.txt
pytest -q tests

# deploy the backend
sam build
sam deploy --guided   # stack name andaaz-se, set AlertEmail

# front end
cd ../frontend
cp .env.example .env.local   # set VITE_API_BASE_URL and VITE_USE_MOCK=false
npm ci
npm run dev
```

Without `VITE_USE_MOCK=false` the front end runs on built-in sample data. Set it to `false` for a real deployment.

## Repository

- `backend/` SAM template, Lambda code (`api.py`, `pipeline.py`, `checks.py`, `models.py`), tests
- `frontend/` React, Vite, TypeScript, Tailwind CSS
- `docs/` screenshots, UI notes, change log

## Team and AI tools

[FILL: names and one line for what each person built.]

AI tools used: Claude, for [FILL: for example code review, drafting copy and test scripts]. [FILL: any other tool.] Details in [CONTRIBUTIONS.md](CONTRIBUTIONS.md).

## Credits and licences

| Item | Source | Licence |
|---|---|---|
| Recipe videos and photos | Recorded by the team | Ours |
| Fonts (Fraunces, Inter, Lalezar, Noto Sans Devanagari, Noto Sans Tamil, Plus Jakarta Sans, Timmana) | Google Fonts | SIL Open Font License 1.1 |
| Libraries | React, Vite, Tailwind CSS, React Router, boto3, Strands Agents, pydantic | See each package |
| Hosted services | AWS | AWS terms |

Code is released under the MIT licence. See [LICENSE](LICENSE).

Lean into an **heirloom kitchen notebook** aesthetic rather than a standard SaaS dashboard. Your palette—cream (`#FFF8EC`), ink (`#2B211C`), and gajar orange (`#E4652E`) paired with Fraunces headings—naturally supports a warm, editorial look that makes the AI feel invisible and keeps the focus on the family cook.

## Screen-by-Screen UI Ideas

* **Home (`/`): The "90-Second Judge" Hook**
* Put a real, tactile **before/after preview card** right above the fold: *"thoda sa ghee"* on the left → a video thumbnail of a spoonful + *"Cook said: 2 spoons (added later)"* on the right.
* Make **Try a sample** the primary `#E4652E` pill button and **Add a recipe** a clean outlined secondary button underneath.
* Use a 3-card horizontal strip (stacked on mobile) with hand-drawn-style icons for the 3-step flow: *Record → Verify → Cook*.


* **Upload (`/new`): Calm, Phone-First Flow**
* Turn the recording advice into a **3-item visual checklist** (hands & pan visible, quiet room, hold spoon to camera) instead of a paragraph.
* Make the file picker a large, dashed-border dropzone (at least 160px tall) that shows the selected video's duration immediately after picking—if it's over 10 minutes, disable the button right away with a friendly message before `extractFrames` even runs.
* Keep the consent checkbox and the India-processing privacy note directly above the single primary **Upload & Build Recipe** button.


* **Waiting (`/r/:id` — Processing): Kitchen-Themed Progress**
* Replace a generic spinner with a **4-step vertical stepper** that maps directly to your backend states (`UPLOADING` → `Listening` → `WRITING` → `LOOKING` / *"Watching the hands"*).
* Show a subtle elapsed-time counter and a rough estimate (e.g., *"Usually takes 1–2 minutes"*) so judges know it's not hung.
* If `status === "FAILED"`, show the exact plain-English `error` from the API alongside a single **Try Again** button that hits `POST /recipes/{id}/process`.


* **Recipe View (`/r/:id` — Ready): Proof-First Layout**
* **Sticky Mini-Player:** Pin the `<video>` player at the top of the mobile viewport (or left column on desktop) so tapping any ingredient timestamp or step immediately jumps and plays the proof without scrolling the user away from the recipe.
* **Trust Summary Bar:** Render `"8 said · 3 shown · 3 not said"` as a segmented horizontal bar using your exact status colors (`#4F6F52` green, `#3B6EA8` blue, `#6F6760` grey). Tapping a segment can filter or highlight those ingredients.
* **Ingredient Cards with Proof:** Show the cook's exact `her_words` in italicized quotes underneath the ingredient name. For `shown` items, display the `gesture.url` frame thumbnail inline with the one-sentence `gesture.note` so the user sees the spoonful immediately.
* **Non-Destructive Edits & Questions:** When the cook or family answers a question or corrects a step, render the original AI text with a subtle strikethrough and display the new value right next to it with a small `Added later · Cook` badge.
* **Subtle Edit-Access Banner:** If `localStorage` has `key:${id}`, show a quiet footer note explaining that this browser can edit or delete the recipe, with a **Delete Recipe** button that triggers a confirmation modal.


* **Cook Mode (`/r/:id/cook`): Messy-Hands Ergonomics**
* **One Step, Full Screen:** Large Fraunces step counter (`Step 3 of 8`), huge 20–24px body text, and an instant **EN / हिं** toggle pill in the top-right corner.
* **Done-Checks as Tappable Checkboxes:** Render `step.checks` (e.g., *"oil separates from the sides"*) as chunky 56px-tall cards you can tap with a knuckle to cross off.
* **Dual Audio Controls:** Give **Hear the Cook** (seeks and plays the original video audio from `step.start` to `step.end`) prominence over **Read Aloud** (Polly audio). Seeing and hearing the actual cook's voice is your strongest emotional hook.
* **Inline Kitchen Timer:** When `step.timer_seconds` exists, render a one-tap **Start X min timer** button that turns into a live countdown bar at the top of the screen so it persists if they peek at the next step.
* **Bottom Thumb Bar:** Fixed `Back` and `Next` buttons (minimum 56px height) anchored to the bottom of the screen.





---

## Quick Polish Wins for the Demo

* **Proof Pulse Animation:** When a user taps a step to jump the video, briefly highlight the video border in `#E4652E` and show a floating pill like `Jumping to 01:42` so the connection between text and video is unmistakable on a demo recording.
* **Flagged Step Callout:** For any step where `needs_review` is `true`, show a soft amber callout (*"Double-check this step against the video"*) with a 1-tap **Watch clip** button—this visibly proves your `checks.py` guardrails to judges.


* **Skeleton Loaders in Cream:** Use warm beige (`#EFE6D5`) pulsing blocks instead of cold grey skeletons while fetching `GET /recipes/{id}`.

Would you like to start by sketching the component hierarchy and Tailwind theme config, or jump straight into building one of the screens (like the `/r/:id` recipe view with proof-jumping)?
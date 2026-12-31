# PeakPal

PeakPal is a strength training log for your browser. Load the bar in kilograms or pounds, enter your rep count, and press **Log lift**. A 3D wolf wearing a red headband performs your set, including the pauses you take during playback.

## Screenshots

**Lift** — Choose an exercise, load the bar and set your reps.

![PeakPal’s Lift screen with a 140 kg deadlift, the plate rack and rep controls](peakpal-lift.jpg)

**Barbell breakdown** — Tap the barbell to see which plates go on each side.

![A 20 kg bar with 25 kg, 20 kg and 15 kg plates on each side for a total of 140 kg](peakpal-barbell-breakdown.jpg)

## Personal records

The first set for each exercise establishes a baseline. Beating that exercise’s heaviest weight adds one level, builds muscle, and triggers a head lift and a short roar at the end of the set. Repeating the same weight with more reps leaves the weight record unchanged. Changing units also preserves records.

![The PeakPal wolf at the start of a deadlift](dist/assets/wolf.webp)

- Switch between ten built-in lifts or create a custom lift and choose from eleven movements.
- Pause, resume or skip the animation. The set is saved once when you log it.
- Inspect past sets and progress. Corrections and deletions recalculate the wolf’s level.
- Preview the sound under **Settings → Test roar**. Turn off **Roar on new PRs** to train quietly.
- Manage snow and celebrations independently of sound. The wolf still performs your reps when celebrations are off.

## Data and backups

Records and preferences live in local storage for the current browser and site. PeakPal has no account server. Anyone with access to the same browser profile can view the log. Export a JSON backup in **Settings** before changing domains or devices, or clearing browser storage. **Restore backup** replaces the current log after confirmation. Keep exported files private.

## Run locally

The complete website is in `dist/`. Use a local HTTP server so the browser can load modules and the audio file.

```sh
python3 -m http.server 8000 --directory dist
```

Open [localhost](http://localhost:8000/). The site uses native JavaScript modules, WebGL with a 2D canvas fallback, and a bundled audio effect.

## Development

Use Node.js 22 or newer. There are no third-party runtime packages.

```sh
npm test
npm run test:poses
```

The first command checks the plate calculator, record rules, backup compatibility, rep timing and logging flow. Browser and audio controls are simulated in the integration test. The second command renders every pose and checks growth and frame bounds.

After changing the wolf geometry, run `npm run poses` with FFmpeg installed. Commit the regenerated WebP files alongside the code.

## Static hosting

For a Render static site, select the branch containing this project, set the build command to `node tests.mjs && test -s dist/assets/roar.mp3` and use `dist` as the publish directory. No environment variables are required.

Manrope is distributed under the [SIL Open Font License](dist/assets/license.txt).

# Third-Party Assets

## Runtime packages

| Asset | Use | Source | Licence |
| --- | --- | --- | --- |
| react-muscle-highlighter 1.2.0 | Male front/back body muscle model and clickable anatomical SVG paths | https://github.com/soroojshehryar/react-muscle-highlighter | MIT |

## Exercise media

Exercise cards use real exercise photographs from `free-exercise-db`, downloaded from `https://github.com/yuhonas/free-exercise-db` and stored under `public/assets/exercises/real-male/`. Source licence: Unlicense (`https://github.com/yuhonas/free-exercise-db/blob/main/LICENSE`). Each exercise keeps the source `0.jpg` frame as Start and `1.jpg` as Finish; local app copies are converted to WebP for faster loading while the downloaded JPEGs are retained beside them.

| Exercise name | Source directory | Local Start | Local Finish | Source frames | Licence | Modifications made |
| --- | --- | --- | --- | --- | --- | --- |
| Leg Press | `Leg_Press` | `leg-press-start.webp` | `leg-press-finish.webp` | `0.jpg`, `1.jpg` | Unlicense | Converted local app copies to WebP; displayed side by side as Start and Finish. |
| Leg Extension | `Leg_Extensions` | `leg-extension-start.webp` | `leg-extension-finish.webp` | `0.jpg`, `1.jpg` | Unlicense | Converted local app copies to WebP; displayed side by side as Start and Finish. |
| Leg Curl | `Seated_Leg_Curl` | `leg-curl-start.webp` | `leg-curl-finish.webp` | `0.jpg`, `1.jpg` | Unlicense | Converted local app copies to WebP; displayed side by side as Start and Finish. |
| Calf Raise | `Standing_Calf_Raises` | `calf-raise-start.webp` | `calf-raise-finish.webp` | `0.jpg`, `1.jpg` | Unlicense | Converted local app copies to WebP; displayed side by side as Start and Finish. |
| Chest Press | `Machine_Bench_Press` | `chest-press-start.webp` | `chest-press-finish.webp` | `0.jpg`, `1.jpg` | Unlicense | Converted local app copies to WebP; displayed side by side as Start and Finish. |
| Pec Deck | `Butterfly` | `pec-deck-start.webp` | `pec-deck-finish.webp` | `0.jpg`, `1.jpg` | Unlicense | Converted local app copies to WebP; displayed side by side as Start and Finish. |
| Lat Pulldown | `Wide-Grip_Lat_Pulldown` | `lat-pulldown-start.webp` | `lat-pulldown-finish.webp` | `0.jpg`, `1.jpg` | Unlicense | Converted local app copies to WebP; displayed side by side as Start and Finish. |
| Seated Cable Row | `Seated_Cable_Rows` | `seated-cable-row-start.webp` | `seated-cable-row-finish.webp` | `0.jpg`, `1.jpg` | Unlicense | Converted local app copies to WebP; displayed side by side as Start and Finish. |
| Shoulder Press | `Machine_Shoulder_Military_Press` | `shoulder-press-start.webp` | `shoulder-press-finish.webp` | `0.jpg`, `1.jpg` | Unlicense | Converted local app copies to WebP; displayed side by side as Start and Finish. |
| Biceps Curl | `Barbell_Curl` | `biceps-curl-start.webp` | `biceps-curl-finish.webp` | `0.jpg`, `1.jpg` | Unlicense | Converted local app copies to WebP; displayed side by side as Start and Finish. |
| Triceps Pushdown | `Triceps_Pushdown` | `triceps-pushdown-start.webp` | `triceps-pushdown-finish.webp` | `0.jpg`, `1.jpg` | Unlicense | Converted local app copies to WebP; displayed side by side as Start and Finish. |
| Cable Crunch | `Cable_Crunch` | `cable-crunch-start.webp` | `cable-crunch-finish.webp` | `0.jpg`, `1.jpg` | Unlicense | Converted local app copies to WebP; displayed side by side as Start and Finish. |

## Replaced assets

The previous rejected exercise SVG illustrations in `public/assets/exercises/male/` are no longer referenced by the application.

The previous hand-authored custom body map is no longer used. Gym Companion now renders the package-backed male body model directly and applies app-specific workout state through semantic theme tokens.

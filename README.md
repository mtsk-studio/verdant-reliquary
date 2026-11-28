# The Verdant Reliquary

**A rainforest sanctuary, built in code.**

A procedural 3D world and cinematic rendering system by MTSK Studio, exploring the ruins of a fictional river civilization reclaimed by tropical vegetation. From a flooded ceremonial court to an underground reliquary, the environment is assembled in the browser from seeded geometry, materials and animation.

[![Three.js](https://img.shields.io/badge/Three.js-r186-111111)](https://threejs.org/) [![Node.js](https://img.shields.io/badge/Node.js-22.12%2B-339933)](https://nodejs.org/) [![WebGL](https://img.shields.io/badge/WebGL-2-990000)](https://www.khronos.org/webgl/) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[Explore the architecture](docs/ARCHITECTURE.md) · [Rendering and development guide](docs/DEVELOPMENT.md) · [Credits](CREDITS)

---

## The world

The environment is generated at runtime rather than assembled from imported models. Ten coordinated world layers construct a fictional rainforest valley, its architecture, natural systems and subterranean chamber. A seeded random number generator makes the layout reproducible.

| System | Implementation |
| --- | --- |
| Terrain | Valley height field, rock strata, talus and fractured paving |
| Hydrology | Waterfalls, pools, planar reflections, spray and foam |
| Sanctuary | Stepped foundations, an octagonal observatory, vaults and ornamental masonry |
| Ruins | Ceremonial gateway, colonnades, flooded causeway and waterfall terrace |
| Reliquary | Underground octagonal chamber, lamps, inlays and animated relic rings |
| Vegetation | Procedural trees, canopy clusters, palms, ferns, orchids and vines |
| Roots | Buttresses and roots growing across stone and terrain |
| Artifacts | Sculpted guardians, inscriptions, tablets and ceremonial objects |
| Wildlife | Time-driven butterflies and fish |
| Atmosphere | Local mist, atmospheric haze, light shafts and airborne particles |

The default final-quality world has approximately 4.42 million scene triangles, including instanced geometry, as recorded in the original project diagnostics. The source includes the interactive preview, all ten camera sequences and offline frame capture and encoding tools. Finished images, videos, frame sequences and browser caches are intentionally excluded.

## Quick start

**Requirements:** Node.js 22.12 or newer, npm and a WebGL 2 browser with renderable half-float color targets. Offline capture additionally requires Chromium, Chrome or Edge; video encoding requires FFmpeg with libx264 and FFprobe. A hardware-accelerated GPU is recommended.

```sh
git clone https://github.com/mtsk-studio/verdant-reliquary.git
cd verdant-reliquary
npm ci
npm run dev
```

Open the local address shown by Vite. Choose a shot and scrub or play it, or select **Orbit** to explore the generated world. Drag to orbit, scroll to zoom, and right-drag to pan. View settings expose quality presets, resolution, world-layer isolation, camera coordinates, lens controls and rendering statistics.

| Example URL parameter | Effect |
| --- | --- |
| `?shot=6&t=3.5` | Preview the Inner Reliquary at 3.5 seconds (URL shots are zero-based) |
| `?q=draft` | Reduce scene detail for lower-cost exploration |
| `?q=final` | Select the highest scene quality |
| `?seed=another-valley&modules=terrain,vegetation` | Generate and inspect a subset of the world |

## Capture a still

The CLI tools launch their own loopback Vite server and headless Chromium. A separate development server is not required.

```sh
npm run snap -- --shot 6 --time 6.8 --width 1920 --height 1080 --spp 8 --out out/monument.png
npm run sheet -- --times 0,3.5,6.8 --columns 3 --out out/contact-sheet.png
```

The still command reproduces the framing used for the original Monument hero image. CLI shot indices are one-based (1–10).

## Render the film

The cinematic timeline contains ten seven-second shots: 70 seconds, 4,200 frames at 60 fps. The production target is 1920 × 1080 with eight temporal samples per frame.

```sh
# Short, low-cost preview of one complete shot
npm run render -- --shot 6 --width 960 --height 540 --spp 2 --quality preview --dir out/monument-frames --movie out/monument.mp4

# Full production render and H.264 encode
npm run render -- --width 1920 --height 1080 --spp 8 --quality final --dir out/film-frames --movie out/verdant-reliquary.mp4
```

Each frame is captured as a numbered PNG. A manifest records capture settings, renderer identity and frame hashes, permitting verified resumption with `--resume`. Frame ranges use zero-based, end-exclusive indices (`--start 0 --end 4200`). Separate ranges can be encoded and joined using the supplied tools.

Allow adequate disk space for the full PNG sequence. Rendering time depends on GPU, scene complexity, resolution and sampling. For browser or encoder discovery problems, set `CHROME`, `FFMPEG` or `FFPROBE` to the relevant executable. Software rendering is opt-in via `--allow-software`.

## Cinematic sequence

| # | Timeline | Shot | Camera progression |
| --- | --- | --- | --- |
| 01 | 0:00–0:07 | Forgotten Inscription | Carved sign to sanctuary gates |
| 02 | 0:07–0:14 | Roots of Ancients | Buttress root to giant tree and ruins |
| 03 | 0:14–0:21 | Cascading Court | Water and spray to limestone terrace |
| 04 | 0:21–0:28 | Silent Guardians | Sculpted face to processional avenue |
| 05 | 0:28–0:35 | Emerald Passage | Vine leaf to eastern colonnade |
| 06 | 0:35–0:42 | Monument | Ornamental capital to sanctuary exterior |
| 07 | 0:42–0:49 | Inner Reliquary | Patinated relic to underground chamber |
| 08 | 0:49–0:56 | Drowned Archive | Submerged tablet to flooded courtyard |
| 09 | 0:56–1:03 | Beneath Canopy | Orchid to forest-framed facade |
| 10 | 1:03–1:10 | Lost World | Canopy leaves to valley panorama |

## Rendering architecture

The renderer shares a single scene and camera pipeline between live exploration and offline capture.

- **World assembly:** independent seeded modules share spatial anchors, with finalization linking roots, ruins and vegetation. Merging and instancing reduce repeated geometry submissions.
- **Procedural PBR:** shader extensions add stone weathering, damp roughness, leaf veins and water ripple normals.
- **Temporal sampling:** deterministic Halton offsets, Gaussian weighting, shutter stratification and sun-disc sampling accumulate frames in linear HDR.
- **Lighting and optics:** directional shadows, planar water reflections, depth-aware screen-space occlusion, depth of field, bloom and filmic color grading.
- **Camera system:** ten eased camera paths with interpolated lens settings, focus and exposure; separate lighting realms for exterior and underground views.
- **Capture pipeline:** Puppeteer drives the browser, PNG frames are written with SHA-256 manifests, and FFmpeg encodes H.264 or assembles segments.

See the [architecture guide](docs/ARCHITECTURE.md) for the world contract and render stages.

## Source layout

```text
verdant-reliquary/
├── index.html            Interactive preview entry point
├── src/
│   ├── main.js           World initialization, UI and frame loop
│   ├── layout.js         Shared landscape and spatial anchors
│   ├── shots.js          Timeline and camera evaluation
│   ├── shotkeys/         Authored camera keyframes
│   ├── core/             Renderer, shaders, atmosphere and sampling
│   └── world/            Ten procedural world modules
├── tools/                Capture, encoding, diagnostics and verification
│   └── lib/              Shared CLI, browser and frame utilities
├── tests/                Automated source and integration tests
├── docs/                 Architecture and development documentation
├── package.json
├── package-lock.json
├── CREDITS
└── LICENSE
```

## Validation and diagnostics

```sh
npm test
npm run build
npm run camcheck
npm run verify
npm run stats -- --gpu
npm run flickercheck -- --input out/monument.mp4 --first-frame 2100
```

The original validation recorded a 1920 × 1080 eight-sample still, a 30-view contact sheet covering all ten shots, and a complete 420-frame Monument sequence at 960 × 540 and 60 fps. Browser checks covered repeatable frame hashes, camera controls, quality switching and responsive layout. The full 70-second production encode was not verified in that report. The render tools support the complete timeline, but this repository makes no claim of a finished full-resolution film.

## Credits and license

The sanctuary design, procedural environment and shot choreography were created for The Verdant Reliquary. Technical inspiration and portions of the rendering approach are attributed to [Golden Temple by Leon Lin](https://github.com/Leonxlnx/golden-temple). See [CREDITS](CREDITS) for the specific references and third-party notices.

Source code is available under the [MIT License](LICENSE). You may use, modify and redistribute your own copies in accordance with that license.

This repository is a **read-only source publication**. It does not accept pull requests, issues or direct contributions; the canonical source remains under the maintainer's control. Local copies and independent forks remain available under the license.

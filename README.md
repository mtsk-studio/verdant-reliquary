# The Verdant Reliquary

**A procedural rainforest sanctuary and cinematic rendering system by MTSK Studio.**

A fictional Mesoamerican-inspired civilization, half preserved and half reclaimed, in a kilometer-scale rainforest valley. All architecture, carved masonry, astronomical tower, tropical vegetation, cascading water and atmospheric effects are generated from code.

[![Three.js](https://img.shields.io/badge/Three.js-r186-111111)](https://threejs.org/) [![WebGL](https://img.shields.io/badge/WebGL-2-990000)](https://www.khronos.org/webgl/) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[Finished cinematic](#finished-cinematic) | [64K render](#native-64k-render) | [Make your own world](#want-to-make-your-own) | [Render gallery](#render-gallery) | [Quick start](#quick-start)

## Finished cinematic

[**View / download The Verdant Reliquary (MP4)**](https://github.com/mtsk-studio/verdant-reliquary/releases/download/v13-64k/Verdant.Reliquary.mp4) | [Final media release](https://github.com/mtsk-studio/verdant-reliquary/releases/tag/v13-64k)

The finished 70-second cinematic is available as the original MP4: 1920 x 1080, 24 fps, 1,680 frames, H.264 video with AAC audio (129 MB). The link opens the release asset for download or playback in a compatible player. No re-encoding has been performed.

## Native 64K render

[**Download the original 64K lossless PNG (1.79 GiB)**](https://github.com/mtsk-studio/verdant-reliquary/releases/download/v13-64k/VR-64K.png) | [Release notes and verification](https://github.com/mtsk-studio/verdant-reliquary/releases/tag/v13-64k)

[<img src="docs/gallery/06-aerial-overview.jpg" width="100%" alt="V13 aerial sanctuary composition, 4K preview">](https://github.com/mtsk-studio/verdant-reliquary/releases/download/v13-64k/VR-64K.png)

The downloadable original is 61,440 x 34,560 pixels (2.12 billion pixels), rendered with 256 tiles and losslessly compressed. The image above is a separate 4K composition preview, not the full-resolution asset. The 64K PNG is stored in Releases rather than the Git source tree.

SHA-256: afcd300f80f18204f34ddf2ebfc479bd1423820c8ee2d92a09f51f499ea28305


## Want to make your own?

Build an original procedural 3D world instead of recreating the Verdant Reliquary. The engineering behind this project is transferable to different environments, architectural styles and artistic directions.

[**Read the techniques handbook**](Verdant_Techniques/techniques.md) | [**Copy the AI world-building master prompt**](Verdant_Techniques/prompt.md)

The handbook explains geometry, procedural PBR materials, GLSL shaders, environment systems, lighting, camera design, native rendering, optimization and practical production lessons. The master prompt turns those techniques into an actionable workflow for you and your AI coding agent.

Give your AI the handbook and the complete prompt (or links to both files). It starts by asking 10-15 focused discovery questions about your own concept, visual style, environment, architecture, cameras, target platform and deliverables. Once you answer, it can tailor the design and implementation to your world using Three.js, GLSL, WebGL 2 and JavaScript. No particular temple, biome, shot count or story is required.

For hands-on learning, follow the handbook's exercises and explore the [frame-audit evidence](Verdant_Techniques/Frame_Audit/) (frames 0-1319, not the full film). Reuse the engineering and learn from the actual production limitations, rather than copying Verdant's artistic identity.

## Render gallery

Ten native 4K (3840 × 2160) views rendered directly from the verified V13 production source on an NVIDIA Tesla T4, with 32 samples per frame. Click any image to inspect its full-resolution JPEG.

<a href="docs/gallery/01-forgotten-sanctuary.jpg"><img src="docs/gallery/01-forgotten-sanctuary.jpg" width="100%" alt="The Forgotten Sanctuary"></a>

**The Forgotten Sanctuary**

| Roots of the Ancients | The Cascading Court |
| --- | --- |
| <a href="docs/gallery/02-roots-of-the-ancients.jpg"><img src="docs/gallery/02-roots-of-the-ancients.jpg" width="100%" alt="Roots of the Ancients"></a> | <a href="docs/gallery/03-cascading-court.jpg"><img src="docs/gallery/03-cascading-court.jpg" width="100%" alt="The Cascading Court"></a> |

| The Silent Guardians | The Emerald Passage |
| --- | --- |
| <a href="docs/gallery/04-silent-guardians.jpg"><img src="docs/gallery/04-silent-guardians.jpg" width="100%" alt="The Silent Guardians"></a> | <a href="docs/gallery/05-emerald-passage.jpg"><img src="docs/gallery/05-emerald-passage.jpg" width="100%" alt="The Emerald Passage"></a> |

| Aerial Overview | The Inner Reliquary |
| --- | --- |
| <a href="docs/gallery/06-aerial-overview.jpg"><img src="docs/gallery/06-aerial-overview.jpg" width="100%" alt="Aerial Overview"></a> | <a href="docs/gallery/07-inner-reliquary.jpg"><img src="docs/gallery/07-inner-reliquary.jpg" width="100%" alt="The Inner Reliquary"></a> |

| The Drowned Archive | Beneath the Canopy |
| --- | --- |
| <a href="docs/gallery/08-drowned-archive.jpg"><img src="docs/gallery/08-drowned-archive.jpg" width="100%" alt="The Drowned Archive"></a> | <a href="docs/gallery/09-beneath-the-canopy.jpg"><img src="docs/gallery/09-beneath-the-canopy.jpg" width="100%" alt="Beneath the Canopy"></a> |

<a href="docs/gallery/10-lost-world.jpg"><img src="docs/gallery/10-lost-world.jpg" width="100%" alt="The Lost World"></a>

**The Lost World**

[Render provenance and image checksums](docs/gallery/manifest.json).

## Quick start

Requires Node.js 22.12+, WebGL 2, and Chromium/Chrome/Edge/Brave. Video rendering additionally requires FFmpeg and FFprobe. A hardware GPU is recommended.

```sh
git clone https://github.com/mtsk-studio/verdant-reliquary.git
cd verdant-reliquary
npm ci
npm test
npm run build
npm run dev
```

Open http://localhost:5173/. The preview supports shot selection, playback, scrubbing, orbit, quality controls, and module isolation.

## Rendering

Keep the Vite server running in another terminal. Capture queries use zero-based shot indices.

```sh
node tools/snap.mjs "shot=0&t=5&w=3840&h=2160&spp=8&q=final&v8=1&probeSize=256" out/sanctuary-4k.png
node tools/render.mjs --w 1920 --h 1080 --fps 24 --spp 8 --from 0 --to 1680 --out out/verdant-v13.mp4 --crf 14 --preset medium --extra "v8=1&q=final&probeSize=256&cool=0&restEvery=0" --timeout 900
```

The original production used GPU-backed Chromium, checkpointed 120-frame ranges and verified encoded frame counts. Use the assembler to join compatible segments. Linux NVIDIA Colab requires hardware WebGL preflight; CHROME and ANGLE override browser discovery and backend.

## Cinematic sequence

| Shot | Time | Subject |
| --- | --- | --- |
| 01 | 0–7 s | The Forgotten Sanctuary |
| 02 | 7–14 s | Roots of the Ancients |
| 03 | 14–21 s | The Cascading Court |
| 04 | 21–28 s | The Silent Guardians |
| 05 | 28–35 s | The Emerald Passage |
| 06 | 35–42 s | The Monument |
| 07 | 42–49 s | The Inner Reliquary |
| 08 | 49–56 s | The Drowned Archive |
| 09 | 56–63 s | Beneath the Canopy |
| 10 | 63–70 s | The Lost World |

## Architecture

Ten world systems are assembled from specialized procedural modules, including terrain, hydrology, masonry, sanctuary, ruins, reliquary, vegetation, roots, artifacts, wildlife and atmosphere. Deterministic seeds, shared spatial anchors, PBR shader extensions, local environment probes, temporal sampling and cinematic optics unite the interactive and offline render pipelines.

- [Architecture](docs/ARCHITECTURE.md)
- [Development](docs/DEVELOPMENT.md)
- [Production provenance](docs/PROVENANCE.json)
- [Credits](CREDITS.md)

## License

MIT-licensed source, with technical attribution to Golden Temple by Leon Lin. You may use and modify your own copies under the license. This is a read-only source publication and does not accept contributions.

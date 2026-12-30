<a href="https://github.com/mtsk-studio">
  <img src="https://raw.githubusercontent.com/mtsk-studio/mtsk-studio/main/assets/verdant-reliquary-cover-v3.png" width="100%" alt="03 / MTSK Studio — The Verdant Reliquary · Rainforest sanctuary">
</a>

# The Verdant Reliquary

A 70-second journey through a fictional rainforest sanctuary, built in Three.js by [MTSK Studio](https://github.com/mtsk-studio).

[**Download the film** · MP4, 129 MB](https://github.com/mtsk-studio/verdant-reliquary/releases/download/v13-64k/Verdant.Reliquary.mp4) · [**64K still**](#native-64k-render) · [**Gallery**](#render-gallery) · [**Run locally**](#quick-start)

[![The Forgotten Sanctuary, the opening view of the valley](docs/gallery/01-forgotten-sanctuary.jpg)](docs/gallery/01-forgotten-sanctuary.jpg)

Across ten shots, the camera moves through a kilometre-wide valley, past carved stone and cascading pools, into the inner chamber and above the canopy. The sanctuary draws on Mesoamerican architecture in an imagined setting.

The terrain, buildings, vegetation and water are generated procedurally. The same scene powers the interactive preview and the offline renderer. **The project is complete.** This repository preserves the film, source and production notes. No further releases or contributions are planned.

## Finished cinematic

| [V13 release](https://github.com/mtsk-studio/verdant-reliquary/releases/tag/v13-64k) | Format | Download |
| --- | --- | --- |
| Film · 10 shots × 7 seconds | 1920 × 1080 · 24 fps · H.264 + AAC | [MP4 · 129 MB](https://github.com/mtsk-studio/verdant-reliquary/releases/download/v13-64k/Verdant.Reliquary.mp4) |
| Aerial still | 61,440 × 34,560 · lossless RGB · sRGB | [PNG · 1.79 GiB](https://github.com/mtsk-studio/verdant-reliquary/releases/download/v13-64k/VR-64K.png) |

### Native 64K render

The full aerial view contains 2,123,366,400 pixels. Two NVIDIA Tesla T4 GPUs rendered 256 padded tiles at eight samples per tile. [Open the 4K aerial preview](docs/gallery/06-aerial-overview.jpg) for a smaller view of the composition. For the original PNG, use a viewer that can load large images in tiles.

<details>
<summary>Release file checksums (SHA-256)</summary>

```text
cfef75ebce2c82a192a89e4027acb8bf456ed463265fa6d5c8d5fe591820751b  Verdant.Reliquary.mp4
afcd300f80f18204f34ddf2ebfc479bd1423820c8ee2d92a09f51f499ea28305  VR-64K.png
```

</details>

## Render gallery

The opening image and the nine views below were rendered at 3840 × 2160 with 32 samples per frame. Select an image to open the full-size JPEG. The [gallery manifest](docs/gallery/manifest.json) records each camera time, sample count and image checksum.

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

## Quick start

The film and gallery need no setup. To explore the scene locally, use Node.js 22.12 or newer and a browser with hardware-accelerated WebGL 2. The full forest can take time to generate.

```sh
git clone https://github.com/mtsk-studio/verdant-reliquary.git
cd verdant-reliquary
npm ci
npm run dev
```

Open [the interactive viewer](http://localhost:5173/) for free orbit or [start the ten-shot sequence](http://localhost:5173/?mode=dev&play). For a lighter first look, [load just the terrain and sanctuary](http://localhost:5173/?mode=dev&modules=terrain,sanctuary&shot=0&t=3&w=640&h=360&q=preview&smap=512&probeSize=128).

| Control | Action |
| --- | --- |
| Drag or scroll in free orbit | Rotate or zoom the camera |
| **1** through **9**, then **0** | Play shots 1 through 10 |
| **Space** | Start playback, pause or resume |
| **F** | Return to free orbit |
| **C** | Copy the current camera coordinates |
| **Shot time** | Pause and scrub within the selected shot |

Use shortcuts with focus outside the controls. Choose a resolution, quality or set of world modules and select **Rebuild with settings** to apply them.

## Rendering

With the local server running, open another terminal in the project folder. The capture tools use an installed Chromium-based browser. This example renders a small preview of the opening shot.

```sh
node tools/snap.mjs "shot=0&t=3&w=480&h=270&spp=1&q=preview&modules=terrain,sanctuary&smap=512&probeSize=128" out/sanctuary.png
```

[Rendering guide](docs/DEVELOPMENT.md) · [Scene architecture](docs/ARCHITECTURE.md) · [Original V13 source](https://github.com/mtsk-studio/verdant-reliquary/tree/v13-64k) · [Production checksums](docs/PROVENANCE.json)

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

## Want to make your own?

Start with the [techniques handbook](Verdant_Techniques/techniques.md) for procedural geometry, materials, lighting and camera design. The [world-building prompt](Verdant_Techniques/prompt.md) turns those techniques into questions about your own setting, visual style and hardware.

The [frame audit](Verdant_Techniques/Frame_Audit/) covers frames 0–1,319 of the 1,680-frame film. It includes contact sheets, measurements and flagged frames for inspection.

## Credits and license

The rendering framework adapts work from Leon Lin’s [Golden Temple](https://github.com/Leonxlnx/golden-temple). See [credits and attribution](CREDITS.md) and the [MIT license](LICENSE).

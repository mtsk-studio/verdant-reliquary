# Development

## Scene changes

- Adjust shared positions and ground rules in `src/layout.js`.
- Add module-local deterministic variation with the provided `rng`. Animation should be a function of time and seed so captures can begin at any frame.
- Keep a module's public anchors in world coordinates. Consumers resolve optional anchors in `finalize(ctx)`.
- Archive or chamber camera changes belong in `src/shotkeys/index.js`. Each key declares position, subject, focal length in mm, f-number, and optionally focus distance in meters.
- After shot changes, run `npm run camcheck` and review the opening, midpoint, and reveal of the affected views.

The folder remains a standalone npm project. Standard dependencies are pinned in the lockfile. Selecting a draft or preview tier is useful on low-memory hardware, and manual resolution limits fragment and target cost independently from foliage detail.

## Commands and ranges

```sh
npm run snap -- --frame 2510 --out out/frame-2510.png
npm run sheet -- --times 0,3.5,6.8 --columns 3 --out out/verdant-contact-sheet.png
npm run render -- --start 2100 --end 2160 --dir out/segment-2100 --movie out/segment-2100.mp4
npm run render -- --start 2100 --end 2160 --dir out/segment-2100 --resume --movie out/segment-2100.mp4
npm run encode -- --dir out/segment-2100 --start 2100 --end 2160 --out out/segment-2100.mp4
npm run splice -- --out out/joined.mp4 out/segment-2100.mp4 out/next-segment.mp4
npm run flickercheck -- --input out/segment-2100.mp4 --first-frame 2100 --strict
npm run stats -- --quality final --gpu --shot 6 --width 960 --height 540 --spp 2
npm run verify
```

- `snap` renders a nominal time within a shot or an absolute frame.
- `sheet` renders each shot at the requested local times. Its JSON index follows cell order, left to right and top to bottom.
- `render` defaults to all 4,200 frames. It writes numbered PNGs with a capture manifest and optionally encodes an H.264 clip. Use a separate directory for each segment or setting change. Resume compares requested settings, selected renderer, and each recorded PNG hash. Maintain the same source revision for all parts of a render.
- `encode` reads a contiguous PNG range at 60 fps. Use even dimensions for YUV 4:2:0.
- `splice` checks the H.264 stream profiles, then joins segments without re-encoding in the order supplied.
- `flickercheck` checks second temporal differences in a grid of regional luminance and edge energy. It skips film cuts when given the correct first frame. This is a warning heuristic and normal motion can create spikes.
- `stats` reports geometry and, with `--gpu`, repeated readback timings. The measured times include PNG encoding and transport.
- `verify` tests pixel repeatability after switching lighting realms and exercises the browser controls, narrow viewport layout, module selection, and quality reload.

The headless commands support `--width`, `--height`, `--spp`, `--shutter`, `--quality`, `--seed`, `--modules`, `--angle`, and `--allow-software`. A shutter of `0.5` is 180 degrees. Use `--modules terrain,vegetation` for a layer capture. `snap`, `sheet`, and `render` fail if a WebGL device, build, shader, canvas readback, or required encoder is unavailable.

On Windows, output can be kept on the project drive while reading installed browser and FFmpeg executables elsewhere. The tools look on PATH, in standard install directories, and in local Chromium/WinGet caches. When needed, set explicit paths in PowerShell.

```powershell
$env:CHROME = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$env:FFMPEG = 'C:\path\to\ffmpeg.exe'
$env:FFPROBE = 'C:\path\to\ffprobe.exe'
```

Full-film work should start with a short benchmark using the intended dimensions, quality and sample count. The footage retains individual PNGs for deterministic resume and quality review, so reserve disk space accordingly.

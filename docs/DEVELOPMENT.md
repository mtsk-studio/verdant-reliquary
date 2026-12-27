# Running and rendering The Verdant Reliquary

The released film runs for 70 seconds at 24 fps. Its ten shots each last seven seconds, or 168 frames. The [V13 tag](https://github.com/mtsk-studio/verdant-reliquary/tree/v13-64k) preserves the exact files listed in [the production manifest](PROVENANCE.json). The default branch includes later improvements to the preview, capture tool and documentation.

## Local preview

Use Node.js 22.12 or newer and a WebGL 2 browser with hardware acceleration. From the repository root, run the following commands.

```sh
npm ci
npm test
npm run build
npm run camcheck
npm run dev
```

Open [free orbit](http://localhost:5173/), [play the film cameras](http://localhost:5173/?mode=dev&play) or [pause on shot 6 at 3.5 seconds](http://localhost:5173/?mode=dev&shot=5&t=3.5). The interface numbers shots from 1 to 10. The query string uses indices 0 to 9 and a time in seconds within a shot. Include `mode=dev` to keep the controls visible when specifying a shot.

The full scene is demanding. Try [terrain and sanctuary only](http://localhost:5173/?mode=dev&modules=terrain,sanctuary&shot=0&t=3&w=640&h=360&q=preview&smap=512&probeSize=128) first. In **World module isolation**, keep terrain enabled for objects that use it for placement. Choose **Rebuild with settings** after changing modules, quality or resolution.

## Capture a still

Leave Vite running. In a second terminal, run these commands from the same directory. The tools detect an installed Chromium browser. If detection fails, set `CHROME` to the executable path. Set `VITE_PORT` if the server uses a different port from 5173.

Start with a small preview, then try the full scene at 4K if your GPU has enough memory.

```sh
node tools/snap.mjs "shot=0&t=3&w=480&h=270&spp=1&q=preview&modules=terrain,sanctuary&smap=512&probeSize=128" out/sanctuary.png
node tools/snap.mjs "shot=0&t=5&w=3840&h=2160&spp=8&q=final&v8=1&probeSize=256" out/sanctuary-4k.png
```

## Render video

Install FFmpeg and FFprobe on your PATH. This example renders the first second of silent video. Check the result before committing to a full render. The finished release includes audio separately from this frame rendering step.

```sh
node tools/render.mjs --w 1920 --h 1080 --fps 24 --spp 8 --from 0 --to 24 --out out/first-second.mp4 --crf 14 --preset medium --extra "v8=1&q=final&probeSize=256&cool=0&restEvery=0" --timeout 900
```

Frame ranges include the start and exclude the end. For the complete film, change `--to 24` to `--to 1680` and choose `--out out/verdant-v13.mp4`. To render in parts, use consecutive ranges with identical encoding settings. For example, render frames 0–839 and 840–1,679 using `--from 0 --to 840` and `--from 840 --to 1680`. Join the outputs in order.

```sh
node tools/assemble.mjs out/verdant-v13.mp4 out/part-1.mp4 out/part-2.mp4
```

Run the verifier on the complete 70-second video. Pass the frame rate explicitly and inspect the cuts and any flagged frames visually.

```sh
node tools/verify-film.mjs out/verdant-v13.mp4 out/verification.json 24
```

[Back to the showcase](../README.md) · [Scene architecture](ARCHITECTURE.md)

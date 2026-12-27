# Architecture — implemented system

## Scene and coordinate system
The metre-scale site occupies x/z = -500..500. +Y is up and +Z faces the ceremonial approach. layout.js defines the sanctuary, gate, court, archive, pools and hero trees, and exposes the shared deterministic elevation field. The valley hills use layered seeded CPU noise; the terrain uses coarse and near-field meshes.

## Module lifecycle
main.js creates the WebGL renderer, sky, sun, fog and HDR Pipeline, then dynamically imports each requested world module. Every build(ctx) returns an object, optionally anchors, an absolute-time update callback, a finalize callback, or ambient volumes. The context includes Three.js, renderer, scene, camera, quality, layout, shared time/environment uniforms, material and geometry helpers, seeded RNG, and preceding module results. Failure to build a module fails initialization rather than silently showing a partial world. Environment capture and shader compilation follow construction; the scene statistics are computed from actual geometry.

## World module responsibilities
- terrain: valley height field, coarse/fine ground, rocks.
- hydrology: terraced stone weirs, waterfall curtains, foam, pool embankments, reflective water.
- sanctuary: stepped monumental structure, staircases, temple colonnades and original geometric friezes.
- ruins: entry gate, passage, shrine terraces, archive colonnades, mosaic paving.
- reliquary: base chamber, celestial mechanism, ring teeth, reliefs, local warm and cool lighting.
- vegetation: tapered branches, hierarchical rainforest trees, instanced leaf blades, distant irregular canopy masses, mid-distance leaf cluster crowns, understory and orchids.
- roots: tapered buttresses and architectural lianas.
- artifacts: carved guardians, tablets, pots, fragments.
- wildlife: deterministic animated butterflies.
- effects: deterministic dust and spray points.

masonry.js groups bevelled stone blocks by material into instanced meshes, and generates extruded angular solar reliefs. botany.js constructs indexed tapered sweeps and leaf blades. canopy.js builds compact crown meshes reused through instancing. No authored external meshes are used.

## Materials and light
core/materials.js retains the reference's reusable shader injection system, patched for animated depth materials. jungle-materials.js contains original procedural variants. GLSL noise, world-space material coordinates, derivative micro-bump, wetness, moss coloration, copper patina, rippled water and foliage motion are implemented. Leaf shadow depth shaders use the same displacement. The procedural atmosphere, height fog, sun fitting and PMREM sky/scene captures are adapted from the reference. Water includes an actual planar reflector for the west pool and environment-reflective PBR water in both pools. Current underwater optics, cascade fluid shape and local lighting are artistic approximations rather than fluid simulation.

## Rendering
core/post.js implements the adapted HDR half-float scene pipeline, MSAA, depth-aware SSAO, optional shadow-map-sampled volumetric shafts, optical depth-of-field, bloom, exposure, tone mapping, grading, sharpening, grain and dither. main.js accumulates deterministic Halton pixel jitter, shutter-stratified absolute-time evaluation and a fixed solar-disc sequence. Preview uses lower sampling budgets; final uses stronger settings. Each frame accumulates scene samples before the final display transform; the output target is read back as RGBA for offline rendering. Frame statistics aggregate renderer submissions across passes; they are not the same as the unique scene triangle count.

## Cinematic system
`src/shots.js` defines ten seven-second shots, each with its own shadow and post settings. `src/core/cinematic-track.js` uses shape-preserving cubic Hermite interpolation between timed keyframes. Shots 9 and 10 use unwrapped yaw, pitch and distance to handle wide changes of direction. Focal length, aperture and the focus-to-target distance ratio interpolate in log space. The camera is evaluated at shutter sample times and the clip-local evaluation is clamped at cuts. Camera trajectories are tested for finite optics and terrain clearance. Geometry-level collision and composition must additionally be reviewed from actual frames.

## Offline pipeline
tools/snap.mjs opens a real headless browser and captures PNGs via canvas. tools/sheet.mjs batches views and tiles actual PNGs through FFmpeg. tools/render.mjs opens an authenticated loopback HTTP receiver for ordered RGBA frames, serializes the GPU with a process lock, streams to FFmpeg, verifies the final stream using FFprobe, and publishes only a complete encoded file. Segments use half-open frame intervals. tools/assemble.mjs concatenates compatible segments. tools/splice.mjs replaces frame ranges. CPU camera checks and video luma/flicker scripts are supplied.

## Extending
Add a world module under src/world, use independent ctx.rng('module-name') seeds, declare its dependencies in this document and add its name in main.js. Use the shared layout instead of duplicating major site positions. Build, test module isolation, then inspect actual stills and integration. Add camera keyframes in shots.js and rerun `npm test` and `npm run camcheck` and contact-sheet review. Do not mark artistic polish verified without inspecting images.

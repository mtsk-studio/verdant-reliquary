# Architecture

The scene uses meters, a Y-up coordinate system, and a ceremonial axis extending from the approach at positive Z toward the sanctuary at negative Z. `src/layout.js` owns the height field and the landmarks shared by geometry, hydrology, vegetation, and the camera rails. A named seed and per-module RNG stream make later modules independent of which earlier modules were selected.

## World assembly

`src/core/world.js` builds the selected layers, attaches their objects, combines anchors, runs finalizers, and exposes the frame update and geometry counters. Every world module exports `async build(ctx)` and returns `object`, `anchors`, `update(t, underground)`, `finalize(ctx)`, and `ambientVolumes`. Modules may also contribute camera exclusion boxes or rendering resources. Finalization lets vines hang from the colonnade passed by the ruins module and lets roots extend onto broken masonry supplied by the sanctuary. Standalone layers still build using their own anchors.

| Layer | Geometry and behavior |
| --- | --- |
| Terrain | Seeded valley and basin height field, strata, boulder talus, and broken paving |
| Hydrology | Two pools, planar reflection, waterfall sheets, foam patches, and advected spray |
| Sanctuary | Stepped foundation, eight-sided observatory, ornamented capitals, angular vaults, stair and rubble systems |
| Ruins | Gate, passage, flood causeway, breached colonnade and waterfall terrace |
| Reliquary | Underground masonry octagon, floor inlays, lamps and rotating nested artifact rings |
| Vegetation | Tapered tree skeletons, sector-batched canopy leaves, palms, ferns, orchids and suspended creepers |
| Roots | Fluted, tapering buttresses routed to terrain and masonry anchors |
| Artifacts | Guardian geometry, inscriptions, tablet, floor tesserae and ceremonial lamps |
| Wildlife | Time-driven wings and paths for butterflies and swimming fish |
| Effects | Local mist, sun-aligned shafts, airborne particles and ambient haze volumes |

Opaque details with identical materials and shadow flags are merged. Repeated stones, inlays, leaf clusters and ground plants use instancing. Draft, preview and final adjust terrain tessellation, foliage density and leaf geometry, shadow resolution, reflection resolution and optical effect strengths. Sector-level canopy bounds permit frustum culling. Detailed foliage near the camera is mesh geometry and can still dominate final-tier triangle counts.

## Frame pipeline

1. Evaluate the requested shot at its centered shutter taps. The fixed sampling sequence uses Halton offsets, Gaussian reconstruction weights, a sun-disc sequence, and uniform shutter strata. A tap depends on its index and sample count.
2. Set the camera lens and projection, analytically advance modules to the tap's time, fit the directional shadow frustum, and update atmosphere and visibility.
3. If above water, render a clipped mirror view to the half-float reflection target with the water hidden. The planar approximation uses a shared water reflection level for the two nearby pool heights.
4. Render the main HDR scene to a linear half-float color target and depth texture. Derive screen-space occlusion at half resolution from reconstructed view positions, then depth-weight the upsample. Add the weighted sample to the linear half-float accumulation target.
5. Apply depth-of-field to the accumulated color using the final tap's depth and the nominal frame lens. Blur highlights at two scales, apply the color grade and filmic curve, and convert once to sRGB for the canvas. PNG readback uses that canvas.

The directional shadow kernel uses a fixed rotation, a texel-aligned region and a deterministic subframe sun disc. Procedural PBR shaders extend Three.js material chunks with world-space stone weathering, damp roughness, derivative bump detail, leaf veins and water ripple normals. Atmosphere uses depth fog and transparent localized meshes to keep the number of shader passes low.

## Timeline and tools

The timeline uses ten discrete shots with 420 frames each, evaluated separately across shutters. Catmull–Rom position and aim curves use eased progress. Focal length, focus distance, and aperture interpolate through each shot. Each shot sets its shadow region, exposure, and realm. Exact endpoints are returned directly from the keys. `tools/camcheck.mjs` samples the rails against the analytic terrain and contributed hard-surface boxes. Shot framing and softer occluders are reviewed in rendered stills.

The canvas renderer is shared by preview and offline runs. Puppeteer calls a small capture API, writes actual PNGs, and uses FFmpeg to encode or assemble video. Capture manifests record settings, WebGL device, SHA-256 of each frame, and elapsed capture time. The preview submits a single sample per requested draw. Offline tools can spend more samples at each nominal frame. [Development](DEVELOPMENT.md) lists command examples.

# PROCEDURAL CINEMATIC TECHNIQUES
## An AI implementation manual derived from Golden Temple and The Verdant Reliquary V13

**Version:** 1.1 | **Original audit:** 2026-11-27 | **Publication review:** 2026-11-28 | **Scope:** reusable engineering, art direction, production and verification.
**Audience:** AI coding agents, solo developers, procedural artists, technical directors.
**Status:** reusable technical handbook and historical case study. The audit covers only frames 0-1319 of the V13 film; it does not certify the complete film. Do not alter an approved production without its owner’s authorization.
**Reference:** Leon Lin, Golden Temple (MIT), https://github.com/Leonxlnx/golden-temple, pinned commit 97fd9ec35ee5c0f02769addb4e35cb5e22f951dd. Retain attribution and license when adapting source.
**Case study:** Verdant V13 production bundle 06a4d0b725e5a459a9a8033c03c30ca13e72c1800afc46e7f5f318a70290bb0a, source archive SHA-256 19aecbd6f2104cda1fe4198c4bd7d95995f969bb5eab8bb5c1dacf2fa4eccb85.

> Read this document before planning, coding, or rendering a similar project. Reuse the engineering, not the visual identity. A cinematic world is not an inventory of meshes. Optimize the image and the sequence of images. Do not claim success without real evidence.

## Start here: a hands-on learning route

This is a transferable engineering handbook, not a requirement to reproduce the sanctuary or its cultural motifs. A first project should be much smaller than Verdant. Work through the following exercises on a local clone or independent repository; every link points to the published implementation.

1. **Run the reference implementation.** From the repository root, run `npm ci`, `npm test`, `npm run build`, then `npm run dev`. Open the displayed local URL. Read the [README](../README.md), [architecture](../docs/ARCHITECTURE.md), and [credits](../CREDITS.md). Keep the reference intact and use a separate project for your own scene.
2. **Inspect one native still.** With Vite running, open a second terminal at the repository root and run:

   ~~~sh
   node tools/snap.mjs "shot=0&t=5&w=960&h=540&spp=2&q=preview" out/learning-preview.png
   ~~~

   This is a low-resolution experiment, not a final-quality benchmark. If the full environment exceeds your hardware budget, use the preview's module isolation or build a smaller new scene first.
3. **Create a small original world:** a 60-100 m site, one architectural hero, one path, one water feature, three plant types, and three 5-7 second camera shots. Start with proxy forms and a neutral lighting setup. Study [layout.js](../src/layout.js), [main.js](../src/main.js), [rng.js](../src/core/rng.js), and [shots.js](../src/shots.js). Make a reusable layout, then build terrain and dependent modules. Do not copy the shrine.
4. **Improve one material and one asset at a time.** Start with [masonry.js](../src/world/masonry.js), [stone-texture.js](../src/core/stone-texture.js), and [botany.js](../src/world/botany.js). Compare close and wide views. Follow sections 3-7 for physically coherent details, light, water and vegetation. Record native screenshots before and after each change.
5. **Render a moving test.** Study [temporal-sampling.js](../src/core/temporal-sampling.js), [cinematic-track.js](../src/core/cinematic-track.js) and [post.js](../src/core/post.js). Use a small frame range to test camera motion and temporal stability before a full render. For example, with the supplied Vite server running:

   ~~~sh
   node tools/render.mjs --w 960 --h 540 --fps 24 --spp 2 --from 0 --to 48 --out out/learning-motion.mp4 --extra "q=preview" --timeout 900
   ~~~

   This is a 48-frame, two-second render of the existing film. Compare the result with the [frame-audit case study](#12-actual-v13-audit-0-1319-inclusive-55-seconds).
6. **Scale only after the small scene works.** Check actual depth-tested subject visibility, geometry and shadow stability, water continuity, memory usage and render throughput. Use sections 8-11 and the checklist in section 15. Increase resolution, detail, samples and duration independently, preserving verified settings. Document hardware limits and unresolved visual defects.

For an AI coding agent, supply your new concept, references and target platform, then paste the directive in section 14. Ask the agent to use the source crosswalk and produce evidence at each gate. Suggested defaults are starting points, not universal performance or quality guarantees.

## 0. How to use this document

There are three distinct categories throughout:
- **Implemented:** verified in the V13 source or its recorded development history.
- **Reference technique:** found in the pinned Golden Temple code/documentation. It may be implemented differently in Verdant.
- **Future requirement:** an improvement or recommended method, not evidence it already exists.

The goal is to compress unnecessary iterations into five substantial, evidence-driven implementation cycles. It is not a promise that any arbitrary scene can reach reference quality in five prompts. Design complexity, available compute, actual rendered evidence and artistic judgment govern the number of cycles.

Before acting, read the existing repository, lockfile, design brief, credits, test suite, and last known production manifest. If the user points to this file, use it as the default process. Ask only for decisions that materially change the artistic intent, platform, deliverable, cost or authorization. Do not repeatedly ask for facts already supplied. Never make changes to unrelated projects.

### 0.1 Non-negotiable agent rules
1. Establish source and output identities; preserve originals. Inspect real files before describing their contents.
2. Separate artistic direction, scene engineering, camera blocking, review and production. Each phase must have observable outputs and testable acceptance gates.
3. Use actual native rendered stills and moving excerpts. No AI-generated substitute images, concept art presented as an actual render, imagined frames, placeholder thumbnails or invented test results.
4. Never use triangle count, lines of code, number of modules or passed unit tests as proof of beauty or realism.
5. Use deterministic absolute-time updates, identical input seeds and stable render settings. Never reset animation state at a batch boundary.
6. Never use local temporary storage as the sole production archive unless explicitly authorized; arrange durable checkpointing/download before rendering. Record what actually reached permanent storage.
7. Verify hardware with runtime queries and WebGL renderer identity. A connected GPU icon is not proof the renderer is using the GPU.
8. Never silently lower quality, replace a backend, mix source revisions, change the camera, regenerate old frames, or overwrite checkpoints.
9. Test desktop/tool connectivity when desktop work is requested. A stale UI is not an authoritative process status. Use logs, manifests and process inspection. Respect user's foreground activity.
10. Say exactly what was verified, what remains uncertain, and what was not done. Keep the picture lock separate from future improvements.
11. Maintain an implementation record: task, source revision, changes, exact command, test status, output paths and measured values. Do not invent paths, counts, timings or approvals.
12. Production approval is distinct from artistic parity. User authorization to render does not prove the work equals a benchmark.

## 1. The five-cycle production blueprint

### Cycle 1 — Art direction, references, scene layout and image goals
Deliver one clear creative brief and a runnable greybox, not a huge speculative world. Establish:
- Subject, story, civilization/design language, location, climate, weather and era; intended realism or stylized PBR. Never copy the reference's architecture merely because its rendering is good.
- Three to five visual anchors: hero silhouette, environment profile, foreground material close-up, water or other signature feature, and interior or finale. Obtain actual visual references and annotate what matters.
- One world coordinate system, physical units, sun direction, terrain height field, water levels, environmental scale, architectural placement and principal sightlines.
- A shot matrix with start, reveal, end, hero ID, relative scale, lens, expected focus, movement intent, foreground obstruction budget and target light contrast.
- A resource budget and actual backend target. Separate real-time preview from offline cinematic. Agree on dimensions, FPS, seconds, sample count, source license, outputs.
- Block out every camera with geometry proxies and check scene visibility. Establish where plants, structures and particles may be placed BEFORE filling the world.

Gate: a native greybox contact sheet for all shots, a clear hero silhouette, coherent scale, composition, protected camera volumes, deterministic seeds and a documented site layout. If the hero cannot be read in the greybox, do not increase asset detail.

### Cycle 2 — Structural asset system and physically coherent materials
Build the scene in the dependency order described below. Use silhouette-first modeling, grounded objects, credible construction, connected root networks, multi-scale material design and physically coherent hydrology. Reserve geometry for silhouette/contact detail, use shaders for microstructure, instance repeated components. Establish controlled material and vegetation test scenes with the actual production shaders.
Gate: native close-up, medium and wide renders for all major asset categories; architecture connectivity and bounds tests; no unsupported objects, broken normals, floating props, fake source water, uniform material overlays or random decorative clutter.

### Cycle 3 — Lighting, composition, ecology and optics
Integrate the full scene with the actual lighting and post chain. Protect the camera corridor against late forest growth. Use room-specific IBL, controlled local bounce, physically plausible light direction, depth separation, contact shadows and atmospheric scale. Recompose cameras based on actual rendered frames, not only projected anchor coordinates.
Gate: full-environment native 1920x1080 stills at start/middle/end of all 10 shots and every critical transition. Compare against visual goals. Check the actual subject mask, occlusions, edges, shadows and temporal risk. Make one consolidated list of deficiencies and fix root causes.

### Cycle 4 — Motion, temporal QA, optimization and final candidate
Render a complete low-cost moving draft at final FPS/time logic. Sample 12–24 consecutive final-resolution frames at risk points, cuts, moving water, near foliage, microgeometry, specular glints, camera passage and reflections. Include a static-scene control and compare versions with identical framing and settings. Measure render throughput, memory, GPU backend, encoded output and batch join behavior. Finalize art direction and camera tracks. Do not claim that stills establish temporal quality.
Gate: motion draft, flagged-frame review, actual native final-quality evidence, tests, build, clearance and subject-visibility checks, known issues, user approval. Freeze exact source archive and configuration.

### Cycle 5 — Production, delivery and retrospective
Run only approved immutable source. Render checkpointed chunks, verify each encoded output, copy it durably or download it, record hashes and counts, recover only verified checkpoints. Assemble without extra lossy encode when streams match; decode the entire final file. Audit actual frames, not just FFprobe metadata. Review sound after picture lock, and deliver source, documentation, verification and playable video. Record residual weaknesses without silently changing approved imagery.
Gate: contiguous frame IDs, exact duration and format, no corruption, actual visual review, reproducible provenance, known limitations, final file hash and location. Do not imply monitoring outside a running external process or claim a future output already exists.

## 2. Architecture: one world, multiple representations

### 2.1 Recommended repository
~~~text
src/
  main.js                 # build lifecycle, absolute time, modes, render loop
  layout.js               # authoritative world geometry and anchors
  shots.js                # authored camera tracks and per-shot settings
  core/
    rng.js                # deterministic namespaced seeds
    geom.js               # reusable indexed meshes, merge, instance helpers
    glsl.js               # shared noise and math
    materials.js          # composable shader patch system
    lighting.js sky.js fog.js env.js
    post.js temporal-sampling.js cinematic-track.js
    local-probe.js implicit-surface.js
    stone-texture.js stone-surface.js stone-face-uv.js
  world/
    terrain.js hydrology.js sanctuary.js ruins.js reliquary.js
    vegetation.js roots.js artifacts.js wildlife.js effects.js
    ...                   # focused modules instead of monolithic files
tools/
  snap.mjs sheet.mjs render.mjs assemble.mjs verify-film.mjs
  clearance.mjs colab-preflight.mjs production-5s.py
  temporal-metrics.mjs
tests/ docs/ out/
package.json package-lock.json CREDITS.md LICENSE README.md
~~~
Names above match or closely follow the case study; adapt to project requirements.

Three.js WebGL2, GLSL, Node.js, Vite, Puppeteer and FFmpeg form the reference stack. Keep dependency versions pinned. Build the same dist assets for review and production. Do not change the art between preview and final by secretly changing world placement: preview may use lower LOD/sample budgets, but critical silhouette, sightlines and scene composition must remain representative.

### 2.2 Coordinate system and layout
Use meters, +Y up, a declared forward axis (Verdant's ceremonial approach is +Z). Central layout object specifies extents, terrain heights, pool footprints and elevations, gates, plazas, temple boundaries, tree anchors, exclusion zones. Provide shared groundHeight(x,z), footprint predicates, and geometry-derived collision bounds. Build dependent modules from this same data rather than hard-coded duplicate coordinates. Document model axes, scale and normals for assets imported from elsewhere.

Build order used by Verdant: terrain -> hydrology -> sanctuary -> ruins -> reliquary -> vegetation -> roots -> artifacts -> wildlife -> effects. Each build(ctx) returns scene object, anchors, optional update(absoluteSeconds), finalize callback, and ambient-volume definitions. ctx supplies scene, renderer, camera, seeded RNG, quality, materials, layout, previous results. A critical module error must fail initialization, not render an empty partial scene. Golden Temple's reference may skip failed modules; production should fail closed.

Initialize shared fog/material hooks before shader compile. Complete dynamic object initialization before environment capture. Compile programs, capture sky, capture scene, finalize room probes, then render. Restore visibility, targets and shader settings after temporary capture changes, even on exceptions. Track actual scene triangles, draw calls, geometry bytes, JS heap and GPU memory separately.

### 2.3 Determinism and reproducibility
Use a named seed for each module/species/asset. Avoid global random streams whose consumption changes when a module changes. Do not call Math.random() for persistent scene state. Prefer stable keyed random values for placement and per-object variation.
~~~js
// Illustrative agent pseudocode; adapt to project rng.js.
const rng = seededRng(hash(projectSeed + ":forest:ceiba:" + treeId));
function updateAt(t) {
  const phase = stablePhase(treeId);
  leafAngle = restAngle + amp * Math.sin(omega*t + phase);
}
~~~
No accumulating rotations, particle spawning based on frame count, real-time wall-clock state, or integration depending on batch start. If simulation is needed, cache a deterministic simulation or use a deterministic fixed-step replay plus checkpoints. For repeat renders of the same time, compare actual pixels or toleranced image metrics. Grain/dither may intentionally change with global frame ID.

## 3. Geometry and architectural craftsmanship

### 3.1 Build hierarchy, not boxes
Reference Golden Temple divides complex architecture into body, roof, bracket systems, carved details, gables, ornament, stairs and material families (hall-body.js, hall-roof.js, hall-bracket.js, hall-carve.js, hall-orn.js, etc.). The transferable lesson is modular craftsmanship and meaningful forms; do not transplant Japanese forms into another civilization.

Verdant's architecture is stepped stone, ceremonial terraces, tower, galleries, reliefs, friezes, celestial symbolism, guardians and embedded astronomical mechanism. Key files: sanctuary.js, terrace-architecture.js, masonry.js, stonecraft.js, architectural-relief.js, architectural-ornament.js, summit-vault.js, summit-portal.js, solar-crest.js, astronomical-tower.js, reliquary.js, chamber-ceremonial.js.

Model in scales:
- Primary silhouette: platform, elevation, arch, roof, tower, repeated bay rhythm, stairs.
- Secondary construction: support columns, load-bearing junctions, voussoirs, lintels, trim, buttresses, cornices, drainage.
- Tertiary detail: joints, mortar, fasteners, carved motifs, chipping, inset metals, repaired sections, worn thresholds.
- Micro detail: shading-scale mineral grains, roughness, pits, dirt, fibers; not millions of invisible triangles.

Use plausible assembly order and supports. Build a motif grammar: a few culturally coherent shapes varied in scale and position, not noise everywhere. Use local origin, stable face winding, manifold geometry where expected, correct normal orientation, physically meaningful bevel radius. Check interpenetration and gaps using AABBs/BVH and targeted tests. Use repeated modular masonry instancing, not individual draw calls for each block; merge static mesh components by material where beneficial. Maintain separate material instances only where optical behavior differs.

### 3.2 Carved sculpture and implicit surfaces
Golden Temple interior-sdf.js and interior-shapes.js use implicit modeling for refined sculpture. Verdant's core/implicit-surface.js implements generic surface nets with signed field, Newton-like projection, gradient normals and cavity mask. Use this for original sculptures, not copying culturally specific designs.

For signed distance d(p), negative inside:
- Union = min(d1,d2); intersection = max(d1,d2); subtraction = max(d1,-d2).
- Smooth min example: h = clamp(0.5+0.5*(b-a)/k,0,1); result = mix(b,a,h)-k*h*(1-h). Test dimensions and blend radius.
- Grid samples = (ceil(dx/h)+1)*(ceil(dy/h)+1)*(ceil(dz/h)+1); memory/time grow approximately with 1/h^3. Bound extraction tightly; Verdant limits grid to 4 million samples and rejects fields intersecting its extraction boundary.
- For edge sign crossing, interpolation t = da/(da-db). Average crossings to seed cell vertex.
- Gradient central difference: gx = [d(p+epsilon*x)-d(p-epsilon*x)]/(2*epsilon), similarly y,z. Normal = gradient/length.
- Newton correction p' = p - d(p)*gradient/dot(gradient,gradient), clamped to a safe step. Verdant clamps step magnitude to cell size and uses a finite gradient.
- Approximate cavity occlusion by sampling d(p+n*t) along normal. Verdant uses five weighted samples, exponential weight .6 and minimum brightness .52. This is not full ambient occlusion.
- Orient triangle winding using the cross product dotted with averaged normal.

Keep sculpture silhouette, facial anatomy, symmetry-breaking weathering and material readability separate. Inspect it under side light at full native resolution and multiple camera angles. Merely creating an SDF does not guarantee a convincing human-like sculptural form.

## 4. Terrain, ecology and scale

### 4.1 Terrain
Golden Temple terrain-field/land/forest/ground modules demonstrate coherent terrain and distance-specific representation. Verdant terrain spans approximately 1 km across x/z, with shared seeded elevation. Combine large-scale relief and small-scale fBm, coherent watershed/terraces and erosion-inspired ridges; use smooth transition between low-resolution distant ground and fine near terrain. Avoid isolated smooth cones and naked mountains unless the concept calls for them. Sculpt meaningful valleys, ridges and approaches before scattering trees.
~~~text
fBm(p) = sum(a_i * noise(f_i*p)) / sum(a_i)
a_i = a_0 * gain^i ; f_i = f_0 * lacunarity^i
~~~
Use deterministic noise, tune world-scale wavelengths, keep slope and drainage coherent. For slopes, normalize cross products or use n=normalize(-dH/dx,1,-dH/dz). Constrain rocks and vegetation by height, slope, moisture, path, structure and water. Reserve terrain-adjacent architecture clearance and verify no terrain penetrates stairs/rooms.

### 4.2 Trees must grow, not be assembled from arbitrary balls
Reference: vegetation-tree.js, vegetation-core.js, vegetation-hero.js, terrain-forest.js. Transfer connected branching, species envelopes, crown grouping, self-shadow and light exposure. Verdant: mature-tree.js, tree-morphology.js, botany.js, canopy.js, forest-strata.js, distant-forest.js, canopy-lighting.js, forest-exposure.js, foliage-atlas.js.

Start with a connected trunk and primary/secondary branch graph. Grow curves with variable taper, branching angle, gravity, phototropism, crown constraints. Sweep indexed tube rings along a stable transported frame; avoid seams and inward normals. Buttresses should contact soil and follow actual terrain/wall topology. Leaves attach at twig endpoints, not random world positions. Hero trees have modeled curved leaves, petioles and midribs. Far foliage uses shared canopy geometry/atlas cards, grouped irregularly and shaded by canopy depth. Species-specific silhouette, clear bole, leaf shape and branching logic matter more than density.

A practical leaf parametric surface: along u=0..1, across v=-1..1, width envelope w(u)=W*sin(pi*u)^p with taper/drip tip; z(u,v) adds midrib curvature and small wrinkling. Enforce positive finite geometry, clean tip and attachment. Implement derivative-filtered venation, transmission/back-light, wax roughness, blemish and chlorophyll variation. Use same wind displacement in beauty and shadow/depth pass. Dew droplets must follow the leaf's exact deformed anchor. Foliage alpha cutouts must use consistent depth/shadow cutoff.

Forest strata: ground cover -> understory -> mid-story -> mature crown -> emergent canopy -> distant horizon. Use moisture and sun exposure field, patches and clumps, not uniform distribution. Terrain anchoring, slope exclusion and believable leaf scale prevent floating forests. At distance, use lower-cost connected masses, vary crown silhouette/color and terrain exposure; do not leave bare vertical sticks. Add canopy inner shadow and bent-normal/diffuse heuristics; never make all crowns uniform dark-green blobs. Match density to actual camera views and habitat.

### 4.3 The most important late-stage ecology rule
Reserve subject visibility and swept camera volumes in the layout BEFORE spawning large vegetation. After any tree/terrain/foliage change, run actual full-environment camera review again. A masonry-only collision test does not protect the camera from a branch. A camera can remain physically outside all meshes yet have its hero completely obscured. V13 shot 6 demonstrated this failure.

Future robust gate:
- Evaluate camera frustum at every frame, plus shutter sample times where fast movement exists.
- Build BVH/instance bounds covering terrain, architecture, trunk, branches, crown, animated foliage envelope and particles.
- Test swept camera volume (near-plane corners plus safety radius); do not just test center point. Check per-shot path and depth.
- Render subject-ID pass with all occluders depth-tested; render unobstructed subject mask separately. Visibility ratio = visible hero pixels / unobstructed hero pixels. Compare silhouette clipping vs actual visibility.
- Establish shot-specific minimum visibility; suggested starting gate for monument hero/reveal: >=70–85% visible on intended reveal portion, subject-dependent; no unplanned complete cover. Not a universal numerical law. Deliberate foreground framing can be exceptions only if reviewed.
- Test leaf wind bounds. Use screen-space composition and frame contact sheets; camera collisions alone are insufficient.
- Reposition branches/trees or camera as a controlled future change; do not remove all vegetation or auto-hide all foreground just to meet a number.

## 5. PBR materials: grounded detail and weathering

Reference materials.js uses composable onBeforeCompile patches on standard/physical materials and shared uniforms/noise; preserve built-in PBR, shadows, environment, fog and modern Three.js chunks. Verdant adds procedural stone, patina, wetness, foliage, water and surface metadata. Do not replace the whole shader with an unlit color unless that is intended. Validate shader anchor strings against installed Three.js version; fail on unsupported patches. Material.clone() does not preserve shader callbacks by default; reapply hooks, cache keys and uniform ownership explicitly (see local-probe.js).

### 5.1 Stone
Verdant stone-texture.js generates periodic linear 1024x1024 RGBA mineral field (relief, cavities, mineral variation, fractures), uses triplanar metre-scale sampling, mipmaps/anisotropy and filtered micro-bump. stone-face-uv.js packs projected face coordinates plus stable five-bit stone ID; don't apply rectangular joint patterns to unmarked forms. Use joint distance, edge masks, block-specific albedo and subtle inward spall geometry. Distinguish primary construction joints from microfractures. Weathering reflects moisture, exposure, height, slope, shade, contact, runoff, sheltered ledges and human traffic. Make material changes coherent across color, roughness, normal and cavity, not only overlay green noise.

Triplanar weights: w_i = abs(n_i)^sharpness / sum(abs(n_j)^sharpness). Blend axis projections at physical scale. Filter high-frequency noise using derivatives: fade detail as footprint grows (fwidth of texture coordinates). Height units in meters, convert to bump normal perturbation using surface derivatives; tiny bump cannot change silhouette. Use true chipped geometry for visible edges. Keep dielectric stone metalness near zero. Pores should not be random black dots; avoid uniform cracked overlay.

### 5.2 Metal, glass, jade, wood and leaves
Separate metallic substrate and nonmetal corrosion; metalness should be material-specific, not shiny everything. Copper/bronze with oxidation on recessed/exposed moisture zones, scratches along wear directions, roughness response. Jade uses subdued broad mineral cloud variation, not pure emissive neon; reserve emission for explicitly luminous magical design. Roughness must vary at appropriate physical frequencies. Bark needs geometry along trunk silhouette, deep longitudinal fissures, multi-scale texture and root transitions; dark vertical streaks alone read as rubber/plastic.
Use BRDF grounding: Fresnel Schlick F=F0+(1-F0)*(1-cos(theta))^5, GGX microfacet distribution, Smith visibility. Use physically plausible dielectric F0 (~0.04 for many common dielectrics), metal color reflectance as appropriate; preserve linear color. For specular aliasing, broaden roughness based on normal variance/pixel footprint; test at native moving output rather than over-sharpening.

### 5.3 Material lab
Build controlled neutral-light swatches using actual production material code; test dry/wet/moss, metal/patina, bark, leaf backlight and micro details. Test identical geometry, camera and lighting while varying only the intended field. Record render, shader compilation, time and image comparison. Use diagnostic masks for moisture, roughness, cavity, pigment loss, repair, terrain exposure and albedo. Materials can look good in a lab and fail in situ; both gates necessary.

## 6. Water and hydrology: make it come from somewhere

Golden Temple pond-water.js offers depth-aware absorption, reflection mipmaps, gusts and shadowed specular glints. Verdant extends to multi-stage waterfall and connected receiving pools using cascade-profile.js, cascade-flow.js, cascade-volume.js, hydrology.js, pool-profile.js, pool-surface.js, pool-transmission.js and pool-bed.js. These are analytic/visual approximations, not CFD.

### 6.1 Source, path, destination
Establish elevation/volume and source of water before adding effects. An upper cistern or visible upstream channel, lip/weir, falling sheet, impact basin, overflow, downstream drainage should read as a coherent system. No floating water, unexplained white curtains, cascade originating through solid masonry or detached from pool. Actual V12D/V13 upper water level 8.91 m, source lip z=-2.68; intermediate water 3.56 m; second lip z=5.22, lower pool -.38 m. Upper cistern behind five ports and receiving pool are real geometry, but no simulated full watershed supply; avoid claiming hydraulic simulation.

Ballistic analytic fall:
~~~text
g = 9.81 m/s^2
H = y_top - y_bottom
t_fall = sqrt(2H/g)
z(t) = z_lip + v_horizontal*t
y(t) = y_top - 0.5*g*t^2
speed(t) = sqrt(v_horizontal^2 + (g*t)^2)
z_impact = z_lip + v_horizontal*t_fall
~~~
V13 stage 1 v=1.48 m/s, stage 2 v=1.32 m/s; broad varying streams and thin trickles. Thickness baseline .061+.092*fall modulated by age and stream width. This is stylized art control, not conservation. Future use mass flux Q approximately A*v, shrink cross-sectional area with acceleration and account for sheet breakup/entrained air. Shape water with transparent core, stream breakup, directional stretching, variable opacity and thin foamy edges. Distinguish near-surface flow from white spray. A wet wall must be visibly wet where water contacts it.

Use deterministic ballistic impact particles and age/lifetime modulo with continuous spawn/fade. Concentrate foam at impact and recirculation, mist at energetic breakup. Avoid constant bright particle speckle, rigid repeated stripes and excessively uniform foam coverage. Ensure stage 2 receives flow from stage 1, not independently animated without context.

### 6.2 Pool optics
Use world-space wave field with multiple directional frequencies plus impact waves decaying from real impact positions:
~~~text
h(x,z,t) = sum(A_i * sin(k_i dot (x,z) - omega_i*t + phi_i))
impact = A*exp(-lambda*r)*sin(k*r-omega*t+phase)*smoothstep(...)
T_rgb = exp(-extinction_rgb * optical_path_length)
~~~
Verdant pool-profile.js uses extinction [.68,.29,.44] as a tuned artistic coefficient per meter. Wave amplitudes ~.0045,.0020 m base and .032 m impact, with spatial decay .38; adapt to scale and wind. Shallow shelves, scour channels, sediment, pebbles, ripples and aquatic plants help communicate depth. Use actual color/depth refraction plus planar reflection, Fresnel weighting and roughness-filtered reflection mips. Avoid perfect mirror everywhere, neon blue water, opaque black pools, clipped reflection edges, feedback recursion and double fog. Hide reflectors while capturing environment to avoid feedback; restore afterwards. Test grazing and downward views, waterline contact, screen-edge refraction and dynamic surface time.

In V13 shot 3, waterfalls are connected, consistent and clearly visible, but look game-like: almost white streaks, repeated rectangular sheets and uniform speckled foam. Future improvement: vary breakup lengths, thickness, volume and transparency; match glints to lighting; use scale-appropriate mist/foam; improve source depth/readability. Shot 8: reflections give scene continuity but subdued lighting and murky color hide archive details; design contrasting shallow/deep regions and readable focal objects. Do not change V13 for these recommendations.

## 7. Lighting, atmosphere and local environments

Golden Temple has a deliberately low sun, atmospheric sky, ray/volume lighting and tuned shadow regions; its appeal is light composition and separation, not just a warm color grade. Verdant maintains rainforest atmosphere with warm stone, cool sky, green bounce. A scene lit entirely by uniform ambient light looks flat. A scene with near-black foreground and no bounce can hide the subject.

### 7.1 Sun and shadow
Use one motivated key sun and physically plausible sky/environment fill. Define time of day and sun azimuth/elevation; fix it for coherent film except deliberate changes. Fit orthographic shadow frustum to the actual shot region. Shadow texel size = 2R/N, where R is radius and N map resolution. Golden Temple uses 8192 final shadows; V13 uses 4096, center/radius varies per shot (22–140m). For R=75m/N=4096, one texel ~3.66 cm; increasing resolution is not always best. Tighten coverage for macro shots, include relevant offscreen casters, validate bias/normalBias and contact shadows. V13 directional bias -.00009, normalBias .020; these are scene-tuned values, not universal defaults.

Jitter sun direction across deterministic disc for soft shadows:
~~~text
r_k = sqrt((k+0.5)/N)
theta_k = golden_angle*k + phase
offset = angular_radius * r_k * (cos(theta_k),sin(theta_k))
~~~
Reference/Verdant use .0065 rad for solar jitter and shadow filtering; V13 uses antipodal pairs. Fixed PCF rotation helps avoid screen-space crawling. Don't randomize sample pattern each frame. Re-render shadow map at each sample. Approximate sun-angle basis with normalized right/up vectors around sun direction. Check near-vertical sun degeneracy.

### 7.2 IBL and probes
Reference uses sky and built-world cube captures (256 faces), PMREM, local two-pass hall environment with parallax correction. Verdant keeps sky diffuse global and assigns selected exterior maps; local room probe implementation isolates materials, two 256 cube passes, intensity 2.2 for room reflective materials, disposes intermediate map and restores visibility on failure. Full-env is not same as sky-only preview. R104 global IBL experiment was not promoted universally; excessive scene IBL can flatten light or produce wrong tint.

For a point p inside the probe box and a nonzero direction r, find forward box exit t=min(max((bmin-p)/r,(bmax-p)/r)) component-wise, then take the minimum across axes. Treat parallel axes as unbounded if the origin lies within their slab; for an outside origin use a full ray-box slab intersection and reject misses. Guard zero-length directions and invalid intersections. Corrected reflection direction normalize(p+r*t-probe), blended toward original direction for rough surfaces. Only apply inside the room. Preserve shader chunk behavior and hook identity; use scoped material clones with explicitly restored patch. Never mutate shared exterior materials to tune an interior.

### 7.3 Fog and volume
Atmospheric transmission T=exp(-integral sigma_t ds). Simple height density rho(y)=rho0*exp(-max(y,0)/H). In-scattering phase Henyey-Greenstein:
~~~text
P(cos theta) = (1-g^2) / (4*pi*(1+g^2-2*g*cos theta)^(3/2))
~~~
Shadow-mapped volumetric rays should come through real canopy/windows, not random screen streaks. Integrate front-to-back using step T=exp(-sigma*dt), accumulated L += T_previous*(1-stepT)*source, T_previous*=stepT. Half-resolution depth-aware upsampling avoids bleeding foreground across background. Reference also uses scoped interior slices and ambient volumes; V13 uses depth-aware volumetric scattering and targeted fog. Avoid double fog in water reflections. Test shafts on/off at fixed camera. Black crush can result from lighting, shadow occlusion, ambient tint and grade together: diagnose separately using debug AOVs, not by cranking exposure blindly.

Set key/fill separation intentionally. Use diffuse bounce from sky and earth, local practical lights with visible sources, material roughness contrast. V13 warm chamber braziers and jade relic are visually distinct from exterior. Future hero shots need brighter readable stone faces and separation from foliage. Tone-map and view at target output display; verify shadow detail and highlight rolloff, not just mean brightness.

## 8. Offline rendering: correct sampling order

### 8.1 Reference versus V13
Golden Temple reference architecture: HDR RGBA16F, 4x MSAA, 8 subframes, 16-sample half-resolution SSAO, fixed jitter, optional volume, DOF/bloom/grade and readback. Reference Halton AA offset uses bases 2/3, Gaussian weights sigma .5 pixel, deterministic time permutation. Verdant later changes to balanced symmetric shutter/disc samples and sample-local depth-dependent optics. Older architecture docs mention Halton and Catmull-Rom; current source temporal-sampling.js and cinematic-track.js are authoritative.

V13 target: 1920x1080, 24 FPS, 70s, 1680 frames, 8 spp, final 4x MSAA, 16 AO samples, 256 probes, 180-degree shutter (.5 of frame interval). H.264 CRF14 medium, yuv420p SDR BT.709. Final settings: v8=1&q=final&probeSize=256&cool=0&restEvery=0. 60 FPS is a valid alternative only when expressly requested, not the current case. Preview/mobile modes must not be mistaken for final.

### 8.2 Shutter sampling and camera AA
Frame index f, rate F, global time T=f/F. Shot ID floor(T/D), local time T-shotID*D. For N symmetric samples, p=floor(N/2), golden angle 2.399963229728653. For pair i:
~~~text
r = sqrt((i+0.5)/p)
theta = (i+0.5)*golden_angle
a = radius * r*(cos(theta),sin(theta))
u = r*(cos(theta+1.137),sin(theta+1.137))
tau = (i+0.5+(N mod 2)*0.5)/N
w = exp(-radius^2*r^2/(2*sigma^2))
add samples (time=-tau, AA=-a, sun=-u) and (+tau,+a,+u)
if N odd: add (0,0,0,weight=1)
normalize weights so sum(w)=1
sample_time=clamp(local_time+tau_signed*shutter/F,0,D-0.0001)
~~~
V13 radius=1 pixel, sigma=.5; n=1 uses centered sample. At F=24 and shutter=.5 exposure duration 1/48 sec, symmetric interval about center. Every pattern depends on sample index, not global frame ID. Convert AA offset to projection shift using dimensions; do not jitter aim point instead. Evaluate scene and camera at identical absolute sample time, clamp both to the shot. Prevent blur across hard cuts. Preserve camera near/far, focus and shadow region state.

### 8.3 Correct render sequence
~~~text
for f in [start,endExclusive):
  select shot and base settings at global time
  clear linear HDR accumulator
  for each deterministic shutter sample:
    evaluate absolute time and camera with projection jitter
    set all animated objects to absolute sample time
    fit/jitter sun; update shadow map
    render linear HDR + depth with MSAA
    compute SSAO; depth-aware blur
    compute shadowed volumes as required
    compute DOF and depth-dependent rays using THIS sample's depth
    accumulate weighted HDR result
  apply depth-independent effects to accumulated HDR
  bloom, tone mapping, exposure, white balance, grade
  editorial fade, gentle sharpening, grain/dither as configured
  output display RGB/8-bit RGBA, send ordered frame to encoder
~~~
Critical R97 correction: do not use the last sample's depth on an already motion-blurred image. That creates inconsistent edges/halos on moving objects. V13 applies sample-local DOF and depth-dependent optics before accumulation, then finishes depth-independent effects. Keep accumulation linear, avoid averaging gamma-encoded colors. Use actual depth texture, inverse projection and valid near/far. Perspective depth reconstruction z_view=(near*far)/((far-near)*d-far) (negative camera-space z). For distance use -z_view. DOF thin-lens approximation: CoC diameter at sensor = f_lens^2*abs(s-focus)/(fstop*s*(focus-f_lens)); convert all units consistently, then sensor-mm to pixels. Clamp pathological values, depth-aware gather and foreground coverage, inspect fine edges.

Film fade in V13: min(1, max(0,T/.9)^1.6, (lastFrameTime-T)/1.4), clamped >=0. Opening frame black is intended. Editorial fades must not contaminate flicker metrics. Grain and dither should be subtle and global-frame seeded. Avoid extreme bloom/aberration/grain as camouflage for weak geometry. Use HDR lighting before SDR tone mapping and display conversion; do not call SDR MP4 HDR.

### 8.4 Performance
Measure each stage; shader compile and environment capture may dominate cold-start batch time. Budget VRAM, system RAM, geometry arrays and framebuffer memory separately. RGBA16F is 8 bytes/pixel before MSAA/depth/other targets; at 1920x1080 ~16.6 MB single sample, ~66.4 MB four samples for color alone. Multiple render targets, cube maps, textures, depth, geometry and duplication add overhead. V13 reported 690 meshes, 46,526,746 triangles and ~1.3695 GB geometry-array bytes, JS heap about 1.5 GB; these are not measured VRAM occupancy. Never aim for a high triangle number by default. LOD, batching, instances, frustum culling, shared geometry, targeted shadows and cache/dispose temporary data. Don't skip or reduce per-sample work without a controlled quality comparison. CPU software WebGL may expose features but be prohibitively slow; V13 CPU attempt did not finish first frame in the initial observed 8 minutes. Use hardware preflight and actual throughput measurements.

## 9. Cinematography: shot design and collision/visibility

Golden Temple's narrative is macro-to-wide and deliberately composed. A procedurally beautiful scene without designed shots is merely a technical demo. Use position, aim, focal length, aperture, focus distance, shadow bounds, light and atmosphere as a unified shot design.

### 9.1 Camera math
V13 scalarTrack uses shape-preserving cubic Hermite interpolation. Let h_i=t_(i+1)-t_i, d_i=(v_(i+1)-v_i)/h_i. Interior slope zero if adjacent secants change sign; otherwise weighted harmonic mean:
~~~text
w1=2*h_i+h_(i-1), w2=h_i+2*h_(i-1)
m_i=(w1+w2)/(w1/d_(i-1)+w2/d_i)
u=(t-t_i)/h_i
v(t)=(2u^3-3u^2+1)*v_i+(u^3-2u^2+u)*h_i*m_i
     +(-2u^3+3u^2)*v_(i+1)+(u^3-u^2)*h_i*m_(i+1)
~~~
Endpoints default zero velocity; optional endpoint carry fraction 0..1 of adjacent secant, so not every cut feels like stop/start. Component monotonicity prevents overshoot but does not guarantee collision-free 3D paths. Interpolate log(focal), log(fstop), and log(focusDist/aimDist) to preserve positive optical quantities. For long aim rotations interpolate unwrapped yaw/pitch/log distance, not wildly changing Cartesian look points. Clamp shot times. FOV = 2*atan(sensorDimension/(2*focalLength)); define filmback convention and aspect ratio; use actual camera projection. At any time transform object bounds to NDC (divide by clip w); verify framing but also render depth-tested subject ID as in section 4.3. Keep actual target within positive camera depth. Test lens breathing, abrupt scale changes, yaw flips and near plane.

### 9.2 V13 shot plan (illustrative, not a universal template)
| Shot | Film frames | Lens | Narrative |
|---|---:|---:|---|
| 1 Forgotten Sanctuary | 0–167 | 32 mm | Elevated approach reveals the shrine |
| 2 Roots of Ancients | 168–335 | 48 mm | Lateral detail rise from roots to masonry |
| 3 Cascading Court | 336–503 | 30 mm | Descending crane traces water to impact |
| 4 Silent Guardians | 504–671 | 55 mm | Portrait reveals procession |
| 5 Emerald Passage | 672–839 | 35 mm | Move through columns then turn toward monument |
| 6 Monument | 840–1007 | 26 mm | Intended clear tracking hero; actual foreground obstruction |
| 7 Inner Reliquary | 1008–1175 | 42 mm | Ring reveal and closer engraved detail |
| 8 Drowned Archive | 1176–1343 | 40 mm | Lower approach to reflected ruins |
| 9 Beneath the Canopy | 1344–1511 | 58 mm | Restrained botanical macro |
| 10 Lost World | 1512–1679 | 28 mm | Elevated pullback and final hold |
At 24 fps each seven-second shot is 168 frames. Frame ranges are inclusive in table; render uses half-open intervals. A hard cut at frame 840 is intentional. Hold final position from 5.6s of last shot for readability.

### 9.3 Composition checklist
- Clear hero silhouette, scale reference, layered foreground/midground/background; use leading lines and negative space.
- Keep hero face/crest and feet within intentional safe framing. A centered subject is not always strongest; consider thirds, visual weight, movement direction.
- Foreground supports depth only when it does not replace the subject. Measure occlusion and inspect before/during/after reveal.
- Establish eye-line, focal length and plausible camera speed; use coherent cuts, match shape or motion where desired. Do not drift randomly or change lens every key.
- Macro: actual modeled close detail, contact, focus and contrast; avoid camera at a distance where shader roughness becomes fake detail.
- Native scene start/mid/end images plus 0.5s samples are minimum visual gating. Add every camera key, nearby samples, fast moves and risk regions. Review full motion draft before final render.
- Recheck after every geometry or vegetation revision. In earlier Verdant tests, a 19.5s foliage collision was caught by full preview draft despite passing masonry clearance. V13 repeated the broader visibility failure in shot 6. Fix this process, not just the camera math.

## 10. Production, checkpoints and recovery

### 10.1 Preflight
Verify exact source archive hash, individual manifest file hashes, built bundle digest, lockfile, executable versions, disk free, GPU name/driver, actual WebGL renderer, WebGL2, EXT_color_buffer_float, maxTextureSize, maxSamples and RGBA16F multisample framebuffer completeness. For Linux NVIDIA Colab, match NVIDIA driver userspace libraries to runtime driver and use ANGLE Vulkan. Reference hardware must not be assumed from browser icon. Abort if hardware renderer is SwiftShader/llvmpipe when GPU requested. On CPU authorized benchmark, explicitly label backend, measure actual frames, avoid mixing without visual review.

V13 T4 preflight reported 15,360 MiB, driver 580.82.07, max texture 32768, max samples 8, float color and HDR MSAA true. CPU preflight had 2 cores, SwiftShader and max texture 8192, max samples 4; initial rendering did not deliver a frame during observation. These are measured case facts, not guarantees about future instances.

### 10.2 Batch contract
F=24, duration=70, total=1680, chunk=120 (5s). Batch k zero-based: [120*k,min(total,120*(k+1))). Filenames inclusive: frames-0000-0119.mp4, ... frames-1560-1679.mp4. On resume after frame 599, next start=600; no duplicated overlap. A 10–20-frame overlap may be rendered into a SEPARATE diagnostic file for seam comparison, never blindly append overlapping IDs.
~~~json
{
  "bundle": "exact-build-sha256",
  "start": 600,
  "endExclusive": 720,
  "frames": 120,
  "sha256": "encoded-file-sha256",
  "bytes": 6942757,
  "fps": 24,
  "width": 1920,
  "height": 1080,
  "spp": 8,
  "backend": "verified-hardware-identity",
  "renderSeconds": 980.197
}
~~~
Numeric sample size/time corresponds to V13 batch 600–719 case; placeholders for hashes/identity must be computed, not invented. Identity manifest also includes expected total, chunk, source SHA256. Record versions and command line.

Render into local temporary path, reject invalid frame count/order/size. Puppeteer headless Chrome actual renderer, authenticated loopback only, frame POST verifies monotonic global frame ID and bytes W*H*4. Pipe raw RGBA to FFmpeg; vflip only if needed by actual GL readback orientation. Validate encoder exit and exact ffprobe fields before publish. CRF14 H.264 high profile yuv420p BT.709; use 24/1 avg and nominal frame rate. Batch duration 5 seconds. For archival lossless requirement, save PNG/EXR or lossless mezzanine separately; H.264 is already lossy. Decoding it to PNG does not recreate original uncompressed render.

Safe commit sequence: write metadata.pending, copy video to .partial, flush/fsync, checksum copy, atomic rename, commit metadata, reverify; then update status. Recover pending if checksum/metadata/ffprobe match. Never treat partial file or bare status message as valid. Keep previous revision directories isolated. Do not overwrite corrupt checkpoint silently; quarantine and report. Use exclusive lock, validate actual owner PID before clearing stale lock. No two renderer processes on same GPU unless intentionally benchmarked.

### 10.3 Persistence and monitoring
Google Colab free sessions are transient, GPU quota and lifetime are not guaranteed. V13 first runtime ended after 600 verified frames despite browser remaining open. The terminal UI could be stale. Drive mount alone is not proof of durable copy; check actual files/hashes. If Drive unavailable and local disk expressly authorized, use automatic verified browser transfers. V13's browser watcher registered notebook callbacks, checked video/metadata identity, zipped them, transferred bounded chunks via official authenticated kernel communication, verified local ZIP and video SHA. It needed browser download permission, and save-location prompt disabled. Never expose file server publicly or tunnel around platform restrictions. Scope automatic download permission to necessary site; disclose preference changes and restore after production if requested. Browser request count != disk receipt count. Independently check destination.

Status should include active range, actual rendered count, verified count, last update timestamp, process PID and backend, throughput, last durable path/hash. Update per frame or sensible interval; heartbeat separate from progress. Independent local watcher can inspect downloaded files, validate and assemble when complete; it is an external process, not chat assistant background execution. Avoid foreground disruption; test direct tools before assuming failure. If logs stop, verify actual process, timestamps and storage; never restart a live job. If free quota blocks GPU, preserve checkpoints and stop; do not switch to CPU without approval.

### 10.4 Assembly
Verify each batch's count, duration, dimensions, codec, pix_fmt, stream timebase/parameter compatibility, SHA256, start/end, source identity; sort by numeric start and assert contiguous, no gaps/overlap. Concatenate with FFmpeg demuxer and stream copy only when compatible.
~~~bash
ffmpeg -v error -f concat -safe 0 -i concat.txt -map 0:v:0 -c copy -movflags +faststart final.partial.mp4
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=codec_name,width,height,r_frame_rate,avg_frame_rate,pix_fmt,nb_read_frames,duration -of json final.partial.mp4
ffmpeg -v error -xerror -i final.partial.mp4 -map 0:v:0 -f null -
~~~
Expect 1680 frames, 1920x1080, 24/1, 70.0s, H264, yuv420p. Verify packet timestamp monotonicity and final decoded count. Rename only validated final. Stream copy does not add compression loss; it does not undo existing CRF encode loss. Compare adjacent frames around checkpoint boundaries, especially different runtime/GPU. Keep original source archive, batches, metadata, checksums, final report, and audio separate. Sound mix after picture lock; use original/licensed assets, separate stems and license records. No audio exists in V13 source picture.

## 11. QA: what each test proves and does not prove

| Evidence | Proves | Does not prove |
|---|---|---|
| Build/test pass | code compiles, tested logic | artistic realism |
| AABB/clearance | tested camera path does not hit tested bounds | foliage visibility, all geometry collisions |
| NDC anchor bounds | anchors fit inside projection | subject unoccluded |
| Hardware preflight | real backend and tested capabilities | visual quality or completion |
| FFprobe and SHA | stream metadata and file identity | all frames look good |
| Full decode | encoded data can be decoded | no artistic artifacts |
| Luma metrics | coarse abnormal temporal/dark patterns | motion is natural, no flicker anywhere |
| Actual contact sheets | visible staging, gross visual faults at inspected resolution | per-pixel perfection |
| Moving excerpt | temporal behavior of tested excerpt | untested shots |
| User approval | authorization and accepted trade-offs | parity with reference |

### 11.1 Every-frame audit
Decode original H264 at full resolution with errors fatal, downsample with area filter to 480x270 RGB for measurements; label frame IDs and actual seconds. Preserve global previous frame across batch boundaries. Compute approximate Rec.709-weighted luma Y=.2126R+.7152G+.0722B in decoded RGB values (not linear scene radiance). Mean, dark fraction Y<8, bright fraction Y>247, pixel MAD, exact adjacent luma equality, 4x4 regional mean values. This is a display-referred diagnostic; not photometric truth.

Temporal first diff D1 = mean(abs(Y_t-Y_(t-1))). Second diff D2 = mean(abs(2Y_t-Y_(t-1)-Y_(t+1))). Regional highpass H = mean_j abs(M_j(t)-.5*(M_j(t-1)+M_j(t+1))). Flag outliers, not automatic failures. Camera motion, occlusion, specular changes and water are legitimate sources of differences. Exclude cuts and editorial fades, inspect preceding and following frames. Use motion-compensated warps/optical flow when separating motion and shimmer; confirm still-camera control. For truly static tests disable intentional grain/dither or account for them. No universal flicker cutoff applies to all content.

Produce full contact sheets at thumbnail scale for every frame and larger samples at 0.5 sec intervals, cut endpoints and batch boundaries, plus flagged triplets. Review actual motion clips and native crops at risk areas if certifying final quality. Don't claim each native pixel manually examined if only contact sheets were reviewed. Check missing/extra frames, order, duplicate holds, corrupted blocks, black flashes, exposure jumps, near clipping, texture crawling, aliasing, depth blur edges, reflected view errors, discontinuous water/animation, pop-in and seam changes. Verify fades at their expected time. Keep CSV/JSON metrics and frame labels.


## 12. Actual V13 audit: 0–1319 inclusive (55 seconds)

Evidence date 2026-11-27. Scope explicitly frozen at the user's requested frame 1319. The batch watcher can receive additional frames independently; those are not included in this audit. No changes were made to the production scene or video. Actual evidence in this folder:
- [Frame_Audit/Audit_Report.json](Frame_Audit/Audit_Report.json): decoded statistics and identified outliers over the 1,320-frame audit scope.
- [Frame_Audit/Per_Frame_Metrics.csv](Frame_Audit/Per_Frame_Metrics.csv): 1,320 records keyed by global frame.
- [All-frame contact sheets](Frame_Audit/): All_0000_0119.jpg through All_1200_1319.jpg, containing all 1,320 thumbnails reviewed for gross staging/continuity.
- Frame_Audit/Shot_01.jpg through Shot_08.jpg: larger shot samples; shot 8 incomplete.
- Frame_Audit/Flagged_01.jpg through Flagged_03.jpg: temporal outlier triplets and batch joins.
- [Published source provenance](../docs/PROVENANCE.json) and [gallery manifest](../docs/gallery/manifest.json): source and still-image identities. The original private batch Metadata/, Verification/, and Frame_Index.json were referenced in the retrospective but are not included in this public package. They are not evidence a reader can independently inspect here.

### 12.1 Measured results
- All 1,320 frames decoded, 0 decode errors.
- No unexpected dark frames according to the mean-luma threshold and fade exclusion; no exactly identical adjacent analyzed luma frames outside excluded intervals.
- Regional temporal highpass mean 0.104770, p95 0.209536, p99 0.339472 (8-bit display luma units, 4x4 regional means). These are descriptive values, not reference parity thresholds.
- Frame 22 (0.916667 s) is highest 1.436568, at the opening fade endpoint. Adjacent images show intended exposure settling. The metric's exclusion boundary did not remove the fade-adjacent triplet.
- Frame 896 (37.333333 s), shot 6, highpass 0.498978, max region 5.693188. Other elevated values at 865, 881, 882. Actual images show close branches crossing frame, not established renderer failure.
- Frame 1146 (47.75 s), shot 7, highpass 0.489540, motion MAD 19.399776. Cluster near 1141–1167 corresponds to the rapid close approach and changing highlighted metal areas. Potential residual specular shimmer should be tested with actual moving footage/motion-compensated analysis in a future project; still triplets do not establish flicker.
- Batch joins sampled with adjacent frames: 119/120, 239/240, 359/360, 479/480, 599/600, 719/720, 839/840 (intentional cut), 959/960, 1079/1080, 1199/1200. No obvious gross unintended jumps in reviewed sheets, including the cross-runtime join at 599/600. This is not a bit-identical comparison to an independently rendered overlap.
- Decoded RGB480 digest: 1a9e46d2e3e6bc8d15cb17c9fe2686155f4d44bffb3e53bea637c94819b3bb14. Digest is for the downsampled audit stream, not full-resolution video bytes.

### 12.2 Visual findings by shot
| Shot | Frame range audited | Strength | Weakness / future recommendation |
|---|---|---|---|
| 1 Forgotten Sanctuary | 0–167 | Forest layers, warm shrine, waterfall cue and progressive reveal establish location; opening fade intentional. | Large foreground crowns obscure much of lower complex; architecture reads through a narrow window. Give hero cleaner separation and a more intentional establishing silhouette. |
| 2 Roots | 168–335 | Tangible relationship between roots and masonry, close scale, distant tower/water revealed by movement. | Root shape looks thick and rubber-like in places; planar masonry and dark contrast dominate. Improve branch/root anatomy, micro/macro bark, bevels and motivated light, preserve restrained camera move. |
| 3 Cascading Court | 336–503 | Two stages visibly connected, downstream impact in view; camera exposes water path. | Repetitive white striped curtains and persistent granular foam look synthetic. More varied breakup, transparency, flow volume, source depth, scale-dependent spray, coherent hydraulics. |
| 4 Silent Guardians | 504–671 | Recognizable repeated sculptural faces and procession depth. | Main face dark, less readable facial modeling and highlights; repeated nearly identical statues. Improve side light and hand-crafted variation, silhouette and materials. |
| 5 Emerald Passage | 672–839 | Rhythmic masonry/columns, perspective depth, path turns toward monument. | Very dark passage and heavy broad column occlusion; little contrast on the distant destination. Improve focal reveal and restrained local bounce rather than global exposure. |
| 6 Monument | 840–1007 | Layered architecture is visible in glimpses; moving foreground communicates depth. | Major composition defect: branches/leaves obscure intended monument for most of the shot. Actual subject visibility not validated by earlier NDC crest/foot or masonry-only clearance tests. Strong priority: scene-aware subject masks, camera swept volume, visibility constraints and post-vegetation motion review. |
| 7 Inner Reliquary | 1008–1175 | Most visually readable focal object; warm bronze, cool glowing center, practical lights, differentiated interior; close reveal. | Dense repeated concentric details and intense green core approach a game-like emblem; close motion rapidly crops the ring. Vary surface wear, focus and highlights; verify fine specular detail in playback. |
| 8 Drowned Archive | 1176–1319 of 1343 | Reflections connect water and ruin; lower camera establishes immersion. | Underlit water and muted wall detail reduce subject separation. More intentional reflected silhouette, readable shallow/deep zones and visible archive focal prop. Last 24 frames of this shot outside scope. |
| 9 Beneath Canopy | not audited | Not assessed. | Do not infer from camera plan. |
| 10 Lost World | not audited | Not assessed. | Do not infer from camera plan. |

Mean luma by shot (0–255 approximate): 1=60.97 including fade; 2=47.41; 3=75.76; 4=47.22; 5=44.19; 6=32.96; 7=74.77; 8 partial=37.70. Shot 6 lowest mean and greatest composition obstruction. These numerical differences are not themselves faults; actual image readability is the key.

### 12.3 Overall verdict
Technical continuity over requested scope: successful full decode, contiguous verified batches, no unexpected wholly dark or exact duplicate adjacent analyzed frames, no obvious gross corrupt frames in reviewed thumbnail sheets. Artistic result: coherent original rainforest civilization, strong asset/world engineering, differentiated camera sequence and signature reliquary. It remains visibly procedural/game-like in several materials and waterfalls; dark lighting and hero obstruction materially reduce cinematic readability. Not certified photorealistic, artifact-free or Golden Temple visual parity. Full-native per-pixel manual examination and full 70s motion review are not part of this partial audit. Picture lock respected: record issues for next production, do not re-render or modify this final version.

### 12.4 Priorities for the next world (ordered by impact)
P0: Establish hero and route visibility with the entire populated scene, not only masonry. Recheck every final shot after ecological revisions.
P0: Stage the art before scaling geometry. Native shot-by-shot evidence, not asset quantity. Balance key, bounce, foreground and atmospheric depth. Enforce actual preview/final consistency.
P0: Immutable source and durable checkpoints with real progress/heartbeat, independent verification of downloads, recovery plan before spending GPU quota.
P1: Hydrological coherence and realistic appearance; less repetitive high-contrast sheet/foam, believable translucent volume, wet-contact details.
P1: Physical-scale material detail, sculptural silhouette, bark and foliage morphology, weathering tied to exposure, no uniform procedural overlay.
P1: Camera speed, reveal timing and focus; actual visibility and depth-tested silhouettes, temporal optics and specular stability.
P2: Reduce geometry/resource overhead with shot-aware instancing, LOD and better reuse, prove image quality unaffected. More polygons are not automatically an improvement.
P2: Design atmospheric sound/music after picture lock, original or licensed, without changing the picture's duration.

## 13. Source crosswalk and historical lessons

Read original files, not only summaries. Golden Temple repository https://github.com/Leonxlnx/golden-temple/tree/97fd9ec35ee5c0f02769addb4e35cb5e22f951dd and pinned docs/ARCHITECTURE.md are the engineering foundation. Project credits acknowledge Leon Lin and retain MIT license. V13 code and prior docs are the evidence for adaptation. Some filenames/values in earlier docs reflect older revisions; prefer actual final manifest source.

| Technique | Golden Temple location | Verdant location / adaptation |
|---|---|---|
| Shared scene architecture | src/main.js, src/layout.js, docs/ARCHITECTURE.md | src/main.js/layout.js, deterministic module context and fail-closed build |
| HDR, AA, AO, motion, tone mapping | src/core/post.js, src/main.js | src/core/post.js, temporal-sampling.js; paired samples, sample-local depth optics |
| Shadow fit, sky/scene IBL | core/lighting.js, main.js, core/sky.js | core/lighting.js, sky.js, fog.js, main.js; per-shot fit, scoped exterior maps |
| Room probe / reflection parallax | world/interior.js, interior-mats.js | core/local-probe.js, world/reliquary.js; independent hooks, two-pass probe and rollback |
| Sculptural implicit fields | world/interior-sdf.js, interior-shapes.js | core/implicit-surface.js, world/guardian-sculpt.js |
| Modular architecture | hall-body/roof/bracket/carve/orn.js, pagoda-parts.js | sanctuary.js, terrace-architecture.js, stonecraft.js, masonry.js, chamber-ceremonial.js |
| Procedural shader composition | core/materials.js, glsl.js, rng.js | core/materials.js, jungle-materials.js, stone-texture/surface/face-uv.js |
| Trees, terrain and canopy | vegetation-tree/core/hero.js, terrain-forest/field.js | mature-tree.js, botany.js, forest-strata.js, canopy-lighting.js, forest-exposure.js, distant-forest.js |
| Reflective pond | pond-water.js | hydrology.js, cascade-profile/volume/flow.js, pool-surface/profile/transmission.js |
| Authored cinematography | shotkeys and camera system | shots.js, core/cinematic-track.js |
| Offline render/quality | tools/render and diagnostics | tools/render.mjs, snap.mjs, assemble.mjs, verify-film.mjs, production-5s.py, colab-preflight.mjs; historical v13-frame-audit.py is not included |

Recorded developmental sequence:
- P1 structural architectural system through R60: replace generic forms with detailed supported assembly; repeated asset craftsmanship.
- P2 R65 physical-scale materials, joints, aging and diagnostics. Do not confuse good swatch with convincing integrated scene.
- P3 R74 connected botanical forms, winding, attachment, habitat, macro; preserve camera viewing pockets.
- P4 R85 coherent terrain/watershed, distant relief and forest LOD.
- P5 R88 analytic gravity cascade, ballistic spray, depth/reflection, pool substrate; later V12D upper source basin and retaining piers. Physical supply/readability still incomplete.
- P6 R93 actual shadow-map light shaft targeting and depth-aware scattering. A broad fog overlay alone cannot make motivated beams.
- P7 R96 composed shots and optical tracks; P8 R97 sample-local optics; R99 full moving draft caught foliage collision around 19.5s, leading to correction. Crucial lesson: test the FULL draft, not just selected stills.
- P9 R102/103 local IBL and chamber props with matched light, exterior unchanged control; R104–106 global scene IBL experiment not universally promoted, source-derived SDF, exposure, specular AA and water optics. Reference engineering transfer does not equal reference artistry.
- V12C/D denser distant forest, connected water source and improved leaf/bark detail; V13 new authored camera tracks and final production. V13 did not obtain fresh full visual parity approval; user expressly authorized final rendering. The later full-frame audit exposes the shot 6 visibility weakness.
- Colab production interruption after 600 frames, CPU attempt too slow, GPU continuation on new runtime and automatic verified browser transfers. Source identity and 120-frame checkpoints avoided repeating previous rendered work.

Historical working-tree documentation (not all published here): docs/PROGRESS.md, docs/REFERENCE_ENGINEERING_AUDIT_R102.md, docs/ARCHITECTURE.md, docs/MATERIAL_SYSTEM.md, docs/VEGETATION_SYSTEM.md, docs/ARTISTIC_ACCEPTANCE.md, docs/ART_REVIEW_P1_R60.md through docs/ART_REVIEW_P9_R106.md, GOLDEN_TEMPLE_COMPLETION_LIST.md, docs/VERDANT_RELIQUARY_V8_CORRECTIONS.md (actual case-insensitive filename Verdant_Reliquary_V8_Corrections.md), CREDITS.md, final source manifest. Historical acceptance passes refer to individual scope; do not retroactively promote them into integrated visual parity.

## 14. Copy-ready AI implementation directive

Use the following as a master instruction after specifying the new concept, art references and desired output. It is a prompt template, not a claim of current execution.

~~~text
Read Verdant_Techniques/techniques.md in full (or its relocated copy) and treat it as the engineering and QA handbook.
Read the actual reference source and applicable license, current project source,
lockfile, existing documentation and user brief. Reuse proven rendering
architecture, not visual identity. Preserve other projects and source files.

Build [ORIGINAL CONCEPT] to [TARGET ART DIRECTION] using the user's references.
Deliver [RESOLUTION], [FPS], [DURATION], [OUTPUTS], on [PLATFORM/BACKEND].
Default case if consistent with the brief: deterministic Three.js WebGL2,
native cinematic 1920x1080, 24fps, 8 subframes, 4x MSAA, linear HDR pipeline,
10 x 7-second shots; separate preview quality. Do not apply these defaults
when the user specifies different targets.

Follow five cycles: art/layout/greybox; structure/material/ecology;
full scene lighting/composition; complete motion draft and QA; immutable
checkpointed production. For each cycle produce actual native renders,
tests, measured resource use, and a concise discrepancy table. Do not use
placeholder output, invented results, fake approvals or triangle counts
as proof of quality. Consolidate deficiencies and fix causes rather than
requesting permission for every obvious implementation detail.

Before heavy modeling reserve camera routes, subject visibility corridors,
occlusion limits and lighting openings. Test all actual geometry and
animated vegetation, subject-ID/depth masks and real camera samples after
every population revision. Protect hero readability. Full moving draft
and final-quality risk excerpts are mandatory BEFORE expensive production.

Use deterministic named RNG, absolute frame time, balanced subframe shutter
sampling, sample-local depth optics, stable sun/shadow patterns, linear HDR
accumulation, physically grounded materials, coherent water source/path/
destination, local IBL and scoped visibility. Profile before increasing
complexity. Use measured performance and verified hardware. Avoid silently
changing quality or backend.

Write project-specific manifest, module dependency graph, shot matrix,
reference crosswalk, risks, test plan, production command, actual outputs,
and decision log. Freeze exact bundle/hash and obtain authorization before
production. Keep checkpoint intervals half-open and verify every encoded
batch and durable destination. Resume only from next unverified frame.
Do not duplicate, mix revisions, or overwrite approved footage.

At final delivery, decode the entire film, measure all frames, inspect
actual sheets and moving excerpts, check cuts and batch joins, disclose
remaining flaws and untested claims. Separate sound after picture lock.
Never change a final picture-locked project without explicit request.
~~~

## 15. Release checklist (adapt to new scene)

- [ ] Original concept and art anchors documented; reference license verified.
- [ ] User's deliverable, dimensions, FPS, duration and quality locked.
- [ ] Single site layout; metric scale; protected camera and hero corridors.
- [ ] Seeded modules and absolute-time animation; deterministic rerender test.
- [ ] Structural support, geometry normals, joints, material scale, ecology, water source/destination tested.
- [ ] Environment captures, material hooks and GPU targets valid.
- [ ] Native start/mid/end for every shot; hero visible with final vegetation.
- [ ] All geometry and animated camera clearance, ID/depth visibility checks.
- [ ] Complete moving draft; final-quality risk clips; cut/shutter, AA/DOF, shadow/reflection tests.
- [ ] Performance measured on intended GPU; exact bundle and source hash; real authorization.
- [ ] Persistent storage and checkpoint recovery tested; monitor actual progress, not UI.
- [ ] Every batch verified for identity, order, count, format, checksum and destination.
- [ ] Full film stream-copy assembly when compatible, decode all, audit actual frames and playback.
- [ ] Final report includes artistic issues, limits and evidence; no false parity claims.
- [ ] Sound added only after picture lock, rights documented; originals retained.

## 16. Evidence and references

Primary external source: Golden Temple, Leon Lin, MIT, pinned repository URL above; architecture documentation: https://github.com/Leonxlnx/golden-temple/blob/97fd9ec35ee5c0f02769addb4e35cb5e22f951dd/docs/ARCHITECTURE.md . Actual reference source inspected in the local pinned clone. For library-specific implementation use the installed package version and official documentation: https://threejs.org/docs/ (PMREM, WebGLRenderer, MeshStandardMaterial, ShaderChunk, InstancedMesh); https://ffmpeg.org/ffmpeg-formats.html (concat); https://ffmpeg.org/ffprobe.html ; https://puppeteer.dev/ ; https://research.google.com/colaboratory/faq.html (runtime limits). Links other than the pinned source are further technical references, not a claim that every page was reread in this audit.

Local source of record: the exact V13 production archive and manifest, not the potentially changed working tree. Public readers can inspect the current [source tree](../src/) and [provenance manifest](../docs/PROVENANCE.json); the original archive and historical development records are not bundled here. Source was reviewed in the working project and against the earlier checked archive identity. Audit scope and limitations in section 12. Future numerical thresholds are proposals, not measured universal constants. This manual combines verified source, documented historical development and original engineering recommendations. It should travel with the source and credits, not replace the source.

**End of manual.**

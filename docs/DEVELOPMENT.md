# Development workflow

1. Run npm install, npm test and npm run build.
2. Start Vite. Use module isolation to validate construction and shaders; dependencies such as terrain are required for context-specific placement.
3. Generate preview contact sheets. Inspect start and end frames, then intermediate frames for difficult trajectories.
4. Correct composition, shape, material and lighting defects and rerun affected tests.
5. Render at 1080p with eight samples to assess final profile. Record GPU, triangle counts, elapsed time and visual defects. Profile with browser and GPU utilities where possible.
6. Render short segments and run the camera and temporal tools. Review decoded frames, not just file existence.
7. Only begin 4,200-frame production once scene and camera polish are approved. Use half-open ranges to recover failures, and assemble validated compatible segments.

Do not treat scene triangle count or code length as a proxy for photorealism. The reference clone is ignored by Git and is only local research material; the project has no runtime dependency on it.

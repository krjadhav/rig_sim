# RigSim handoff

Read AGENTS.md for repository instructions. Work on main. Keep this handoff current through each milestone. The game uses Vite, Three.js, vanilla JS and localStorage (rig2). Production is https://rig-sim.j-bd5.workers.dev/ .

## v0.15.0 implementation

- Baseline v0.14.0 was a73dd44. Initial handoff f12af9d. The user requested a wider neon workshop, bicycles, multiple cabinets, walking and collecting the correct equipment, hands, manual fit and removal, educational prompts, checklist and in-game testing.
- 8b40feb widened the room and updated collisions, mounted bikes, plants, lighting and floor reflections. See workshop.js, cycles.js and motion.js.
- be669dc added clickable educational pins in inspection, including CPU socket, RAM, SATA, rear I/O, PCIe and M.2. See annotations.js, inspect.js and hardware.js. Close an explanation by clicking it. Labels can be hidden.
- a9b7927 integrated supplies.js, explore.js, hands.js, fittings.js, game.js, main.js and bench.css. Start new from the menu for an empty case. Existing builds migrate via assembly.js. Schema 3 tracks collected supplies in b.collected and completed operations in b.job. The game remains untimed.
- Walk with WASD and drag to look, or use mouse lock. Cabinets are at x ±22, z 26 and 8. Follow the waypoint to Logic, Power & storage, Cooling and Tools & cables. Click the marked item, E to pack or Q to return. Gather 14 items before using the central bench. Click to lift, rotate with R or Turn, drag the grip to the mount, then drag down along the arrow. Hold each screw for 680 ms. Connect each of three power plugs manually and click the case power switch. Hold the previous installed item to undo. Step away and resume at any time.
- Simplifications include a fixed order, representative board and GPU fasteners, constrained insertion axes and reverse-order removal. The rendering uses WebGL materials, image-based lighting, shadows, glows and approximate floor reflections. The broader graphics wishlist including hardware ray tracing, advanced GI and upscaling remains outside this release.

## Verification and release

- npm test passed 15 unit tests. npm run build passed with a chunk size warning. The cf dry run packaged 30 files and the Worker name check passed.
- Start npm run dev on port 5173. Run node tests/collect.mjs, node tests/walk.mjs, node tests/garage.mjs and node tests/mobile.mjs. Each accepts a URL argument. Playwright uses Chromium with software WebGL. The collection test steps animation frames deterministically. The bench and touch tests seed a full tray to isolate assembly.
- Collection passed all stations, out-of-range and wrong picks, cancellation, repicking, packing and bench entry. Walking passed 360° look and work light handling. Assembly passed all 18 steps including all six motherboard explanations, invalid gestures, interrupted tightening, three undo and reinstall examples, step away, checklist, rebooted session and save/reset. Mobile passed the version position, checklist, touch walk, motherboard and step away at 390 × 844. A blocked SSD grip found in testing was fixed by reserving space around the handle. The packing prompt now sits below the held part.
- On push, check GitHub Actions for the exact main SHA. Previous runs returned HTTP 403 on Cloudflare upload. If that recurs, confirm the remote SHA and Worker name, publish the tested build with the authenticated local cf CLI, then run node .github/verify-production.mjs and check the live version in Chromium. Do not store tokens here. A push alone does not verify production.

## Production checkpoint
- Browser tests are committed in ab78344. Published main 935e0b2 using local cf after GitHub Actions run 49838670821 passed tests and build but received HTTP 403 at asset upload. Cloudflare version 1cc6acf2-92e4-48dc-bf86-96d42826169d. The outstanding infrastructure issue is access for the production environment token used by GitHub Actions.
- Verified the live v0.15.0 badge with .github/verify-production.mjs and Chromium. The 1440 × 900 menu and garage displayed the version at top right and fresh progress of 0/14 and 0/18. First public mobile attempt timed out waiting for the menu. Both the fresh URL and normal URL then passed the 390 × 844 touch test. Monitor for recurrence. This checkpoint only changes documentation.

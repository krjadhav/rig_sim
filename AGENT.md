# RigSim handoff

Read AGENTS.md for repository rules. Work on main. Keep this handoff current through each milestone.

## Starting point
- Last verified release v0.14.0, commit a73dd44. Vite, Three.js, vanilla JS. Start with npm run dev. Run npm test and npm run build.
- Production is https://rig-sim.j-bd5.workers.dev/ . GitHub Actions has been failing with HTTP 403 at Cloudflare asset upload. Check the specific run after pushing. If necessary, use the already authenticated local cf CLI to publish the tested build. Verify the public version using node .github/verify-production.mjs and browser checks. Never record credentials here.
- Existing controls include WASD, mouse look and touch walking. The old bench let E advance stages automatically. The new task replaces that shortcut with manual physical interaction.

## In progress
- User wants a larger neon PC workshop with bikes and cabinets, physical collection from piles at multiple stations, highlighted parts, visible hands, orientation and insertion, manual screws and cables, hold to undo, clickable educational annotations and a checklist. Keep the menu, untimed play, walking, saves and mobile controls.
- Parallel work underway on scenery and collision (workshop.js, motion.js), hands (hands.js), and educational labels (annotations.js, inspect.js, hardware.js).
- Main integration covers supply stations and inventory, walking and carrying, bench interactions and HUD, migration of existing saves and browser regression tests. Use the reference panorama as visual direction. Prioritize techniques appropriate to interactive WebGL.
- Pending verification includes every station, wrong selection, movement and insertion failures, manual fasteners and plugs, removal and reinstallation, labels, checklist, saves, desktop and mobile, build, push and production.

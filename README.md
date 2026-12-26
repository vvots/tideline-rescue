# TIDELINE Rescue
Original fictional coastal strategy game prototype, Illustrated Edition (V2). Every route. Every life.

Open index.html in a modern browser, or serve the folder with a static server (`python -m http.server 8000`). It runs locally and on GitHub Pages with no APIs, accounts, keys, downloads, paid services, or third-party runtime dependencies.

## Play
Choose one of three independent missions. Five command points per shift are shared between two vehicles. Select a vehicle and a grid cell to preview a route; dispatch spends one point and one fuel per tile. Road rover uses road, high ground and shore; Tide runner uses shore, water and flooded cells. The relief hub is accessible to both. Amber dashed tiles represent the next forecast flood. Avoid Tide attempts a route which avoids forecast cells.

At a waiting group, Pickup collects vulnerable residents first. Return to the hub and Deliver. Supply kits extend that group's urgency window by two shifts and award points. Refuel at the hub when needed. End Shift refreshes command points and advances the tide and urgency clock. A late group costs a score bonus but remains available for rescue. Unserved groups remain awaiting help at mission end; this is a fictional game, not a real disaster assessment.

Complete all rescues or maximize the protected residents and priority score before the final shift. Replaying resets the map; mission best scores persist on this browser only. No global leaderboard, tracking, or personal information required. Keyboard controls: Tab to controls/tiles, arrow keys to adjacent tiles, Enter or Space to activate. Escape closes dialogs. Sound and reduced-motion toggles are available.

## Files
- index.html: interface.
- engine.js: scenario data, deterministic route finding, state transitions, scoring.
- app.js: accessible DOM controls, original detailed isometric SVG illustration, varied architectural landmarks, foliage, dock structures, shaded vehicles and animated route dispatch, event feedback, local bests, original synthesized SFX.
- style.css: responsive interface and visual animation.
- Tideline_Rescue.html: portable, self-contained build identical to split source.
- LICENSE: MIT license, copyright Muhammad Afandi (2026).

All graphics are original procedurally constructed SVG/CSS and all sounds are synthesized in native Web Audio. No imported models, proprietary recordings, third-party branding, external fonts, or bundled libraries. AI coding assistance was used; this project is not described as entirely manual. No real disaster response training or medical/safety instruction is implied.

## GitHub Pages
Upload root files to the repository, choose Pages > Deploy from a branch > main / root, and use the resulting Pages URL. All resource paths are relative. Test on the published URL before describing it as live.

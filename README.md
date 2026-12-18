# Khakata GTA • V20 Roadbook

[Play Khakata](https://vishwajeetguru.github.io/khakata-game/)

**V20 Roadbook** continues directly from the owner-supplied V19 Prayer Update. It does not use the V25–V27 playtest changes. The V19 world, original models, lighting and player behavior remain the baseline for future changes. This public copy omits private imagery, bundled voice recordings and the jukebox music, as in the previous public editions.

- **WASD:** Move or drive. **M:** Map. **E:** Ride or exit. **Y:** Camera. **N:** Day/night. **Esc:** Settings.
- **Prayer:** Use **P** when the prayer prompt appears near a supported site. Outside prayer, the regular player model handles walk and run.
- **Browser:** Desktop WebGL 2 with hardware acceleration. If `EXT_color_buffer_float` is unavailable, the game uses Low (SDR).

## V20 fixes
- **V19-01 · Graphics startup:** WebGL 2 can start without floating-point render targets. Devices without WebGL 2 get a clear error and Reload action.
- **V19-02 · Bus loading:** An unavailable detailed bus asset no longer blocks the world. The supplied backup bus is used where possible.
- **V19-03 · Fast travel:** The game checks for a safe destination before moving the player. If no safe arrival is available, the player stays where they are.
- **V19-04 · Startup:** The original detailed lighting calculation runs in a Web Worker after the first playable frame. The loading route reflects real startup stages; the keyboard tips can be browsed while the game loads.
- **Pause menu:** The Roadbook layout keeps graphics, camera, weather, controls, sound, avatar and field-guide settings organized in tabs.

All V19 game assets, including the original prayer model, are unchanged. The new SVG is menu artwork only.

## Run and develop

From the repository root, run `py -3 -m http.server 8765` on Windows or `python3 -m http.server 8765` on macOS/Linux, then open http://localhost:8765/. The prayer model is loaded over HTTP, so don't open the page directly with `file://`.

| Area | V19 stack |
| --- | --- |
| Graphics | Bundled Three.js r160, WebGL 2, GLSL shaders |
| Application | HTML, CSS and vanilla JavaScript |
| Models and animation | Embedded model packs, a separate glTF/GLB prayer model, Meshopt decoding and Three.js animation |
| Build | Python 3 assembles the JavaScript sections; no package installation |
| Deploy | GitHub Pages, `main` branch, repository root |

Edit the appropriate file in `src/sections/` and run `python build.py` to regenerate `src/game.js`. Keep the original model packing and versioned archives separate from future changes.

Three.js, its loader and meshoptimizer are MIT-licensed; the bundled source retains their notices. See the HTML comments for supplied-asset attributions.

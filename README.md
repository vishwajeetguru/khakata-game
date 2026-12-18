# Khakata GTA • V19 Prayer Update

[Play Khakata](https://vishwajeetguru.github.io/khakata-game/)

**V19 Prayer Update is the main build.** This repository follows the owner-supplied V19 archive instead of the later V25–V27 playtests. The V19 world, original models, lighting and player behavior remain the baseline for future changes. This public copy omits private imagery, bundled voice recordings and the jukebox music, as in the previous public editions.

- **WASD:** Move or drive. **M:** Map. **E:** Ride or exit. **Y:** Camera. **N:** Day/night. **Esc:** Settings.
- **Prayer:** Use **P** when the prayer prompt appears near a supported site. Outside prayer, the regular player model handles walk and run.
- **Browser:** Desktop WebGL 2 with hardware acceleration and `EXT_color_buffer_float` support. V19 does not include the newer builds' SDR fallback.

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

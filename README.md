# Khakata • V26 public playtest

Three.js browser game set in Khakata and Akola. Use a desktop browser with hardware acceleration and WebGL 2. Start in Automatic or Low graphics mode.

- **WASD**: move or drive. **M**: map. **E**: enter or leave a nearby ride. **I**: drive an eligible city vehicle. **Esc**: settings. **N**: day/night.
- **V26 public edition** uses original procedural characters, village transport, Akola buildings, trees and animals. The existing world, traffic routes and map remain in the game.
- The offline V25 archive is separate. No personal photographs, recordings, bundled jukebox tracks, or downloaded mesh payloads are distributed in this playtest.
- Shader quality and visual detail differ from the offline V25 build.

## Run and update

Run `python -m http.server 8765` in this folder and open `http://localhost:8765/`. Do not open `index.html` directly from the filesystem. When editing game logic, regenerate `src/game.js` with `python build.py`. The model generators are in `src/public-models.js` and `src/public-art.js`.

GitHub Pages serves the root of `main`. The playtest uses relative paths so it also works under the project URL prefix.

## Credits

Three.js and its GLTFLoader: © 2010–2023 Three.js authors, MIT. See `THIRD-PARTY-NOTICES.txt`. That license applies to Three.js and its loader, not to the Khakata game as a whole.

# Khakata • V27 Original Models Playtest

[V27 browser game](https://vishwajeetguru.github.io/khakata-game/)

V27 is based on Khakata V25, not the procedural-model V26 playtest. The original Veer, vehicles, city buildings, animals, gameplay, map, road layout, and V25 rendering are preserved. Private portrait and interior imagery, recorded voices, and bundled jukebox music are excluded from the public copy. Where that imagery appeared, neutral illustrations take its place. The supplied V25 archive is unchanged.

## Play

Use a desktop browser with hardware acceleration and WebGL 2. Start with Automatic or Low graphics. For local play, run `py -3 -m http.server 8765` on Windows or `python3 -m http.server 8765` on macOS/Linux from the folder with `index.html`. Open http://localhost:8765/. Touch controls are included; device performance varies.

| Input | Action |
| --- | --- |
| WASD | Move or drive |
| Shift | Run |
| Space | Jump on foot; brake when driving |
| E | Ride or exit |
| I / U | Drive / take passenger seat in eligible vehicles |
| M | Map and fast travel |
| N | Day/night |
| Esc | Settings |

## Tech stack

Three.js r160, WebGL 2, GLSL shaders, HTML/CSS, and vanilla JavaScript. The game uses custom player, traffic and collision logic, browser Web Audio, locally bundled assets, and a Web Worker for detailed lighting. The renderer falls back to Low (SDR) when float render targets are unavailable. There is no application server or database; hosting is via GitHub Pages.

## Development and deployment

Edit `src/sections/`, then regenerate `src/game.js` with `python build.py`. Model files are listed in `assets/manifest.json`. GitHub Pages serves the root of `main`. Wait for the Pages deployment to succeed before announcing a version.

## Credits

The playable world and the supplied model packs carry over from V25. Included third-party attributions are in the HTML comments. Three.js and GLTFLoader are MIT-licensed; that notice does not license the Khakata game or its model packs as a whole.

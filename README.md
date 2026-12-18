# Khakata • V26 Public Playtest

Khakata is a single-player, open-world 3D browser game set in a fictionalized version of Khakata village and Akola. Explore the village, farms and hill roads, then cross into the city on foot or in a vehicle.

**Build:** V26 public edition. It keeps the village and city layout, map and traffic routes, and replaces downloaded model payloads with original procedural characters, vehicles, buildings, vegetation and animals. The offline V25 edition is separate. No private photos, recordings or bundled jukebox music are included.

## Play

- **Online:** [GitHub Pages playtest](https://vishwajeetguru.github.io/khakata-game/). This URL serves the game once Pages is enabled and the deployment has finished. If it returns 404, use the local instructions below.
- **Requirements:** A desktop browser with WebGL 2 and hardware acceleration enabled. Start with **Automatic** or **Low** graphics. Touch controls are included; performance varies by device.

### Run locally

Clone the repo or download and extract it. From the folder containing `index.html`, run:

```sh
python -m http.server 8765
```

On Windows, `py -3 -m http.server 8765` also works if `python` is not on your PATH. On macOS or Linux, use `python3` if needed. Open [http://localhost:8765/](http://localhost:8765/). Use HTTP rather than double-clicking `index.html`, because the game loads local assets and configuration by URL.

## Controls

| Input | Action |
| --- | --- |
| `W` `A` `S` `D` | Move on foot; accelerate, reverse or steer when driving |
| Mouse / on-screen look joystick | Look around |
| `Shift` | Run |
| `Space` | Jump on foot or brake when driving |
| `E` | Ride or exit a nearby vehicle |
| `I` / `U` | Drive / take a passenger seat in an eligible vehicle |
| `M` | Open the map and choose a destination |
| `N` | Change day/night |
| `Esc` | Open settings |

Action prompts are context-sensitive. In touch mode, use the **Move** and **Look** joysticks and the action buttons.

## Current tech stack

| Area | In this build |
| --- | --- |
| UI | HTML5 and CSS3 for the loading screen, HUD, settings, map and touch interface |
| Game logic | Vanilla JavaScript. Custom movement, collision checks, traffic routes, NPC behavior and camera logic |
| Rendering | Locally bundled **Three.js r160**, **WebGL 2**, GLSL shaders and Canvas-generated textures |
| Graphics fallback | HDR-capable rendering when `EXT_color_buffer_float` is available; otherwise starts in **Low (SDR)** |
| Lighting | Preview lighting on startup, with the detailed terrain lighting bake off the main thread in a Web Worker |
| 3D assets | Procedural meshes and materials for the public edition. Character movement uses Three.js animation tracks |
| Audio | Browser Web Audio for generated game sounds. No music is bundled in the public edition |
| Build | Python 3 combines JavaScript sections in the order listed in `src/sections/order.json`. No npm install or bundler required |
| Hosting | Static GitHub Pages from `main` at the repository root. No backend, database, login or multiplayer service |

## Project layout

| Path | What to edit there |
| --- | --- |
| `index.html` | Page entry point and initial interface |
| `src/sections/` | World, player, vehicles, NPCs, rendering and game loop |
| `src/game.js` | Generated game bundle; edit the sections instead |
| `src/public-models.js` / `src/public-art.js` | Public-edition meshes and generated textures |
| `src/mobile.js` | Touch joysticks and action buttons |
| `src/v24-light-worker.js` | Background lighting computation |
| `assets/` | Map route data, game configuration and splash artwork |

After editing `src/sections/`, regenerate the bundle with `python build.py` (or `py -3 build.py` / `python3 build.py`). Restart or refresh the local page to test the result. The browser uses relative paths so the build also works under the `/khakata-game/` Pages path.

## Deploy on GitHub Pages

In the repo, go to **Settings → Pages → Build and deployment**. Select **Deploy from a branch**, choose `main` and `/(root)`, then save. Check the Pages deployment in **Actions** before sharing the public link. Commit the regenerated `src/game.js` along with any source-section changes.

## Credits

Three.js and its GLTFLoader are MIT-licensed. See [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt). That notice covers the Three.js code and loader, not the Khakata game as a whole.

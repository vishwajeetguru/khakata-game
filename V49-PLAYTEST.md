# V49 Stable Start

[Open KHAKATA](https://vishwajeetguru.github.io/khakata-game/?v=V49-Stable-Start) in Safari or Chrome. This update does not reset your game or controls layout.

1. Open in portrait. The rotation screen is lightweight: the world and WebGL do not initialize yet. Rotate once, leave the phone sideways, and wait for one load to complete.
2. Move the left joystick at the village gate. Rotate to portrait and back once; the page should not navigate or start a second load.
3. If the browser reports “Can’t open this page,” open [Startup diagnostics](https://vishwajeetguru.github.io/khakata-game/?v=V49-Stable-Start&debug=1) in the **same browser**. This page does not load the 3D world. Tap **Copy report** and share the text. If clipboard access is blocked, copy from the report box or send a screenshot. Browsers that discard storage may not retain the interrupted run.
4. You can also try [Mobile Safe mode](https://vishwajeetguru.github.io/khakata-game/?v=V49-Stable-Start&graphics=mobile-safe) manually. No automatic reload occurs on the mobile startup path.
5. Diagnostics are also available in **Settings → Controls → Startup diagnostics** after the game opens. Reports are stored locally; nothing is uploaded automatically.

V49 defers all world loading until landscape is stable, prevents transient mobile viewport sizes from reallocating framebuffer targets, and serves a 2.36 MB compressed legacy player rig to supported browsers. The mesh, skeleton and all 40 animation clips are unchanged; mobile textures are smaller. Desktop still uses the original rig.

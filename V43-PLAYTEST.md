# V43 Athletic Rig

V43 builds on the released V42 Fire Control system. There is no player upload, account or external asset request at runtime.

1. Start the game and choose third person. Walk, sprint, jump and strafe. The new player wears a dark-red tee and blue jeans. The GLB loads in the background; the existing rig is the fallback.
2. In first person, select Hands (1). Click for alternating jab/cross, hold right mouse to block, and Shift-click for the hook. On touch, turn on Guard and press Punch to hook. The first-person body and head do not draw over the overlay.
3. Equip a firearm and toggle first/third person. Hold RMB to aim: in FPS the sight markers line up; in TPS the camera moves over the shoulder. Check reload, swap and visibility against a dark scene.
4. Hold Fire with the rifle in Auto, use B to cycle Burst/Semi, and use R or the touch Reload button. Existing ammo counts persist. Tapri stock and backpack persistence follow V42.
5. Approach the Shivaji/Ambedkar monuments or a designated worship site. Nearby, aim and firing are locked and the selected weapon is holstered. Leave the area and press Fire again; an old held trigger does not restart.
6. Check boarding and the prayer/emote actions: these keep their existing authored rigs, positions and animations.

## Bundled asset

`assets/models/player.glb` was generated from the Ara 3D Gen Athletic man preset with a South Asian-inspired appearance, casual clothes, and the Low export. It was optimized to 5,790 triangles across all meshes, with an articulated body, fingers, `WeaponR` under `RightHand`, and 23 animation clips. Three.js loads the compressed asset through the game's existing GLTFLoader and Meshopt decoder, and blends supported states with AnimationMixer. Weapon props are separate game meshes, not permanently baked onto the character.

Sources: [Ara 3D Gen](https://ara3dgen.com/), [Ara CLI v0.30.0](https://www.npmjs.com/package/ara3d/v/0.30.0), [upstream licensing and asset credits](https://github.com/olatunde85/3d-gen/blob/main/scripts/ASSETS_LICENSE.txt). The character builder uses the CC0 MakeHuman base; see upstream credits for the included movement data and components.

The data used in this project was obtained from [mocap.cs.cmu.edu](http://mocap.cs.cmu.edu). The database was created with funding from NSF EIA-0196217. The [export settings](tools/v43-player.ara.json) are included for future edits.

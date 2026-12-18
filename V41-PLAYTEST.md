# V41 · First Person

- [V41 game](https://vishwajeetguru.github.io/khakata-game/?v=V41-First-Person)
- [Pinned V40 browser build](https://vishwajeetguru.github.io/khakata-game/versions/v40/). Both URLs share browser saves; use separate profiles to compare without changing your usual save.

## Playtest

1. On foot press **C** for first person, **1** for Unarmed. Check both connected sleeves and clenched fists. Left click alternates jab/cross; hold right click for guard. The punch contacts only near its animation peak. **Punch** and **Block** are available on touch.
2. With the school backpack, collect at a **Paan Tapri** with **X**. If newly collected, the four starters occupy free favorite slots in order. Existing custom slots are kept; open **I** to assign favorites. Weapons and ammo are fictional gameplay items.
3. Select **2/3/4/5**. Check the model dips on swap. Hold right click for centered ADS. The floating reticle hides at full first-person ADS; release to widen the view. In third person the camera moves to the shoulder and keeps a circular reticle.
4. Click to fire. The loaded count changes while reserve is unchanged. **R**, or the mobile **Reload** button, transfers reserve after the animation. Out of reserve, refill the selected gear at a tapri. Drawing, firing and reloading don't change the backpack capacity or reset the world.
5. Stand near a wall, then switch to DSLR with **M**. The first-person rig should not disappear into the wall or appear in the DSLR preview. The in-game hit trace still respects scene and vehicle cover.

## Integration

Changes are in `src/sections/13aa-fp-viewmodel.js` (display only), `13ab-combat-loadout.js` (game-state/UI bridge), `13zzz-boxing.js` (input/contact), and `src/v41-loadout.css`. `14-main-loop.js` renders the viewmodel overlay after the world frame and clears only depth. Run `python3 build.py` after source-section edits.

- **Model swap:** Load a compatible licensed GLB normally. Call `window.kh41FP.registerAsset(id, gltf.scene, {sightY, flashZ})`. These optional coordinates are cosmetic local viewmodel anchors. The supplied visual model should point toward local negative Z and use the same grip origin. Existing collision uses world actor capsules, never the viewmodel.
- **Hand GLBs:** Replace the procedural output of the local `hand(parent, sign, fist)` factory in `13aa-fp-viewmodel.js` with a preloaded hand/sleeve group in the same wrist-local space. Return one attached group per side and per grip/fist pose. For skinned assets, clone the skeleton as well as the mesh; the animation loop continues to pose the left/right pivot groups.
- **Audio:** `kh28Tone`/the existing arcade audio event in `13j-combat.js` fires on an accepted action. Connect project-owned audio there, not in the render loop. No real-world firearm data or external asset downloads are required.
- **NPC collision:** The existing `kh28Targets`, `kh31ReticleTarget`, `kh28Cover` and `kh28Damage` interfaces own fictional game contacts. Keep replacement NPC geometry on the world scene; the display-only camera must not affect collisions.

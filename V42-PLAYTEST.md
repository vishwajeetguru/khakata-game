# V42 · Fire Control

[Play V42](https://vishwajeetguru.github.io/khakata-game/?v=V42-Fire-Control). Use a fresh private window for the starter test. Existing saves retain their current counts.

1. **Starter gear:** Bring the school backpack to a Paan Tapri and press **X**. On a fresh save the rifle's HUD should show **24 / 24**. Existing gear does not reset; refills still cap total pistol/rifle/katta/shotgun ammo at **100 / 150 / 35 / 65**.
2. **Fire modes:** Equip the rifle. Hold **LMB**, **9**, or touch **Use item** in Auto. Releasing stops further Auto shots. **B** cycles **Auto → Burst → Semi** on desktop. In Burst, one tap completes up to three shots even after release. In Semi, holding gives one shot. The pistol can also toggle Semi/Burst. **B** remains the horn in vehicles.
3. **Mouse chords / swap:** With LMB held, press RMB to aim; try RMB first and then LMB as well. Swap directly between owned firearms with the aim button still held: ADS should stay on, firing should require a fresh press. Release RMB to leave ADS. Open inventory, blur the game or cancel touch while firing: it should not continue in the background.
4. **Ammo integrity:** Fire a partial magazine and press **R** (or touch **Reload**). With an empty magazine and reserve, try to fire to begin auto-reload. Drop or stash a partly loaded firearm and pick it back up: loaded and reserve counts should be unchanged. Switching during reload cancels it.
5. **Effects / regression:** Listen to all four original synthesized game voices; compare brief muzzle flashes in first and third person. The new shotgun distributes one fictional shot over seven short-spread rays, aggregated once per target. Press **1** and test jab, cross and guard: Slot 1 is unchanged.

## Source
- `13j-combat.js`: separate utility/firearm cooldowns; mouse and keyboard trigger routing; single dispatch per hit target.
- `13ab-combat-loadout.js`: weapon profiles, trigger scheduler, mode changes, reload state and magazine retention.
- `13m-backpack.js` and `mobile.js`: direct firearm-swap ADS and touch press/release. Existing **R** routing in `13e-player-activities.js` already delegates to the reload controller and remains unchanged.
- `13ac-shot-presentation.js` and `14-main-loop.js`: game-only synthesized audio and a cosmetic third-person flash. FPS effects still use the existing V41 overlay.
- Run `python3 build.py` after applying the source patch to V41 (`a63a16c`); `src/game.js` is generated.

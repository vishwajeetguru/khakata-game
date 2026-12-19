# KHAKATA V55: Roadside launch trial

[Open V55 on GitHub Pages](https://vishwajeetguru.github.io/khakata-game/?v=V55-Roadside-Preview)

1. Open in a new private window for the first test. Start beside the road outside the gate, walk into the village, and look around. The gate and road should already be there; distant trees fill in. No second reload.
2. On foot in third person, press **G** to send the eagle away and **G** again to call it. **Q** enters Eagle View; **Q** returns. In **Settings → World & Weather**, turn Eagle Companion **Off** and confirm that **Q** still works.
3. Go to Akola once by road and once using a map destination. Nearby vehicles and NPCs can briefly have simpler visuals before the detailed assets load. The actors, collisions, and seats should keep working while the detailed visuals replace them in place.
4. Try a short vehicle ride, open and close settings, and use the map. On iPhone Safari, open in a new tab, rotate to landscape, walk, and stay in the game for at least 30 seconds. Physical iPhone stability remains unverified.

The build uses the original [Harpy eagle by Animundo](https://animundo.app/en-us/animals/harpy_eagle/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The game adapts its runtime pose, scale, and eye camera.

Local mobile-profile Chromium test, both High SDR: 175 → 102 startup requests; 2,792 → 2,405 first-world-frame draw calls; 6,837,575 → 5,232,128 submitted triangles. Tests are not a guarantee of FPS or load time on a physical device.

Rollback baseline: V54 `295418381d5738e53251a458ba06bc0c6cb01946`. Revert the V55 release commit, not the branch history.

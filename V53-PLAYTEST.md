# KHAKATA V53: Stable launch

[Play on GitHub Pages](https://vishwajeetguru.github.io/khakata-game/?v=V53-Stable-Launch&graphics=high)

1. Open the URL directly in Safari or Chrome. On a phone, rotate to landscape. The game does not load the 3D world in portrait.
2. The landscape boot should show the loading screen once, then the village gate. Wait briefly and check that walking and looking respond. Rotate to portrait and back; the existing session should resume.
3. Open the gear menu and then **Graphics & camera**. iPhone uses **High (SDR)**; desktop can use **High (HDR)** where supported. Close with **× Close**.
4. If the previous launch was interrupted and the browser retained the tab’s session state, the loading screen presents a retry instead of automatically repeating the 3D startup. **Continue with High Graphics** retries the launch. **Try Mobile Safe mode** is an explicit fallback, not an automatic switch. No diagnostic overlay or telemetry is added.
5. On mobile, the scooter dashboard loads the first time you ride a scooter in first person. The motorcycle’s 3D cockpit and the regular bus model are unchanged.

## What changed

Mobile static geometry uses smaller GPU buffers without changing mesh positions, topology, UVs, the world map, or saved game data. Mobile signs use smaller canvases, iOS starts with the already-scaled sky texture, and a duplicate standby bus and unused bike photograph are not part of the iOS startup downloads. The mobile scooter cockpit is loaded only when needed.

Desktop and test saves remain separate from the startup retry marker, which is stored only for the current tab.

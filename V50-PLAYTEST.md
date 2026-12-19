# V50 High Graphics and Settings Close

[Open KHAKATA V50](https://vishwajeetguru.github.io/khakata-game/?v=V50-High-Graphics).

1. At the village gate, the startup **Graphics** badge shows the active profile. Tap it, or open **Settings → Graphics & camera**. The **Active graphics** row distinguishes High HDR from High SDR.
2. Open **Settings → Controls**, scroll down, then tap **× Close** at the top right. Gameplay resumes without reloading. The same close button works in the mobile layout editor and on desktop; desktop **Esc** also still closes Settings.
3. New sessions default to High on suitable graphics contexts. Mobile HDR checks the actual framebuffer at a capped starting resolution. It keeps the V49 landscape gate, lightweight assets and no automatic reload. If HDR allocation or the first HDR draw fails without losing the browser process, the game switches to High SDR in the same page. A recent interrupted HDR start also pauses HDR attempts on that device.
4. Selecting a preset in Settings remembers it; [Mobile Safe mode](https://vishwajeetguru.github.io/khakata-game/?v=V50-High-Graphics&graphics=mobile-safe) remains separate and intentionally starts Low SDR. The screen output is tone-mapped; HDR refers to scene rendering precision, not a requirement for an HDR display.

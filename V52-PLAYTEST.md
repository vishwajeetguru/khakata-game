# V52 Mobile Performance

[Open the mobile High build](https://vishwajeetguru.github.io/khakata-game/?v=V52-Mobile-Performance&graphics=high).

On iPhone, rotate into landscape and wait for the first frame. Move away from the gate, open Settings, confirm **Active graphics → High (SDR)** and tap **× Close**. No reset, download, or diagnostic screen is required.

V51's High preset ran a second render of the village into a 2048 × 2048 shadow target even with HDR disabled. This work is now desktop-only. Mobile keeps its contact shadows, uses a shorter screen shader, and stays at a fixed start resolution on iOS. Large texture decodes on iOS are staggered rather than launched together.

[Mobile Safe mode](https://vishwajeetguru.github.io/khakata-game/?v=V52-Mobile-Performance&graphics=mobile-safe) remains available as a separate fallback. A browser that still terminates the page may have a different device- or browser-specific limit.

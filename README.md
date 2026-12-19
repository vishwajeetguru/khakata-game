# Khakata GTA • V60 Hill Bazaar & Pass-By Audio

[Play Khakata](https://vishwajeetguru.github.io/khakata-game/) · [V60 playtest](V60-PLAYTEST.md) · [V59 playtest](V59-PLAYTEST.md) · [V58 playtest](V58-PLAYTEST.md) · [V57 playtest](V57-PLAYTEST.md) · [V56 playtest](V56-PLAYTEST.md) · [V55 playtest](V55-PLAYTEST.md) · [V54 playtest](V54-PLAYTEST.md) · [V53 mobile notes](V53-PLAYTEST.md)

**V20 Roadbook** continues directly from the owner-supplied V19 Prayer Update. The current build continues that same release line. The V19 world, original models, lighting and player behavior remain the baseline for future changes. This public copy omits private imagery, private recordings and the jukebox music, as in the previous public editions.

- **WASD:** Move or drive. **M:** DSLR Photo Mode. **Shift+M:** Map. **E:** Drive or exit. **U:** Ride as passenger. **Shift:** Driver boost. **C:** Camera. **Y:** Rain. **N:** Day/night. **Esc:** Settings.
- **Prayer:** Use **P** when the prayer prompt appears near a supported site. Outside prayer, the regular player model handles walk and run.
- **Browser:** Desktop WebGL 2 with hardware acceleration. If `EXT_color_buffer_float` is unavailable, the game uses Low (SDR).

## V60 update

- Nearby villagers and vendors speak without an extra dialogue button. A walking NPC asks for room only after the player actually obstructs the forward path.
- The summit road, waterside barrier and market plaza are reorganized around the Mahadev shrine. Village-style trees replace conifers on the summit.
- Vehicle entry and service actions still use their controls; pre-existing action sounds such as the photo shutter are not ambient sounds.

## V59 update

- Local Hindi and Marathi lines for Akola and village conversations, Home, the tea and produce vendors, and all five Hill Mandir stalls.
- Distinct vehicle horns, bicycle and school bells, door knock, animal and weather cues, radio tuning, backpack pickup, and optional schoolyard cricket.
- New voice files load only when used. No new startup audio downloads. Public audio provenance is in [V59 audio credits](assets/audio/v59/CREDITS.md).

## V58 update

- Hill Mandir Bazaar: five stationary stalls, a walking route for devotees, and auto/taxi drop-offs at a separate summit bay.
- The existing bus-stand snack stall, roaming produce vendor and Buddha Vihar panipuri cart are unchanged.
- Marketplace art and local characters are created near the summit, with no additional asset requests during startup.

## V56 update

- Restores the original mouse/touch-look movement from before V40. Removes GTA-style automatic follow; F2 Face View remains available separately.
- Uses the supplied Asim3d eagle rig with newly painted vertex colors, folded-wing perch and flight animation. The model is loaded after startup.

## V46 update

- Original in-game prop art and first-person grip poses; existing controls and combat rules are unchanged.
- [V46 visual playtest](V46-PLAYTEST.md).

## V45 update

- **Esc → Controls → Cheat codes** applies a chosen test action directly.
- **Turn off & return to normal game** discards temporary test progress without changing the normal save.
- [V45 Controls playtest](V45-PLAYTEST.md).

## V44 update

- Updated vehicle dismount clearance and seated auto character continuity.
- GTA-style Follow is the fresh-profile default; F2 offers an on-foot face view without steering.
- Added a dedicated temporary test session and [V44 test checklist](V44-PLAYTEST.md).

## V43 update

- Bundled, optimized Ara Athletic Man GLB with an articulated game skeleton and hand socket. No downloads or runtime Ara connection required.
- Refined first-person hands, four original game prop silhouettes, and on-foot third-person animation.
- [V43 playtest and asset credits](V43-PLAYTEST.md).

## V42 update
- Rifle starts in Auto; **B** cycles Burst and Semi. Pistol can toggle Semi and Burst. Holding **left mouse**, **9** or the touch Fire button repeats only in Auto.
- Empty magazines begin a reload when reserve is available. **R** still tops up a partial magazine; moving a weapon between backpack, ground and storage preserves its loaded rounds.
- Four original synthesized game sounds, short first- and third-person flashes, and a multi-ray shotgun effect. Slot 1 boxing and existing Tapri refill caps are unchanged.
- [V42 playtest and integration notes](V42-PLAYTEST.md).

## V41 update
- The first-person overlay keeps its own camera and depth buffer. Original beveled game models and two connected sleeves and hands replace old silhouettes.
- **1** selects hands: left click alternates jab/cross; right click holds guard. **2–5** are favorites, with new close-range gear found at Paan Tapri. **R** reloads while equipped; ammo is finite and the HUD shows loaded and reserve separately.
- Smooth first-person ADS, subtle fire and reload animation, and third-person shoulder framing remain distinct. Touch has Punch/Block and an explicit Reload control.
- [V41 test and source integration notes](V41-PLAYTEST.md). Try the [pinned V40 browser build](https://vishwajeetguru.github.io/khakata-game/versions/v40/) separately.

## V40 update
- Both Paan Tapris and the uncollected school backpack share one world-space yellow beacon: a glowing floor ring, a see-through column, and a top ring.
- **Settings → Graphics & Camera → Third-person movement camera** lets you keep **Manual** or choose **GTA-style Follow** for keyboard and touch. It applies to third-person walking, not aiming, vehicles, DSLR, or first person.
- Original arcade-style red hit effects and a growing, temporary ground mark for defeated NPCs. Turning Impact effects off removes red marks and uses neutral sparks.
- [V40 step-by-step playtest](V40-PLAYTEST.md).

## V39 update
- Auto passengers can choose a nearby stop and use a shorter route on the village road network, with faster travel on clear stretches.
- NPC traffic can pass obstructions when there's room or take a checked connected detour. Vehicles still yield at lights, stops, and crossings and wait when no space is safe.
- Pickup, passenger, feedback, and exit prompts share a HUD style. Two in-world gold markers identify the existing Paan Tapri shops.
- [V39 step-by-step playtest](V39-PLAYTEST.md).

## V38 update
- Swept vehicle footprints prevent side and crossing overlaps while allowing vehicles to back out of existing contact.
- A stopped vehicle shows a dedicated **E · Get out** action. Touch has a matching exit button.
- Eligible seated NPCs leave and flee on the first clear in-game hit. Normal health applies once they're outside.
- [V38 step-by-step playtest](V38-PLAYTEST.md).

## V37 update
- Passengers pick a reachable map destination and ride along the driver's existing route to a checked drop-off.
- The original NPC steps out for an occupied driver seat and does not reappear in the vehicle during the same session.
- Transparent auto windshield with a clearer first-person passenger view.
- First-person ready/aim, smooth third-person shoulder aim, and a cosmetic pistol beam.
- [V37 step-by-step playtest](V37-PLAYTEST.md).

## V36 update
- Starter pistol and rifle are collected once at the two existing Paan Tapri shops, not from boxes beside the gate. Ammo refills remain available at both. Shop pins show an equipment icon, and a first-time visitor without a bag gets a School hint.
- **F** rings the school bell; **X** collects the backpack and other pickups. **E** drives or exits and **U** boards a passenger seat where supported. Shift adds forward speed to player-driven motor vehicles.
- Autos have a speed-responsive synthesized engine loop and subtle tailpipe wisps.
- [V36 step-by-step playtest](V36-PLAYTEST.md).

## V35 update
- Three-panel backpack with equipped gear, filterable item cards, and item details. Desktop and touch share the same saved inventory.
- Quick-slot assignment, equip/unequip, drop, and Home storage are retained. Drop all requires confirmation.
- [V35 step-by-step playtest](V35-PLAYTEST.md).

## V34 update
- Automatic compatible restart for detected startup rendering failures. Low, Automatic and High are distinct resolution presets in SDR.
- Paan Tapri has a nearby **X · Collect ammo** hint and touch action.
- Red impact effects default on for new profiles; a defeated NPC leaves a temporary stylized mark. Existing off preferences are respected.
- [V34 step-by-step playtest](V34-PLAYTEST.md).

## V33 update
- The two existing paan shops refill equipped ammo. Four cosmetic accessories were retired without resetting other clothing.
- The five selected gameplay sounds are included. No local sound pack is required.
- [V33 step-by-step playtest](V33-PLAYTEST.md).

## V32 update (historical)
- One Village Gate supply stop, capped pistol/rifle refills, and four numbered favorites beside the unarmed slot.
- Context-sensitive loadout, HP and stamina bars, and raincoat sleeves that follow the original rig.
- The Audio menu can import the owner's optional sound pack locally. At that point, the audio files had not been included in the public release.
- [V32 step-by-step playtest](V32-PLAYTEST.md).

## V31 update
- The transparent hood and sleeves now join a continuous coat shell that drapes outside the new slim elastic-cord backpack.
- Backpack straps move with the avatar's pose; inventory and favorites carry forward.
- Revised fictional two-hand item gestures, run-to-aim blend and crosshair hit checks.
- [V31 step-by-step playtest](V31-PLAYTEST.md).

## V30 update
- First-person 3D DSLR and hands, with breathing, walking sway and shutter motion.
- Glass viewfinder, real 24–105 mm projection presets, exposure compensation, depth-based focus, rolling spirit level, lens filters and separate Free Lens.
- Clean PNG screenshots, browser-dependent silent video and stitched three-view panoramas. No HUD or DSLR geometry is included in exports.
- [V30 step-by-step playtest](V30-PLAYTEST.md).

## V29 update
- Find the animated backpack inside Seth Bansidhar Vidyalaya. Use it to assign quick slots, drop and recover gear, or store gear at Home.
- **1–4** selects a favorite, **0** selects hands, **Tab** opens the equipment wheel, and mouse wheel cycles gear on foot. The backpack and equipment-wheel icons support touch.
- Transparent hooded rainwear overlays the original clothes. Movement distinguishes small steps from the practice vault.
- Updated fictional props, game cues and NPC reactions. Red particles are optional and off by default.
- [V29 step-by-step playtest](V29-PLAYTEST.md).

## V28 update
- Responsive two-page Action Wheel, persistent camera settings, slope-aware feet and distinct running/standing landings.
- Narrow-lane yielding, space between boarding passengers, a longer fitted rain shell and subtle gamcha movement.
- Photo orbit, zoom and clean HUD mode. Seven hidden equipment caches, arcade aiming and an on-screen loadout.
- [V28 test steps](V28-PLAYTEST.md).

## V27 update
- [Step-by-step player fixes test](PLAYER-PLAYTEST.md).
- Keeps the original player model and saved profile settings. The default name is **VISHWAJWET**.
- Removes the optional Village Errands objectives while keeping shops, buses and the existing world.
- The chase camera adjusts around obstacles and avoids the player during the vault.
- Road-vehicle footprints prevent walking through autos and traffic. Use **F** to choose Passenger or Driver where supported, and **F** to get out once stopped and beside clear ground.
- Audio distinguishes autos and buses, including a separate auto horn. A camera HUD icon opens Photo Mode; scroll to zoom.
- Nearby pedestrians leave more space. Gamcha and rainwear follow the original skinned model.

## V26 update
- Player Edition retains the original model. The default name is **VISHWAJWET** and can be changed in **Avatar**.
- Includes progressive walk/jog/sprint, analog touch movement, jump/landing, a practice vault, camera clearance, vehicle entry/contact poses, and safe exits.
- Added focused actions, weatherwear, sound/splash feedback, safe return, photo poses and opt-in stamina.
- [Step-by-step player playtest](PLAYER-PLAYTEST.md).

## V25 update
- Wet-road reflections use a smaller buffer at bounded refresh intervals. Reflection failures no longer stop the game loop. If the browser restores a temporarily lost graphics context, the game resumes at the current position with lighter graphics.
- The fullscreen atlas fills its view while zooming. In **Activities**, select one of the three drain pins and use **Visit place** to go to a safe roadside viewpoint.

## V24 update
- Rain is visible immediately. Roads start darkening after 3.5 seconds and gradually collect water; the manual Wet / dry road switch stays instant.
- Omitted the wire segments directly over Shivaji Maharaj's statue while keeping the poles and the rest of the street network.
- Two short trial drains feed an underground collector with a visible river outfall. Toggle them in Esc → World & Weather → Village drains (trial).
- The village map shows surrounding terrain beyond the playable boundary. The decorative terrain does not change routes or destinations.

## V23 update
- The BEST bus has an oriented collider sized to its body, including at turns. Walking up to the bus still allows boarding, and stepping out checks for a clear place.
- The map uses the existing village and city geometry with a cleaner header, no search bar or Village/City buttons, and an icon-only close action.
- Phones start in Low Graphics automatically to reduce graphics memory. On desktop, add `?graphics=low` for the same fallback profile.
- The browser tab and home-screen shortcut now use Khakata icons.

## V22 UI update
- **Mobile only:** touch movement, camera and action icons; no on-screen gamepad on desktop. Phone, sound, Eagle View and Settings remain available as HUD icons.
- **Atlas:** aerial-style cartography from the existing world geometry and destinations. Search, waypoint and fast travel use the original game coordinates. The world itself is unchanged.
- **Pause:** fullscreen atlas colors, custom controls instead of browser dropdowns, keyboard arrow navigation, Enter to select and Esc to resume. Screen controls adapt to phone orientation.
- **Loading:** original text-free ghat render, live HTML title, right-aligned percentage and tips without a card.

## V21 update
- Eagle View (Q) lifts from the current camera into the existing overview. It uses a bounded aerial rendering buffer without changing ground graphics quality, with immediate takeoff feedback while the current view stays visible. Q returns to the original position.
- Loading uses the supplied Khakata cover with a right-side stage percentage and game tips.
- Phone, sound, Eagle View and Settings use labeled icons; the city and village map remains on the radar. The game clock and pause menu show 12-hour time with AM/PM.

## V20 fixes
- **V19-01 · Graphics startup:** WebGL 2 can start without floating-point render targets. Devices without WebGL 2 get a clear error and Reload action.
- **V19-02 · Bus loading:** An unavailable detailed bus asset no longer blocks the world. The supplied backup bus is used where possible.
- **V19-03 · Fast travel:** The game checks for a safe destination before moving the player. If no safe arrival is available, the player stays where they are.
- **V19-04 · Startup:** The original detailed lighting calculation runs in a Web Worker after the first playable frame. The loading route reflects real startup stages; the keyboard tips can be browsed while the game loads.
- **Pause menu:** The Roadbook layout keeps graphics, camera, weather, controls, sound, avatar and field-guide settings organized in tabs.

All V19 game assets, including the original prayer model, are unchanged. The new SVG is menu artwork only.

## Run and develop

From the repository root, run `py -3 -m http.server 8765` on Windows or `python3 -m http.server 8765` on macOS/Linux, then open http://localhost:8765/. The prayer model is loaded over HTTP, so don't open the page directly with `file://`.

| Area | V19 stack |
| --- | --- |
| Graphics | Bundled Three.js r160, WebGL 2, GLSL shaders |
| Application | HTML, CSS and vanilla JavaScript |
| Models and animation | Embedded model packs, a separate glTF/GLB prayer model, Meshopt decoding and Three.js animation |
| Build | Python 3 assembles the JavaScript sections; no package installation |
| Deploy | GitHub Pages, `main` branch, repository root |

Edit the appropriate file in `src/sections/` and run `python build.py` to regenerate `src/game.js`. Keep the original model packing and versioned archives separate from future changes.

Three.js, its loader and meshoptimizer are MIT-licensed; the bundled source retains their notices. See the HTML comments for supplied-asset attributions.

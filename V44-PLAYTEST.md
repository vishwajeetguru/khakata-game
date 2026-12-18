# V44 Playtest

Normal game: `?v=V44-Playtest`. Temporary QA session: `?v=V44-Playtest&test=1`.
The QA session starts fresh. Its separate save exists for the open tab only. Refresh clears it; normal game data is not read or written.

## Test commands

In the QA session, stand outdoors on foot and open **TEST · Cheats**, or press **Shift+K**. Type a code, press Enter, then return to the game. The dialog also offers shortcut buttons.

| Code | Result |
|---|---|
| `KHAGUNS` | Backpack, all four in-game firearms and two magazines worth of game ammo for each. |
| `KHAPISTOL`, `KHARIFLE`, `KHAKATTA`, `KHASHOTGUN` | One selected in-game item and its test ammo. |
| `KHAAUTO` | Brings an available parked auto to a clear spot nearby. E drives; U rides if the auto has a driver. |
| `KHABIKE`, `KHASCOOT`, `KHACYCLE` | Bring the named two-wheeler nearby when there is room. |
| `KHABUS`, `KHACAR` | Take the player near an existing bus or city car, rather than resetting traffic routes. Wait for it to stop. |

Test gear respects the protected landmark holster lock. Vehicle commands refuse when no safe spot exists. The ability to use cheats is not saved to normal mode.

## Core regression route

Camera: fresh profiles use **GTA-style Follow**. The old Manual option remains under **Esc → Graphics & Camera → Third-person movement camera**. While on foot in third person, **F2** or **Face view** swings the camera around to the front without steering the player. Use F2 again to return. Face view clears when aiming, mounting a vehicle or changing out of third person.


1. On open ground, bring a test auto. Use **E** for Driver. Check that the third-person outfit stays the same on the seat, and use First Person in the camera settings to check the in-cab view.
2. Drive slowly. **E** should not eject the player while moving. Brake with **Space**, then **E**. Try it near a wall: the player should use a clear side or stay in the auto if neither exit works. The backpack stays visible on foot; it is hidden inside the auto to avoid intersecting the seat.
3. Bring an auto with an available driver for **U** Passenger. Use **M** while aboard to pick a map destination and Ride here. The original route logic is unchanged.
4. In the normal game, confirm there is no **TEST · Cheats** control. Return to test mode, issue KHAGUNS, then reload the page; the test inventory resets.

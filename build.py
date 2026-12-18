from pathlib import Path
import json
r=Path(__file__).resolve().parent
parts=json.loads((r/"src/sections/order.json").read_text())
(r/"src/game.js").write_text("".join((r/p).read_text() for p in parts))
print("Rebuilt src/game.js")

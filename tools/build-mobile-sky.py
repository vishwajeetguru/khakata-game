"""Generate the iOS sky from the original log-radiance panorama (requires Pillow)."""
import base64
from io import BytesIO
from pathlib import Path
import re

from PIL import Image

textures = Path(__file__).resolve().parents[1] / "assets/models/textures"
source = (textures / "payload-003.js").read_text()
encoded = re.search(r"base64,([A-Za-z0-9+/=]+)", source).group(1)
with Image.open(BytesIO(base64.b64decode(encoded))) as original:
    sky = original.convert("RGB").resize((512, 256), Image.Resampling.BOX)
out = BytesIO()
sky.save(out, format="WEBP", lossless=True, method=6)
data = base64.b64encode(out.getvalue()).decode("ascii")
(textures / "payload-003-mobile.js").write_text(
    'window.KHAssets["textures/payload-003"]="data:image/webp;base64,' + data + '";\n'
)

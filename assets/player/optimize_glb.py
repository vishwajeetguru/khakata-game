"""Resize embedded GLB textures while preserving geometry, rig and clips."""
import io
import json
import struct
import sys
from pathlib import Path
from PIL import Image

source, destination = map(Path, sys.argv[1:3])
raw = source.read_bytes()
length = struct.unpack_from("<I", raw, 12)[0]
doc = json.loads(raw[20:20 + length])
binary = raw[28 + length:]
images = {image["bufferView"]: image for image in doc.get("images", [])}
data = bytearray()
for i, view in enumerate(doc["bufferViews"]):
    offset = view.get("byteOffset", 0)
    chunk = binary[offset:offset + view["byteLength"]]
    if i in images:
        image = Image.open(io.BytesIO(chunk))
        image.thumbnail((1024, 1024), Image.Resampling.LANCZOS)
        output = io.BytesIO()
        if image.mode in ("RGBA", "LA") or "transparency" in image.info:
            image.convert("RGBA").save(output, "PNG", optimize=True)
            images[i]["mimeType"] = "image/png"
        else:
            image.convert("RGB").save(output, "JPEG", quality=94, subsampling=0)
            images[i]["mimeType"] = "image/jpeg"
        chunk = output.getvalue()
    data.extend(b"\0" * (-len(data) % 4))
    view["byteOffset"], view["byteLength"] = len(data), len(chunk)
    data.extend(chunk)
data.extend(b"\0" * (-len(data) % 4))
doc["buffers"][0]["byteLength"] = len(data)
j = json.dumps(doc, separators=(",", ":")).encode()
j += b" " * (-len(j) % 4)
destination.write_bytes(struct.pack("<4sII", b"glTF", 2, 28 + len(j) + len(data))
                        + struct.pack("<I4s", len(j), b"JSON") + j
                        + struct.pack("<I4s", len(data), b"BIN\0") + data)

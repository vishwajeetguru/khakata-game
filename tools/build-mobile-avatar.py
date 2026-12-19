"""Build the mobile legacy rig; keep geometry, skeleton and all animation bytes unchanged.
Run from repository root with Pillow (WebP support). Output is split for static hosting.
"""
import json,base64,re,io,gzip,struct
from pathlib import Path
from PIL import Image
root=Path('assets/models/player')
j=json.loads(base64.b64decode(re.search(r'="([^"]+)"',(root/'veer-gltf.js').read_text())[1]))
b=base64.b64decode(''.join(re.search(r'\.push\("([^"]+)"\)',p.read_text())[1] for p in sorted(root.glob('*part*'))))
used={j['textures'][p['pbrMetallicRoughness']['baseColorTexture']['index']]['source'] for p in j['materials'] if 'baseColorTexture' in p.get('pbrMetallicRoughness',{})}
imgidx={im['bufferView']:i for i,im in enumerate(j['images'])}
views=j['bufferViews'];data=bytearray();ranges={}
for i,v in enumerate(views):
 raw=b[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
 if i in imgidx:
  im=j['images'][imgidx[i]]
  if imgidx[i] in used:
   a=Image.open(io.BytesIO(raw));a.thumbnail((384,384),Image.Resampling.LANCZOS)
  else: a=Image.new('RGBA',(1,1),(128,128,255,255))
  buf=io.BytesIO();a.save(buf,format='WEBP',quality=83,method=6)
  raw=buf.getvalue();im['mimeType']='image/webp'
 if raw not in ranges:
  data.extend(b'\0'*(-len(data)%4));ranges[raw]=len(data);data.extend(raw)
 v['byteOffset']=ranges[raw];v['byteLength']=len(raw)
j['buffers'][0]['byteLength']=len(data)
s=json.dumps(j,separators=(',',':')).encode()
out=struct.pack('<I',len(s))+s+data
packed=gzip.compress(out,9,mtime=0)
for i,start in enumerate(range(0,len(packed),620000)):
 (root/f'veer-mobile-{i}.bin').write_bytes(packed[start:start+620000])
print(f'Mobile rig: {len(packed):,} bytes bundled; {len(j["animations"])} unchanged clips')

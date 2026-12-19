#!/bin/bash
# Regenerate manifest.json from contents of photos/ and audio/.
# Run after adding or removing files. The site reads manifest.json at load.

set -e
cd "$(dirname "$0")"

python3 - <<'PY'
import json, os, re
from pathlib import Path

try:
    from PIL import Image, ImageOps, features
    can_resize = features.check('webp')
except ImportError:
    can_resize = False

# Where the square crop starts across the spare width or height. Keep those ears!
framing = {
    'img_0091': (0.8, 0.5), 'img_1754': (0.5, 0.12), 'img_2124': (0.1, 0.5),
    'img_2429': (0.5, 0.25), 'img_3267': (0, 0.5), 'img_4717': (0.5, 0.08),
    'img_5763': (0.5, 0), 'img_5802': (0.5, 0), 'img_7050': (0.5, 0),
    'img_7051': (0.5, 0.06), 'img_7061': (1, 0.5),
}

def variants(photo):
    src = Path(photo)
    sizes = [('thumbs', 320, 82), ('portraits', 1024, 87)]
    out = []
    image = None
    for folder, size, quality in sizes:
        dest = src.parent / folder / (src.name + '.webp')
        if src.suffix.lower() == '.gif':
            out.append(photo)  # keep animated GIFs intact
            continue
        if not dest.exists() or dest.stat().st_mtime < src.stat().st_mtime:
            if not can_resize:
                out.append(photo)
                continue
            if image is None:
                with Image.open(src) as raw:
                    image = ImageOps.exif_transpose(raw)
            edge = min(size, *image.size)
            crop = ImageOps.fit(image, (edge, edge), method=Image.Resampling.LANCZOS,
                                centering=framing.get(src.stem, (0.5, 0.5)))
            dest.parent.mkdir(exist_ok=True)
            crop.save(dest, quality=quality)
        out.append(str(dest))
    return out


def list_files(folder, exts):
    if not os.path.isdir(folder):
        return []
    out = []
    for name in sorted(os.listdir(folder)):
        if name.startswith('.'):
            continue
        if os.path.splitext(name)[1].lower() in exts:
            out.append(f"{folder}/{name}")
    return out

photos = list_files('photos', {'.jpg', '.jpeg', '.png', '.webp', '.gif'})
audio_files = list_files('audio', {'.mp3', '.ogg', '.m4a', '.wav'})

songs = []
for path in audio_files:
    base = os.path.splitext(os.path.basename(path))[0]
    title = re.sub(r'[-_]+', ' ', base).strip()
    songs.append({'file': path, 'title': title})

# Keep the original paths for older pages. Optional Pillow speeds up the site,
# but adding a track or a new photo still works on a bare Python installation.
assets = [variants(photo) for photo in photos]
thumbs = [v[0] for v in assets]
portraits = [v[1] for v in assets]
with open('manifest.json', 'w') as f:
    json.dump({'photos': photos, 'thumbs': thumbs, 'portraits': portraits, 'songs': songs}, f, indent=2)

print(f"manifest.json updated: {len(photos)} photos, {len(songs)} songs")
PY

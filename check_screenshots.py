#!/usr/bin/env python3
"""Fail if a rendered screenshot is blank/near-uniform. Stdlib + Pillow if present."""
import json, os, struct, sys, zlib

def png_stats(path):
    try:
        from PIL import Image
        im = Image.open(path).convert("RGB")
        px = list(im.resize((160, 90)).getdata())
        n = len(px)
        mean = tuple(sum(c[i] for c in px) / n for i in range(3))
        var = sum(sum((c[i] - mean[i]) ** 2 for i in range(3)) for c in px) / n
        uniq = len(set(px))
        return {"file": os.path.basename(path), "size": im.size, "bytes": os.path.getsize(path),
                "meanRGB": [round(m, 1) for m in mean], "variance": round(var, 1), "uniqueSampleColors": uniq}
    except ImportError:
        return {"file": os.path.basename(path), "bytes": os.path.getsize(path), "note": "Pillow absent, size-only"}

rows, fail = [], 0
for p in sorted(sys.argv[1:]):
    r = png_stats(p); rows.append(r); print(json.dumps(r))
    if r["bytes"] < 8000: print("FAIL tiny/blank?", p); fail += 1
    if r.get("variance", 999) < 50: print("FAIL near-uniform", p); fail += 1
    if r.get("uniqueSampleColors", 999) < 40: print("FAIL too few colors", p); fail += 1
json.dump(rows, open("screenshot-stats.json", "w"), indent=2)
sys.exit(1 if fail else 0)

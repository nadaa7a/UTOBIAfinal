#!/usr/bin/env python3
"""
tools/make-item.py — يحوّل صورة عنصر مرسومة (خلفية بيضا) لـ PNG بخلفية شفافة.

الاستخدام:
    python3 tools/make-item.py source.png assets/items/house.png [--size 288]

الخطوات: تفريغ الخلفية البيضا المتصلة بالحواف، تنعيم الحواف، قص الزيادة،
وتحويل الصورة لمربع ٢٨٨×٢٨٨ بخلفية شفافة.
"""
import sys
from PIL import Image, ImageDraw, ImageFilter

def key_white(src, dst, size=288, tol=30):
    im = Image.open(src).convert('RGB')
    w, h = im.size
    work = im.copy()
    SENT = (255, 0, 255)
    seeds = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1),
             (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]
    for s in seeds:
        if work.getpixel(s) != SENT:
            ImageDraw.floodfill(work, s, SENT, thresh=tol)

    px_src = im.load()
    px_work = work.load()
    out = Image.new('RGBA', (w, h))
    px_out = out.load()
    for y in range(h):
        for x in range(w):
            if px_work[x, y] == SENT:
                px_out[x, y] = (0, 0, 0, 0)
            else:
                r, g, b = px_src[x, y]
                px_out[x, y] = (r, g, b, 255)

    alpha = out.split()[3].filter(ImageFilter.GaussianBlur(1.2))
    out.putalpha(alpha)

    bbox = out.split()[3].point(lambda a: 255 if a > 12 else 0).getbbox()
    if bbox:
        out = out.crop(bbox)

    side = max(out.size)
    pad = int(side * 0.04)
    canvas = Image.new('RGBA', (side + pad * 2, side + pad * 2), (0, 0, 0, 0))
    canvas.paste(out, ((canvas.size[0] - out.size[0]) // 2,
                       (canvas.size[1] - out.size[1]) // 2), out)
    canvas = canvas.resize((size, size), Image.LANCZOS)
    canvas.save(dst)
    return dst

if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    size = 288
    if '--size' in sys.argv:
        size = int(sys.argv[sys.argv.index('--size') + 1])
    print(key_white(src, dst, size))

#!/usr/bin/env python3
"""
tools/make-walk.py — يقص شريط مشي (٤ صور في صف واحد على خلفية بيضا)
لأربع صور PNG بخلفية شفافة، كلها بنفس الحجم وبنفس خط الأرض.

الاستخدام:
    python3 tools/make-walk.py strip.png assets/residents/walk/salma-happy
      -> salma-happy-1.png ... salma-happy-4.png
"""
import sys
from PIL import Image, ImageDraw, ImageFilter

SENT = (255, 0, 255)


def key_white(im):
    """لو الصورة أصلاً بخلفية شفافة بنستخدمها زي ما هي،
    ولو خلفيتها بيضا متصلة بالحواف بنفرّغها من غير أي لون غريب."""
    im = im.convert('RGBA')
    w, h = im.size
    alpha = im.split()[3]
    hist = alpha.histogram()
    transparent = sum(hist[0:40])
    if transparent > w * h * 0.05:
        return im
    rgb = im.convert('RGB')
    mask = Image.new('L', (w, h), 0)
    mp, rp = mask.load(), rgb.load()
    for y in range(h):
        for x in range(w):
            r, g, b = rp[x, y]
            if r > 234 and g > 234 and b > 234 and (max(r, g, b) - min(r, g, b)) < 14:
                mp[x, y] = 255
    seeds = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1),
             (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]
    for sx, sy in seeds:
        if mask.getpixel((sx, sy)) == 255:
            ImageDraw.floodfill(mask, (sx, sy), 128, thresh=0)
    a = mask.point(lambda v: 0 if v == 128 else 255)
    a = a.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.0))
    out = rgb.convert('RGBA')
    out.putalpha(a)
    return out


def split_frames(im, count=4):
    """يقسّم الصورة على الفراغات البيضا (الشفافة بعد التفريغ)."""
    w, h = im.size
    a = im.split()[3].point(lambda v: 255 if v > 100 else 0)
    cols = []
    for x in range(w):
        col = a.crop((x, 0, x + 1, h))
        cols.append(1 if col.getbbox() else 0)
    # نجمع الأعمدة اللي فيها رسم
    runs = []
    start = None
    for x, v in enumerate(cols):
        if v and start is None:
            start = x
        elif not v and start is not None:
            runs.append((start, x))
            start = None
    if start is not None:
        runs.append((start, w))
    runs = [r for r in runs if r[1] - r[0] > w * 0.02]
    if len(runs) < count:
        # لو الأجسام متلامسة، نقسم بالتساوي
        step = w / count
        runs = [(int(i * step), int((i + 1) * step)) for i in range(count)]
    elif len(runs) > count:
        # ندمج الأقرب: نحتفظ بأكبر count ونضم الباقي لأقرب واحد
        while len(runs) > count:
            gaps = [(runs[i + 1][0] - runs[i][1], i) for i in range(len(runs) - 1)]
            gaps.sort()
            i = gaps[0][1]
            runs[i] = (runs[i][0], runs[i + 1][1])
            del runs[i + 1]
    boxes = []
    for (x0, x1) in runs:
        piece = im.crop((x0, 0, x1, h))
        bb = piece.split()[3].point(lambda v: 255 if v > 100 else 0).getbbox()
        if not bb:
            return None
        boxes.append((x0 + bb[0], bb[1], x0 + bb[2], bb[3]))
    return boxes


def main():
    src, prefix = sys.argv[1], sys.argv[2]
    size = 320
    if '--size' in sys.argv:
        size = int(sys.argv[sys.argv.index('--size') + 1])
    im = key_white(Image.open(src))
    boxes = split_frames(im, 4)
    if not boxes:
        raise SystemExit('مقدرتش ألاقي ٤ صور في الشريط')
    heights = [b[3] - b[1] for b in boxes]
    maxh = max(heights)
    target_h = int(size * 0.94)          # نفس مقاس صور السكّان الحالية
    scale = target_h / maxh
    feet = int(size * 0.97)              # خط الأرض تحت
    made = []
    for i, b in enumerate(boxes):
        piece = im.crop(b)
        nw, nh = max(1, int(piece.width * scale)), max(1, int(piece.height * scale))
        piece = piece.resize((nw, nh), Image.LANCZOS)
        canvas = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        # بنوسّط على الرجلين مش على الصندوق، عشان الجسم ما يتهزش بين الصور
        ap = piece.split()[3].load()
        foot_rows = [y for y in range(nh) if y > nh * 0.92]
        sx = sy = n = 0
        for y in foot_rows:
            for x in range(nw):
                if ap[x, y] > 40:
                    sx += x
                    sy += y
                    n += 1
        foot_x = (sx / n) if n else nw / 2
        foot_y = (sy / n) if n else nh
        x = int(round(size / 2 - foot_x))
        y = int(round(feet - foot_y))
        canvas.paste(piece, (x, y), piece)
        path = '%s-%d.png' % (prefix, i + 1)
        canvas.save(path)
        made.append(path)
    print(' '.join(made))
    print('heights', heights, 'scale', round(scale, 3))


if __name__ == '__main__':
    main()

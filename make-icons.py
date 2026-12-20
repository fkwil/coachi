"""Draws coachi's app icons into icons/ (run once; needs Pillow): a big amber beat one and three small beats."""
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
BG, ONE, BEAT = (17, 20, 24), (255, 179, 0), (238, 241, 244)


def icon(size, safe, rounded):
    s = 4  # draw big, shrink: smooth edges
    n = size * s
    im = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if rounded:
        d.rounded_rectangle([0, 0, n - 1, n - 1], radius=n * 0.22, fill=BG)
    else:
        d.rectangle([0, 0, n, n], fill=BG)
    w = n * safe                      # the drawing fits in the middle `safe` part
    x0, cy = (n - w) / 2, n / 2
    r1, r = w * 0.20, w * 0.085
    cx = x0 + r1
    d.ellipse([cx - r1, cy - r1, cx + r1, cy + r1], fill=ONE)
    gap = (w - 2 * r1 - 6 * r) / 3
    x = x0 + 2 * r1 + gap + r
    for _ in range(3):
        d.ellipse([x - r, cy - r, x + r, cy + r], fill=BEAT)
        x += 2 * r + gap
    return im.resize((size, size), Image.LANCZOS)


out = HERE / 'icons'
out.mkdir(exist_ok=True)
icon(192, 0.78, True).save(out / 'icon-192.png')
icon(512, 0.78, True).save(out / 'icon-512.png')
icon(512, 0.62, False).save(out / 'icon-maskable-512.png')   # Android crops these to a circle or squircle
icon(180, 0.74, False).convert('RGB').save(out / 'apple-touch-icon.png')  # iPhone rounds the corners itself
print('icons written to', out)

# Generates own artwork: screen gradient, card art, icons. Run: python3 tools/gen_assets.py
from PIL import Image, ImageDraw, ImageFilter
import math, os
O = 'assets/img'; os.makedirs(O, exist_ok=True)
def lerp(a, b, t): return tuple(int(a[i] + (b[i]-a[i])*t) for i in range(3))
# screen background: pale blue-white top fading to desaturated blue-grey at the bottom
W, H = 390, 844
bg = Image.new('RGB', (W, H)); d = ImageDraw.Draw(bg)
for y in range(H):
    t = max(0, (y-40)/(H-40)); t = min(1, t*2.2); t = t*t*(3-2*t)
    d.line([(0, y), (W, y)], fill=lerp((238, 243, 252), (84, 104, 164), t))
bg.save(f'{O}/bg.jpg', quality=92)
# blue gradient card (diagonal) with soft shapes
def card(name, c1, c2, w=660, h=400):
    im = Image.new('RGB', (w, h)); p = im.load()
    for y in range(h):
        for x in range(w):
            p[x, y] = lerp(c1, c2, (x/w*0.7 + y/h*0.5)/1.2)
    ov = Image.new('RGBA', (w, h), (0, 0, 0, 0)); o = ImageDraw.Draw(ov)
    o.ellipse([w*0.55, -h*0.5, w*1.3, h*0.7], fill=(255, 255, 255, 46)); o.ellipse([-w*0.2, h*0.5, w*0.5, h*1.4], fill=(255, 255, 255, 30))
    im = Image.alpha_composite(im.convert('RGBA'), ov.filter(ImageFilter.GaussianBlur(6)))
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, w-1, h-1], radius=44, fill=255)
    im.putalpha(m); im.save(f'{O}/{name}.png')
card('card_a', (70, 130, 240), (160, 200, 255)); card('card_b', (110, 150, 235), (190, 215, 255))
card('card_pink', (255, 120, 190), (255, 190, 90)); card('card_orange', (255, 150, 40), (240, 60, 90))
card('card_v_blue', (70, 130, 240), (160, 200, 255), 400, 660); card('card_v_pink', (255, 120, 190), (255, 190, 90), 400, 660); card('card_v_orange', (255, 150, 40), (240, 60, 90), 400, 660)
card('card_dark', (20, 40, 90), (60, 100, 190))
# button gradient
b = Image.new('RGB', (600, 110)); bd = ImageDraw.Draw(b)
for x in range(600): bd.line([(x, 0), (x, 110)], fill=lerp((44, 104, 228), (28, 84, 204), x/600))
m = Image.new('L', (600, 110), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, 599, 109], radius=55, fill=255); b = b.convert('RGBA'); b.putalpha(m); b.save(f'{O}/btn.png')
# icons, drawn at 8x and reduced
S = 8; N = 96
COL = {'k': (14, 20, 36), 'w': (255, 255, 255), 'b': (79, 142, 247), 'g': (138, 147, 166)}
def icon(name, fn):
    for ck, col in COL.items():
        im = Image.new('RGBA', (N*S, N*S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        fn(d, col + (255,), N*S); im.resize((N, N), Image.LANCZOS).save(f'{O}/i_{name}_{ck}.png')
def L(d, c, pts, w=6, s=8): d.line([(x*s, y*s) for x, y in pts], fill=c, width=w*s, joint='curve')
def circ(d, c, x, y, r, w=6, s=8): d.ellipse([(x-r)*s, (y-r)*s, (x+r)*s, (y+r)*s], outline=c, width=w*s)
def rr(d, c, x0, y0, x1, y1, r=8, w=6, s=8): d.rounded_rectangle([x0*s, y0*s, x1*s, y1*s], radius=r*s, outline=c, width=w*s)
def dot(d, c, x, y, r, s=8): d.ellipse([(x-r)*s, (y-r)*s, (x+r)*s, (y+r)*s], fill=c)
icon('home', lambda d, c, n: (L(d, c, [(18, 46), (48, 20), (78, 46)]), L(d, c, [(26, 42), (26, 76), (70, 76), (70, 42)])))
icon('card', lambda d, c, n: (rr(d, c, 14, 24, 82, 72, 10), L(d, c, [(14, 40), (82, 40)]), L(d, c, [(24, 58), (40, 58)])))
icon('send', lambda d, c, n: (L(d, c, [(14, 44), (84, 14), (58, 84), (46, 54), (14, 44)], 5), L(d, c, [(46, 54), (84, 14)], 5)))
icon('chart', lambda d, c, n: (rr(d, c, 16, 16, 80, 80, 12), L(d, c, [(34, 62), (34, 50)]), L(d, c, [(48, 62), (48, 36)]), L(d, c, [(62, 62), (62, 44)])))
def sparkle(d, c, n):
    for cx, cy, r in ((44, 52, 26), (72, 24, 12)):
        pts = [(cx, cy-r), (cx+r*0.28, cy-r*0.28), (cx+r, cy), (cx+r*0.28, cy+r*0.28), (cx, cy+r), (cx-r*0.28, cy+r*0.28), (cx-r, cy), (cx-r*0.28, cy-r*0.28)]
        d.polygon([(x*8, y*8) for x, y in pts], fill=c)
icon('ai', sparkle)
icon('bell', lambda d, c, n: (L(d, c, [(24, 66), (72, 66)]), L(d, c, [(28, 66), (30, 42), (34, 28), (48, 22), (62, 28), (66, 42), (68, 66)], 6), dot(d, c, 48, 76, 5)))
icon('plus', lambda d, c, n: (L(d, c, [(48, 20), (48, 76)], 7), L(d, c, [(20, 48), (76, 48)], 7)))
icon('swap', lambda d, c, n: (L(d, c, [(18, 34), (76, 34)]), L(d, c, [(64, 22), (76, 34), (64, 46)]), L(d, c, [(78, 62), (20, 62)]), L(d, c, [(32, 50), (20, 62), (32, 74)])))
icon('more', lambda d, c, n: [dot(d, c, x, 48, 6) for x in (20, 48, 76)])
icon('back', lambda d, c, n: L(d, c, [(58, 18), (28, 48), (58, 78)], 7))
icon('chev', lambda d, c, n: L(d, c, [(34, 20), (64, 48), (34, 76)], 7))
icon('down', lambda d, c, n: (L(d, c, [(48, 16), (48, 62)]), L(d, c, [(28, 44), (48, 64), (68, 44)]), L(d, c, [(20, 80), (76, 80)])))
icon('close', lambda d, c, n: (L(d, c, [(22, 22), (74, 74)], 7), L(d, c, [(74, 22), (22, 74)], 7)))
icon('eye', lambda d, c, n: (L(d, c, [(10, 48), (28, 30), (48, 24), (68, 30), (86, 48), (68, 66), (48, 72), (28, 66), (10, 48)], 5), circ(d, c, 48, 48, 10)))
icon('freeze', lambda d, c, n: [L(d, c, [(48+math.cos(a)*30, 48+math.sin(a)*30), (48-math.cos(a)*30, 48-math.sin(a)*30)], 5) for a in (0, math.pi/3, 2*math.pi/3)])
icon('controls', lambda d, c, n: (L(d, c, [(16, 32), (80, 32)], 5), L(d, c, [(16, 64), (80, 64)], 5), circ(d, c, 34, 32, 8, 5), circ(d, c, 62, 64, 8, 5)))
icon('order', lambda d, c, n: (rr(d, c, 12, 30, 62, 68, 6, 5), L(d, c, [(62, 40), (80, 40), (88, 52), (88, 68), (62, 68)], 5), circ(d, c, 30, 72, 7, 5), circ(d, c, 74, 72, 7, 5)))
icon('search', lambda d, c, n: (circ(d, c, 42, 42, 22), L(d, c, [(58, 58), (80, 80)], 7)))
icon('scan', lambda d, c, n: (L(d, c, [(16, 32), (16, 16), (32, 16)], 6), L(d, c, [(64, 16), (80, 16), (80, 32)], 6), L(d, c, [(16, 64), (16, 80), (32, 80)], 6), L(d, c, [(64, 80), (80, 80), (80, 64)], 6), L(d, c, [(26, 48), (70, 48)], 5)))
icon('phone', lambda d, c, n: (rr(d, c, 28, 12, 68, 84, 10, 6), dot(d, c, 48, 72, 4)))
icon('users', lambda d, c, n: (circ(d, c, 38, 34, 14, 5), L(d, c, [(14, 78), (16, 62), (38, 56), (60, 62), (62, 78)], 5), L(d, c, [(64, 30), (76, 38)], 5)))
icon('star', lambda d, c, n: d.polygon([(48*8+math.cos(-math.pi/2+i*math.pi/5)*(32 if i%2==0 else 14)*8, 50*8+math.sin(-math.pi/2+i*math.pi/5)*(32 if i%2==0 else 14)*8) for i in range(10)], outline=c, width=40))
icon('check', lambda d, c, n: L(d, c, [(20, 50), (40, 70), (76, 28)], 8))
icon('arrowup', lambda d, c, n: (L(d, c, [(26, 70), (70, 26)], 7), L(d, c, [(34, 26), (70, 26), (70, 62)], 7)))
icon('eyeoff', lambda d, c, n: (L(d, c, [(10, 48), (28, 30), (48, 24), (68, 30), (86, 48), (68, 66), (48, 72), (28, 66), (10, 48)], 5), L(d, c, [(18, 82), (80, 14)], 6)))
icon('bag', lambda d, c, n: (rr(d, c, 20, 32, 76, 80, 8, 6), L(d, c, [(34, 32), (34, 24), (62, 24), (62, 32)], 6)))
icon('tag', lambda d, c, n: (rr(d, c, 16, 16, 80, 80, 12, 6), circ(d, c, 48, 48, 12, 6)))
icon('bus', lambda d, c, n: (rr(d, c, 20, 16, 76, 76, 10, 6), L(d, c, [(20, 50), (76, 50)], 5), dot(d, c, 34, 64, 4), dot(d, c, 62, 64, 4)))
icon('food', lambda d, c, n: (L(d, c, [(34, 16), (34, 82)], 6), L(d, c, [(24, 16), (24, 38), (44, 38), (44, 16)], 5), L(d, c, [(66, 16), (66, 82)], 6), L(d, c, [(66, 16), (80, 36), (66, 50)], 5)))
icon('bolt', lambda d, c, n: L(d, c, [(54, 12), (26, 54), (48, 54), (40, 86), (72, 42), (50, 42), (54, 12)], 6))
print('assets ok', len(os.listdir(O)))

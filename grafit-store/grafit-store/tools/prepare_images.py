"""Convert the generated studio renders into lightweight web assets and derive
additional category visuals from detail crops of the same photo set."""
from PIL import Image, ImageEnhance, ImageOps, ImageFilter
from pathlib import Path

SRC = Path('/home/user/grafit-store/public/assets')
OUT = Path('/home/user/grafit-store/public/img')
OUT.mkdir(parents=True, exist_ok=True)


def save(im, name, width=1400, quality=80, grade=None):
    im = im.convert('RGB')
    if grade:
        im = grade(im)
    if im.width > width:
        h = round(im.height * width / im.width)
        im = im.resize((width, h), Image.LANCZOS)
    p = OUT / f'{name}.webp'
    im.save(p, 'WEBP', quality=quality, method=6)
    print(name, im.size, f'{p.stat().st_size // 1024} KB')


def darkgrade(im):
    im = ImageEnhance.Color(im).enhance(0.82)
    im = ImageEnhance.Contrast(im).enhance(1.06)
    return im


# 1. Primary studio renders -------------------------------------------------
for name in ['hero-pc', 'pc-gaming', 'pc-office', 'pc-workstation', 'gpu', 'cpu',
             'laptop', 'monitor', 'motherboard', 'ram']:
    save(Image.open(SRC / f'{name}.png'), name,
         width=1672 if name == 'hero-pc' else 1200,
         quality=82 if name == 'hero-pc' else 78,
         grade=darkgrade)


def crop(name, box, target, tint=1.0, contrast=1.08, blur_bg=False):
    im = Image.open(SRC / f'{name}.png').convert('RGB').crop(box)
    im = ImageEnhance.Color(im).enhance(tint)
    im = ImageEnhance.Contrast(im).enhance(contrast)
    im = ImageEnhance.Brightness(im).enhance(0.92)
    save(im, target, width=1200, quality=78)


# 2. Detail crops reused as category / product visuals -----------------------
crop('motherboard', (520, 520, 1260, 940), 'ssd', tint=0.75, contrast=1.16)
crop('hero-pc', (880, 250, 1320, 700), 'cooling', tint=0.8, contrast=1.2)
crop('pc-office', (380, 300, 1160, 900), 'psu', tint=0.7, contrast=1.22)
crop('pc-gaming', (400, 130, 1140, 900), 'case', tint=0.8, contrast=1.1)
crop('laptop', (300, 480, 1250, 940), 'peripherals', tint=0.75, contrast=1.18)
crop('pc-workstation', (600, 120, 1150, 880), 'network', tint=0.7, contrast=1.25)

# 3. A soft editorial banner for service pages -------------------------------
im = Image.open(SRC / 'hero-pc.png').convert('RGB')
im = ImageEnhance.Brightness(im).enhance(0.55)
save(im, 'service-banner', width=1600, quality=72)

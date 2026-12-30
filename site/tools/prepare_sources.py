"""旧サイトから抽出した画像(raw)を、加工元画像(src)に整える。ロゴは背景色を透過に変換する。人物写真は切り抜きのみ。"""
from pathlib import Path
from PIL import Image
import numpy as np
ROOT = Path(__file__).resolve().parents[1]
RAW, SRC = ROOT / 'assets/img/raw', ROOT / 'assets/img/src'
SRC.mkdir(parents=True, exist_ok=True)

def color_to_alpha(path, bg, out, t0):
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.float64)
    B = np.array(bg, dtype=np.float64)
    up = np.where(im > B, (im - B) / np.maximum(255 - B, 1e-6), 0)
    dn = np.where(im < B, (B - im) / np.maximum(B, 1e-6), 0)
    a = np.clip(np.maximum(up, dn).max(axis=2), 0, 1)
    C = np.where(a[..., None] > 0, (im - B) / np.maximum(a[..., None], 1e-6) + B, 0)
    a2 = np.clip((a - t0) / (1 - t0), 0, 1)
    Image.fromarray(np.dstack([np.clip(C, 0, 255), a2 * 255]).astype(np.uint8), 'RGBA').save(out)

color_to_alpha(RAW / 'index-00-91767fc9.webp', (254, 254, 254), SRC / 'logo-light.png', 0.04)
color_to_alpha(RAW / 'index-06-ec2fe6a1.webp', (6, 24, 54), SRC / 'logo-dark.png', 0.14)

for n in ['furukawa', 'kiyama', 'ono', 'orimo', 'kameda', 'mutoh']:
    Image.open(RAW / f'member-{n}.webp').convert('RGB').save(SRC / f'member-{n}.png')
Image.open(RAW / 'member-xu-full.png').convert('RGB').crop((20, 0, 651, 598)).save(SRC / 'member-xu.png')

# favicon: ロゴの「O」(金の円弧)部分を切り出して紺地の正方形に置く
lg = Image.open(SRC / 'logo-dark.png')
arr = np.asarray(lg).astype(int)
gold = (arr[..., 0] > 150) & (arr[..., 2] < 140) & (arr[..., 3] > 120) & (arr[..., 0] - arr[..., 2] > 60)
ys, xs = np.where(gold)
x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
pad = 10
mark = lg.crop((max(0, x0 - pad - 14), max(0, y0 - pad), min(lg.width, x1 + pad + 14), min(lg.height, y1 + pad + 12)))
side = int(max(mark.size) * 1.42)
icon = Image.new('RGBA', (side, side), (12, 29, 66, 255))
icon.alpha_composite(mark, ((side - mark.width) // 2, (side - mark.height) // 2))
icon = icon.convert('RGB').resize((512, 512), Image.LANCZOS)
icon.save(SRC / 'icon-512.png')
print('mark box', x0, x1, y0, y1, 'icon ok')

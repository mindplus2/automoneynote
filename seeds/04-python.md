상품 사진 100장을 올릴 때마다 포토샵을 여는 건 너무 오래 걸려요. 파이썬 **Pillow**만 있으면 25줄로 끝납니다.

## 설치

```bash
pip install Pillow
```

## 한 번에 리사이즈 + 워터마크 스크립트 (`resize_watermark.py`)

```python
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

SRC = Path("in")        # 원본 이미지 폴더
DST = Path("out")       # 결과 폴더
MAX_W, MAX_H = 1200, 1200
MARK = "@오토머니노트"

def fit(img):
    img.thumbnail((MAX_W, MAX_H))          # 비율 유지, 이보다 크면만 축소
    return img

def mark(img):
    d = ImageDraw.Draw(img, "RGBA")
    font = ImageFont.load_default(size=max(14, img.width // 40))
    w = d.textlength(MARK, font=font)
    x, y = img.width - w - 16, img.height - 28
    d.rectangle([x - 8, y - 4, x + w + 8, y + 22], fill=(0, 0, 0, 90))
    d.text((x, y), MARK, font=font, fill=(255, 255, 255, 230))
    return img

def convert(src: Path, dst: Path):
    with Image.open(src) as im:
        im = im.convert("RGB")
        im = fit(im)
        im = mark(im)
        dst.parent.mkdir(parents=True, exist_ok=True)
        im.save(dst, "JPEG", quality=86, optimize=True)

def main():
    files = [p for p in SRC.rglob("*") if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}]
    for p in files:
        out = DST / p.relative_to(SRC).with_suffix(".jpg")
        convert(p, out)
        print("saved", out)
    print("done:", len(files))

if __name__ == "__main__":
    main()
```

## 자주 하는 실수
- **`ImageOps.exif_transpose(im)`**를 안 하면 휴대폰 세로 사진이 눕거나 EXIF가 남아요. 필요 없으면 저장 전에 `exif`를 지우세요.
- 원본을 덮어쓰지 마세요. 꼭 `in/` → `out/`으로 따로 저장해요.
- 워터마크가 작은 사진에서 너무 커지지 않게 `img.width // 40` 같은 비율로 잡아요.

⭐ 별점: ★★★★☆
후기: 100장 기준 20초 안에 끝났어요. 다만 한글이 깨지는 환경이면 폰트 경로를 지정해 주셔야 해요.

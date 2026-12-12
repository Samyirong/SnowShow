"""為手機產生 800px 寬的小圖，並更新 assets/js/image-variants.js。

新增或替換 images/ 裡的照片後執行：python3 scripts/build-small-images.py（需要 Pillow）
沒有小圖的照片仍會正常顯示原圖。
"""
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / "images"
SMALL = IMAGES / "small"
WIDTH = 800
MIN_WIDTH = 1000  # 原圖不夠寬時，另存小圖省不了多少

widths = {}
for source in sorted(IMAGES.rglob("*.webp")):
    if SMALL in source.parents:
        continue
    relative = source.relative_to(IMAGES)
    with Image.open(source) as image:
        if image.width < MIN_WIDTH:
            continue
        target = SMALL / relative
        if not target.exists() or target.stat().st_mtime < source.stat().st_mtime:
            target.parent.mkdir(parents=True, exist_ok=True)
            height = round(image.height * WIDTH / image.width)
            image.convert("RGB").resize((WIDTH, height), Image.LANCZOS).save(
                target, quality=78, method=6
            )
        if target.stat().st_size < source.stat().st_size * 0.8:
            widths[relative.as_posix()] = image.width
        else:
            target.unlink()
for target in list(SMALL.rglob("*.webp")):
    if target.relative_to(SMALL).as_posix() not in widths:
        target.unlink()

script = """// 由 scripts/build-small-images.py 產生，請勿手動修改。
// 列出有 800px 小圖的照片與原圖寬度；手機用小圖，放大檢視仍用原圖。
(() => {
  const widths = %s;
  const entry = (src) => {
    const name = src.replace(/^images\\//, "");
    return widths[name] ? { small: "images/small/" + name, width: widths[name] } : null;
  };
  window.snowSmall = (src) => entry(src)?.small || src;
  window.snowImage = (image, src) => {
    const found = entry(src);
    if (found) {
      image.sizes = "(max-width: 760px) 60vw, 50vw";
      image.srcset = `${found.small} 800w, ${src} ${found.width}w`;
    }
    image.src = src;
  };
})();
""" % json.dumps(widths, indent=2).replace("\n", "\n  ")
(ROOT / "assets/js/image-variants.js").write_text(script, encoding="utf-8")
print(len(widths), "張小圖")

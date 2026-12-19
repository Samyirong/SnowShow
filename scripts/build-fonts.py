#!/usr/bin/env python3
"""產生網站自己的字型，只裝各頁用得到的字。

改了文字之後執行：python3 scripts/build-fonts.py
只想知道有沒有缺字：python3 scripts/build-fonts.py --check
字型跟 Google Fonts 拿，放進 assets/fonts/。缺的字不會消失，只是先用手機內建的字型顯示。
"""
import html
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/fonts"
# 字型檔名：（Google Fonts 的字型, 用它的頁面）；第一頁的字自成一份，其他頁的字另外放
SETS = {
    "cabin": ("family=Chiron+GoRound+TC:wght@500;800", ["index", "companions", "replay", "resort", "snowmap", "video", "404"]),
    "chairlift": ("family=Chiron+Sung+HK:wght@400..900", ["home-chairlift"]),
    "classic": ("family=Noto+Sans+TC:wght@400..800&family=Noto+Serif+TC:wght@600..700", ["home-classic"]),
    "goggles": ("family=Iansui", ["home-goggles"]),
    "inn": ("family=Noto+Serif+TC:wght@500;900", ["home-inn"]),
    "one-day": ("family=LXGW+WenKai+TC:wght@400;700", ["home-one-day"]),
    "photo-wall": ("family=Chiron+Hei+HK:wght@400..900", ["home-photo-wall"]),
    "ridge": ("family=Chocolate+Classical+Sans&family=Instrument+Sans:wght@400..700", ["home-ridge"]),
    "ski-run": ("family=Chiron+GoRound+TC:wght@400..900", ["home-ski-run"]),
    "snow-globe": ("family=LXGW+Marker+Gothic", ["home-snow-globe"]),
    "snow-map": ("family=Cactus+Classical+Serif", ["home-snow-map"]),
    "ten-seconds": ("family=WDXL+Lubrifont+TC&family=Noto+Sans+TC:wght@400..700", ["home-ten-seconds"]),
    "ticket": ("family=Huninn", ["home-ticket"]),
}
ALWAYS = "".join(map(chr, range(0x20, 0x7F))) + "年月日時分秒星期一二三四五六七八九十上下午，。、：；！？「」『』（）《》…—–·×°％～"
AGENT = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"
MOST = 500  # 一次最多問幾個字，網址才不會太長


def used(page: str) -> set[str]:
    """這一頁的 HTML 和它載入的 CSS、JS 裡出現的字；註解不算。"""
    source = (ROOT / f"{page}.html").read_text(encoding="utf-8")
    texts = [re.sub(r"<!--.*?-->", "", source, flags=re.S)]
    for name in re.findall(r'(?:src|href)="(?!https?:)([^"?]+\.(?:js|css))', source):
        if name.startswith("assets/fonts/"):
            continue
        text = (ROOT / name.removeprefix("/SnowShow/")).read_text(encoding="utf-8")
        texts.append(re.sub(r"/\*.*?\*/", "", re.sub(r"^\s*//.*$", "", text, flags=re.M), flags=re.S))
    text = html.unescape("".join(texts))
    text = re.sub(r"\\u([0-9a-fA-F]{4})", lambda m: chr(int(m[1], 16)), text)
    return {c for c in text + ALWAYS if c.isprintable() and not 0xD800 <= ord(c) < 0xE000 and ord(c) != 0xFE0F}


def fetch(url: str) -> bytes | None:
    done = subprocess.run(["curl", "-sS", "--compressed", "-A", AGENT, "-w", "%{http_code}", url], capture_output=True)
    body, code = done.stdout[:-3], done.stdout[-3:]
    if code == b"400" and "/l/font" in url:
        return None  # 這個字型裡完全沒有這些字，例如英文字型遇到中文
    if done.returncode or code != b"200":
        sys.exit(f"拿不到字型（{code.decode()}），沒有更改。")
    return body


def ranges(chars) -> str:
    points, out = sorted(map(ord, chars)), []
    for p in points:
        if out and out[-1][1] == p - 1:
            out[-1][1] = p
        else:
            out.append([p, p])
    return ",".join(f"U+{a:X}" + (f"-{b:X}" if a != b else "") for a, b in out)


def covered(name: str) -> set[int]:
    file, have = OUT / f"{name}.css", set()
    for part in re.findall(r"U\+([0-9A-F]+)(?:-([0-9A-F]+))?", file.read_text() if file.exists() else ""):
        have.update(range(int(part[0], 16), int(part[1] or part[0], 16) + 1))
    return have


def check() -> None:
    bad = False
    for name, (_, pages) in SETS.items():
        have = covered(name)
        for page in pages:
            gone = sorted(c for c in used(page) if ord(c) not in have)
            if gone:
                bad = True
                print(f"{page}.html 缺 {len(gone)} 個字：{''.join(gone)}")
    print("有缺字，執行 python3 scripts/build-fonts.py 補上。" if bad else "沒有缺字。")
    sys.exit(bad)


def build() -> None:
    OUT.mkdir(exist_ok=True)
    files: dict[str, bytes] = {}
    for name, (family, pages) in SETS.items():
        first = used(pages[0])
        rest = set().union(*map(used, pages)) - first
        css, seen = [], {}
        parts = [sorted(g)[i : i + MOST] for g in (first, rest) for i in range(0, len(g), MOST)]
        for n, chars in enumerate(parts, 1):
            sheet = fetch(f"https://fonts.googleapis.com/css2?{family}&display=swap&text={quote(''.join(chars), safe='')}").decode()
            for face in re.findall(r"@font-face \{.*?\}", sheet, re.S):
                url = re.search(r"url\((.*?)\)", face)[1]
                if url not in seen:
                    data = fetch(url)
                    if data is not None and data[:4] != b"wOF2":
                        sys.exit(f"{name} 拿到的不是字型，沒有更改。")
                    seen[url] = data and f"{name}-{n}-{sum(k.startswith(f'{name}-{n}-') for k in files) + 1}.woff2"
                    if data:
                        files[seen[url]] = data
                if not seen[url]:
                    continue
                face = re.sub(r"\s*unicode-range:[^;]*;", "", face).replace(url, seen[url])
                css.append(face[:-1] + f"  unicode-range: {ranges(chars)};\n}}\n")
        if not css:
            sys.exit(f"{name} 拿不到字型，沒有更改。")
        files[f"{name}.css"] = "".join(css).encode()
        size = sum(len(v) for k, v in files.items() if k.startswith(f"{name}-") and k.endswith("woff2"))
        print(f"{name}: {len(first | rest)} 個字，{size / 1000:.0f} KB")
    # 全部拿到才動原本的檔案
    for old in [*OUT.glob("*.woff2"), *OUT.glob("*.css")]:
        if old.name not in files:
            old.unlink()
    for file, data in files.items():
        (OUT / file).write_bytes(data)


if __name__ == "__main__":
    check() if "--check" in sys.argv else build()

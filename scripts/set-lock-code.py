#!/usr/bin/env python3
"""設定雪具間門口的四位數密碼，最多兩組，哪一組都能開。

在終端機執行：python3 scripts/set-lock-code.py
先選要設第幾組，另一組不會動；第二組直接按 Enter 就是拿掉。
輸入密碼時畫面不會顯示數字。網頁裡只會留下換算過的值，看不到密碼本身；
不過四位數只有一萬種組合，懂程式的人還是試得出來，只用來擋路過的人。
"""
import getpass
import hashlib
import re
import secrets
import sys
from pathlib import Path

FILE = Path(__file__).resolve().parent.parent / "assets/js/gear-lock.js"
ROUNDS = 300000


def make(code: str) -> str:
    salt = secrets.token_hex(16)
    key = hashlib.pbkdf2_hmac("sha256", code.encode(), bytes.fromhex(salt), ROUNDS)
    return f"{salt}:{key.hex()}"


def main() -> None:
    text = FILE.read_text(encoding="utf-8")
    found = re.search(r"const CODES = \[(.*?)\];", text)
    codes = re.findall(r'"([^"]+)"', found[1]) if found else []
    if not codes:
        sys.exit("gear-lock.js 裡找不到密碼的位置，沒有更改。")
    print(f"現在有 {len(codes)} 組密碼。")
    which = input("要設第幾組？輸入 1 或 2：").strip()
    if which not in ("1", "2"):
        sys.exit("只能輸入 1 或 2，沒有更改。")
    at = int(which) - 1
    code = getpass.getpass(f"第 {which} 組的四位數密碼（不會顯示）：")
    if code == "" and at == 1:
        if len(codes) < 2:
            sys.exit("本來就沒有第 2 組，沒有更改。")
        codes, done = codes[:1], "第 2 組拿掉了。"
    else:
        if not re.fullmatch(r"[0-9]{4}", code):
            sys.exit("要剛好四個數字，沒有更改。")
        if getpass.getpass("再輸入一次：") != code:
            sys.exit("兩次不一樣，沒有更改。")
        codes[at : at + 1] = [make(code)]
        done = f"第 {which} 組設好了，現在有 {len(codes)} 組。"
    line = "const CODES = [" + ", ".join(f'"{c}"' for c in codes) + "];"
    FILE.write_text(text[: found.start()] + line + text[found.end() :], encoding="utf-8")
    print(done + "上線之後才會生效。")


if __name__ == "__main__":
    main()

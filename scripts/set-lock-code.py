#!/usr/bin/env python3
"""設定雪具間門口的四位數密碼。

在終端機執行：python3 scripts/set-lock-code.py
輸入時畫面不會顯示數字。網頁裡只會留下換算過的值，看不到密碼本身；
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
    code = getpass.getpass("新的四位數密碼：")
    if not re.fullmatch(r"[0-9]{4}", code):
        sys.exit("要剛好四個數字，沒有更改。")
    if getpass.getpass("再輸入一次：") != code:
        sys.exit("兩次不一樣，沒有更改。")
    text = FILE.read_text(encoding="utf-8")
    text, n = re.subn(r'const CODE = "[^"]*";', f'const CODE = "{make(code)}";', text)
    if n != 1:
        sys.exit("gear-lock.js 裡找不到密碼的位置，沒有更改。")
    FILE.write_text(text, encoding="utf-8")
    print("密碼換好了。上線之後才會生效。")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""共用的 css/js 連結加上版本號（檔案內容的指紋），改到檔案才會換號。
改完 street/ 或 brand 的 css、js，上線前在專案根目錄跑一次：python3 street/stamp.py
暮卜先知、早謀遠算的 sw.js 也要各加一號。"""
import hashlib, pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
pat = re.compile(r'((?:href|src)=")((?:\.\./)*)((?:street/[\w-]+|brand|street)\.(?:css|js))(?:\?v=[0-9a-f]+)?(")')
def tag(m):
    f = root / m[3]
    if not f.exists(): sys.exit(f'找不到 {m[3]}')
    return f'{m[1]}{m[2]}{m[3]}?v={hashlib.sha256(f.read_bytes()).hexdigest()[:8]}{m[4]}'
n = 0
for p in sorted(root.rglob('*.html')):
    if '.git' in p.parts: continue
    b = p.read_bytes()
    try: old = b.decode('utf-8')
    except UnicodeDecodeError: continue
    new = pat.sub(tag, old)
    if new != old: p.write_bytes(new.encode('utf-8')); n += 1
print(f'改了 {n} 頁')

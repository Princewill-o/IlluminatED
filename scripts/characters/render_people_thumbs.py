#!/usr/bin/env python3
"""Renders every Locker picture from the people kit.

Start `npx next dev -p 3130`, then: pip install playwright pillow && python3 scripts/characters/render_people_thumbs.py
"""
import base64, io, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright

OUT = os.path.join(os.path.dirname(__file__), "../../public/world3d/people/thumbs")
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3130/dev/characters?mode=thumbs"
os.makedirs(OUT, exist_ok=True)
with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    p = b.new_page(); p.goto(URL, timeout=180000); p.wait_for_function("window.__ready", timeout=90000)
    jobs = p.evaluate("window.__jobs().length"); names = []
    for i in range(jobs):
        name, url = p.evaluate("async i => { const [n, a, f, c] = window.__jobs()[i]; return [n, await window.__thumb(a, f, 288, c)]; }", i)
        im = Image.open(io.BytesIO(base64.b64decode(url.split(",", 1)[1])))
        im.save(os.path.join(OUT, name + ".webp"), quality=82, method=6); names.append(name)
    b.close()
print(len(names), "pictures")

/**
 * Pictures of rooms in a second or two, without running the whole game.
 *
 *   ESBUILD=/home/claude/tools/node_modules/esbuild/lib/main.js \
 *   node scripts/preview-room.mjs role-barber [more ids...] [--at x,y] [--out folder]
 *
 * Writes <id>.png: the whole room, and <id>-near.png: the game's own view from --at (default: the entrance).
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const args = process.argv.slice(2), flag = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args.splice(i, 2)[1]; };
const at = flag("--at", ""), out = path.resolve(flag("--out", "/tmp/rooms")), ids = args;
const esbuild = await import(process.env.ESBUILD ?? (fs.existsSync("/home/claude/tools/node_modules/esbuild/lib/main.js") ? "/home/claude/tools/node_modules/esbuild/lib/main.js" : "esbuild"));
fs.mkdirSync(out, { recursive: true });
const bundle = await (esbuild.build ?? esbuild.default.build)({ entryPoints: ["scripts/lib/room-preview.ts"], bundle: true, write: false, format: "iife", alias: { "@": path.resolve("src"), "server-only": path.resolve("scripts/lib/empty.mjs") }, define: { "process.env.NODE_ENV": '"production"' }, logLevel: "error", loader: { ".json": "json" } });
const js = bundle.outputFiles[0].text;
const server = http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  if (url === "/") return res.end("<!doctype html><style>body{margin:0}</style><script src=/app.js></script>");
  if (url === "/app.js") return res.end(js);
  const file = path.join("public", url);
  if (!fs.existsSync(file)) { res.statusCode = 404; return res.end(); }
  res.setHeader("content-type", url.endsWith(".json") ? "application/json" : "application/octet-stream"); fs.createReadStream(file).pipe(res);
}).listen(0);
const port = server.address().port;
const py = `
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
  b=pw.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--disable-dev-shm-usage"]);p=b.new_page(viewport={"width":1100,"height":720})
  p.on("pageerror",lambda e:print("ERROR",str(e)[:400]));p.on("console",lambda m:m.type=="error" and print("ERROR",m.text[:300]))
  p.goto("http://localhost:${port}/")
  for id in sys.argv[1:]:
    for view in ("","-near"):
      ok=p.evaluate("([id,near,at])=>window.shoot(id,near,at)",[id,view!="", "${at}"])
      if not ok: print(id,"has no design or map");break
      p.screenshot(path=f"${out}/{id}{view}.png")
  b.close()
`;
const child = spawn("python3", ["-c", py, ...ids], { stdio: "inherit" });
child.on("exit", (code) => { server.close(); server.closeAllConnections?.(); console.log(`pictures in ${out}`); process.exit(code ?? 0); });

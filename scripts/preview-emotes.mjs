/**
 * Pictures of emotes without running the game.
 *   node scripts/preview-emotes.mjs            one sheet of every emote, five moments each
 *   node scripts/preview-emotes.mjs gait:1.4   walking or running at a speed, side and front
 *   node scripts/preview-emotes.mjs --thumbs   the little pictures for the wheel, in public/emotes
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

import { projectData } from "./lib/project-data.mjs";

const thumbs = process.argv.includes("--thumbs"), ids = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const all = [...projectData("src/game/core/emotes.ts").EMOTE_LIST].map((e) => e.id);
const local = "/home/claude/tools/node_modules/esbuild/lib/main.js", esbuild = await import(process.env.ESBUILD ?? (fs.existsSync(local) ? local : "esbuild"));
const bundle = await (esbuild.build ?? esbuild.default.build)({ entryPoints: ["scripts/lib/emote-preview.ts"], bundle: true, write: false, format: "iife", alias: { "@": path.resolve("src") }, define: { "process.env.NODE_ENV": '"production"' }, logLevel: "error" });
const server = http.createServer((req, res) => {
  if (req.url === "/") return res.end("<!doctype html><script src=/app.js></script>");
  if (req.url === "/app.js") return res.end(bundle.outputFiles[0].text);
  const file = path.join("public", req.url); if (!fs.existsSync(file)) { res.statusCode = 404; return res.end(); }
  fs.createReadStream(file).pipe(res);
}).listen(0);
const out = thumbs ? "public/emotes" : "/tmp/emotes"; fs.mkdirSync(out, { recursive: true });
const py = `
import sys,base64
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
  b=pw.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--disable-dev-shm-usage"]);p=b.new_page()
  p.on("pageerror",lambda e:print("ERROR",str(e)[:400]));p.goto("http://localhost:${server.address().port}/")
  for id in [a for a in sys.argv[1:] if a.startswith("gait:")]:
    open("/tmp/emotes/"+id.replace(":","-")+".png","wb").write(base64.b64decode(p.evaluate("s=>window.gait(s,190,230)",float(id[5:])).split(",")[1]))
  for id in [a for a in sys.argv[1:] if not a.startswith("gait:")]:
    i=p.evaluate("id=>window.info(id)",id);L=i["length"]
    d=p.evaluate("([id,t,w,h,s])=>window.frame(id,t,w,h,s)",[id,[i["still"]] if ${thumbs ? "True" : "False"} else [L*f for f in (.12,.3,.48,.66,.84)],${thumbs ? "160,160,True" : "230,250,False"}])
    open(f"${out}/{id}.${thumbs ? "webp" : "png"}","wb").write(base64.b64decode(d.split(",")[1]))
  b.close()
`;
spawn("python3", ["-c", py, ...(ids.length ? ids : all)], { stdio: "inherit" }).on("exit", (code) => { server.close(); server.closeAllConnections?.(); console.log(`pictures in ${out}`); process.exit(code ?? 0); });

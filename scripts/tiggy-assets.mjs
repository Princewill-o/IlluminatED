import { mkdirSync, copyFileSync } from "node:fs";
const destination = "public/tiggy-study/vendor/";
mkdirSync(destination, { recursive: true });
for (const [path, file] of Object.entries({
  "pdfjs-dist/build/pdf.min.mjs": "pdf.mjs",
  "pdfjs-dist/build/pdf.worker.min.mjs": "worker.mjs",
  "pdfjs-dist/LICENSE": "pdf-license.txt",
  "fflate/umd/index.js": "zip.js",
  "fflate/LICENSE": "zip-license.txt",
}))
  copyFileSync("node_modules/" + path, destination + file);

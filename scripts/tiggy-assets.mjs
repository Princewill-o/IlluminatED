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

// Reuse the homepage typefaces for the static workspace.
for (const file of [
  "archivo/Archivo-Display.woff2",
  "dm-sans/DMSans-Regular.woff2",
  "dm-sans/DMSans-Bold.woff2",
]) {
  copyFileSync("fonts/" + file, destination + file.split("/")[1]);
}

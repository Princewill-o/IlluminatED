import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import ts from "typescript";

const nodeRequire = createRequire(import.meta.url);

/**
 * Loads a TypeScript file with chosen imports replaced. Other project imports
 * are loaded the same way; packages are the real ones. Fresh on every call, so
 * module-level settings read from process.env can be tested.
 */
export function loadTs(file, stubs = {}, cache = new Map()) {
  const absolute = path.resolve(file);
  if (cache.has(absolute)) return cache.get(absolute);
  if (absolute.endsWith(".json")) return JSON.parse(fs.readFileSync(absolute, "utf8"));
  const module = { exports: {} };
  cache.set(absolute, module.exports);
  const require = (name) => {
    if (name in stubs) return stubs[name];
    if (name === "server-only") return {};
    if (!name.startsWith("@/") && !name.startsWith(".")) return nodeRequire(name);
    const base = name.startsWith("@/") ? path.resolve("src", name.slice(2)) : path.resolve(path.dirname(absolute), name);
    const target = [base, `${base}.ts`, `${base}/index.ts`].find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
    if (!target) throw new Error(`Can't load ${name} from ${file}`);
    return loadTs(target, stubs, cache);
  };
  const { outputText } = ts.transpileModule(fs.readFileSync(absolute, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  });
  new Function("exports", "require", "module", outputText)(module.exports, require, module);
  return module.exports;
}

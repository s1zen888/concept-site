/* Сборка для показа: js/app.v5.js и css/styles.v5.css с версией в имени —
   браузер не подставит из кеша файлы прошлой версии (v4 лежала по тем же путям).
   Запуск: npm i -D esbuild && node tools/build-release.mjs */
import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";
const root = new URL("..", import.meta.url), read = (p) => readFile(new URL(p, root), "utf8");
await build({ entryPoints: [new URL("js/app.js", root).pathname], bundle: true, format: "esm", minify: true, target: "es2022", outfile: new URL("js/app.v5.js", root).pathname, legalComments: "none" });
const css = (await Promise.all(["base", "components", "pages", "motion"].map((n) => read(`css/${n}.css`)))).join("\n");
await writeFile(new URL("css/styles.v5.css", root), css);
console.log("js/app.v5.js, css/styles.v5.css");

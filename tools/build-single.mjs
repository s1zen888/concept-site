/* Сборка однофайловой версии: dist/ispace-v4-single.html
   Нужен esbuild:  npm i -D esbuild   затем   node tools/build-single.mjs
   Все модули и стили встраиваются в один HTML; Three.js по-прежнему
   подгружается с jsDelivr только при открытии 3D-просмотра. */
import { build } from "esbuild";
import { readFile, writeFile, mkdir } from "node:fs/promises";

const root = new URL("..", import.meta.url);
const read = (p) => readFile(new URL(p, root), "utf8");

const js = await build({
  entryPoints: [new URL("js/app.js", root).pathname],
  bundle: true, format: "esm", write: false, minify: true, target: "es2022",
  external: ["three", "three/addons/*"], legalComments: "none",
});
const css = (await Promise.all(["tokens", "base", "components", "pages", "motion"].map((n) => read(`css/${n}.css`)))).join("\n");
let html = await read("index.html");
html = html
  .replace(/\s*<link rel="stylesheet" href="css\/[^"]+">/g, "")
  .replace("</head>", `<style>\n${css}\n</style>\n</head>`)
  .replace('<script type="module" src="js/app.js"></script>', () => `<script type="module">\n${js.outputFiles[0].text.replace(/<\/script/gi, "<\\/script")}</script>`);
await mkdir(new URL("dist/", root), { recursive: true });
await writeFile(new URL("dist/ispace-v4-single.html", root), html);
console.log("dist/ispace-v4-single.html", (html.length / 1024).toFixed(1), "KB");

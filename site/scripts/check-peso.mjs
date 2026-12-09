// Limita o peso do JavaScript e do CSS de cada página (npm run check:peso, depois do build): lê o
// HTML de out/, soma o gzip de cada <script src> e <link rel="stylesheet"> e exige que o JavaScript
// fique abaixo de MAX_JS_KB. Os scripts nomodule (os polyfills que o Next acrescenta) não entram na
// conta, porque só navegadores antigos os baixam e os atuais os ignoram; aparecem à parte, na linha
// de cada página. Sem dependências.
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { gzipSync } from "node:zlib";

const OUT = path.resolve("out");
const MAX_JS_KB = 160;
const MAX_CSS_KB = 30;
const PAGES = ["pt-br/index.html", "en/index.html", "nl/index.html", "pt-br/projetos/index.html"];

if (!existsSync(OUT)) {
  console.error("check:peso: out/ não existe (correr npm run build antes).");
  process.exit(1);
}

const kb = (n) => (n / 1024).toFixed(1);
const errors = [];
for (const rel of PAGES) {
  const html = await readFile(path.join(OUT, rel), "utf8");
  // o React escreve o atributo como noModule="": a comparação ignora a caixa das letras
  const tags = [...html.matchAll(/<script[^>]*\ssrc="([^"]+\.js[^"]*)"[^>]*>/g)];
  const js = new Set(tags.filter((m) => !/\snomodule/i.test(m[0])).map((m) => m[1]));
  const legacy = new Set(tags.filter((m) => /\snomodule/i.test(m[0])).map((m) => m[1]));
  const css = new Set(
    [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map((m) => m[1]),
  );
  const size = async (urls) => {
    let total = 0;
    for (const u of urls) total += gzipSync(await readFile(path.join(OUT, u.split("?")[0]))).length;
    return total;
  };
  const [jsBytes, cssBytes, legacyBytes] = [await size(js), await size(css), await size(legacy)];
  console.log(
    `${rel.padEnd(28)} JS ${kb(jsBytes).padStart(6)} KB gzip (${js.size} arquivos) · CSS ${kb(cssBytes).padStart(5)} KB gzip · HTML ${kb(gzipSync(html).length)} KB gzip · polyfills nomodule, fora da conta: ${kb(legacyBytes)} KB`,
  );
  if (jsBytes > MAX_JS_KB * 1024)
    errors.push(`${rel}: JS de ${kb(jsBytes)} KB passa de ${MAX_JS_KB} KB.`);
  if (cssBytes > MAX_CSS_KB * 1024)
    errors.push(`${rel}: CSS de ${kb(cssBytes)} KB passa de ${MAX_CSS_KB} KB.`);
}
if (errors.length) {
  console.error(`check:peso FALHOU:\n  - ${errors.join("\n  - ")}`);
  process.exit(1);
}
console.log(`check:peso OK (limites: JS ${MAX_JS_KB} KB, CSS ${MAX_CSS_KB} KB, gzip).`);

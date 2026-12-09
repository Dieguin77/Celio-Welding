// Lista as frases repetidas na mesma página do site gerado (out/). Sem dependências.
// Uso (dentro de site/, depois do build):  npm run check:repeticoes [-- --stats]
//
// O cliente pediu um site mais objetivo: cada informação aparece uma só vez por página. O script lê
// o texto visível de cada página (sem menu, rodapé, botões, scripts nem estilos), parte-o em frases e
// falha se uma frase de ≥ 5 palavras aparecer mais de uma vez na mesma página. Com --stats mostra
// também, para as páginas em português, quantas secções, blocos de texto e palavras tem cada uma
// (medida informativa, para comparar antes e depois de simplificar; não falha).
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const OUT = path.resolve("out");
const MIN_WORDS = 5;
const SHOW_STATS = process.argv.includes("--stats");
const stats = [];

async function* htmlFiles(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* htmlFiles(p);
    else if (e.name.endsWith(".html")) yield p;
  }
}

const entities = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#x27;": "'",
  "&nbsp;": " ",
};
const decode = (s) =>
  s
    .replace(/&(?:amp|lt|gt|quot|nbsp);|&#x27;/g, (m) => entities[m])
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));

/** Blocos de texto visível da página (um por parágrafo, título, item de lista…). */
function blocks(html) {
  let h = html.replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, " ");
  h = h.replace(/<(header|footer|nav|button)\b[\s\S]*?<\/\1>/gi, " ");
  h = h.replace(
    /<\/?(p|h[1-6]|li|ul|ol|div|section|article|main|figure|figcaption|blockquote|dl|dt|dd|br)\b[^>]*>/gi,
    "\n",
  );
  h = h.replace(/<[^>]+>/g, " ");
  return decode(h)
    .split("\n")
    .map((t) => t.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}
const words = (s) => s.split(/\s+/).filter(Boolean);
const sentences = (b) => b.split(/(?<=[.!?])\s+/).map((s) => s.trim());
const norm = (s) => s.toLowerCase().replace(/[.!?]+$/g, "");

if (!existsSync(OUT)) {
  console.error("out/ não existe (correr npm run build antes de check:repeticoes).");
  process.exit(1);
}

let pages = 0;
let withRepeats = 0;
let total = 0;
const report = [];
for await (const file of htmlFiles(OUT)) {
  const rel = path.relative(OUT, file).replaceAll("\\", "/");
  if (rel === "404.html" || rel === "_not-found.html" || rel === "index.html") continue;
  const bl = blocks(await readFile(file, "utf8"));
  pages++;
  const seen = new Map();
  for (const b of bl)
    for (const s of sentences(b)) {
      if (words(s).length < MIN_WORDS) continue;
      const k = norm(s);
      seen.set(k, seen.get(k) ?? { text: s, n: 0 });
      seen.get(k).n++;
    }
  const repeats = [...seen.values()].filter((v) => v.n > 1);
  if (repeats.length) {
    withRepeats++;
    total += repeats.length;
    report.push({ rel, repeats });
  }
  if (SHOW_STATS && /^pt-pt\/(index|servicos\/.*)\.html$/.test(rel)) {
    const html = await readFile(file, "utf8");
    stats.push({
      rel: rel.replace(/\/index\.html$/, "/"),
      sections: (html.match(/<section\b/gi) ?? []).length,
      blocks: bl.filter((b) => words(b).length >= 3).length,
      words: bl.reduce((n, b) => n + words(b).length, 0),
    });
  }
}

if (SHOW_STATS) {
  console.log("página                                       secções  blocos  palavras");
  for (const t of stats.sort((x, y) => x.rel.localeCompare(y.rel)))
    console.log(
      `${t.rel.padEnd(44)} ${String(t.sections).padStart(7)} ${String(t.blocks).padStart(7)} ${String(t.words).padStart(9)}`,
    );
}

for (const { rel, repeats } of report) {
  console.log(`\n${rel}`);
  for (const r of repeats) console.log(`  ${r.n}× «${r.text}»`);
}
console.log(
  `\ncheck:repeticoes: ${pages} páginas, ${withRepeats} com frases repetidas (${total} frases).`,
);
if (total > 0) {
  console.error("check:repeticoes FALHOU: há frases de ≥ 5 palavras repetidas na mesma página.");
  process.exit(1);
}
console.log("check:repeticoes OK");

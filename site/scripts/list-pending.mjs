// Lista tudo o que está por confirmar com o Célio (src/lib/pending.json) e onde cada dado entra.
// Nada específico sobre esses dados está no código: o repositório é público.
// Uso: npm run pendentes
import { readFile } from "node:fs/promises";
import path from "node:path";

const list = JSON.parse(await readFile(path.resolve("src/lib/pending.json"), "utf8"));
console.log("POR CONFIRMAR COM O CÉLIO (ocultos no site até a confirmação)\n");
for (const p of list) console.log(`  ${p.id.padEnd(15)} ${p.onde}\n  ${"".padEnd(15)} ${p.nota}\n`);
console.log(`${list.length} itens pendentes.`);

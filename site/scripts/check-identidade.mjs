// Garante que o visual da CR Welding continua sendo o da CR Welding. O site da Motrinpipes (mesmo
// setor, mesma referência) é a base técnica, mas o visual é outro. Falha se o código (src/) trouxer:
//  - algo da Motrinpipes: Barlow, o azul-aço #0b1522, as classes zone-dark, gborder, t-kicker…;
//  - algo do site antigo da CR Welding que o manual da marca contraria: o amarelo #F1C40F e o fundo
//    claro #F6F7F4, a fonte Space Grotesk;
//  - os clichês que o plano manda evitar: caixa alta (uppercase), «excelência técnica», «presença
//    internacional», textos de modelo não preenchido.
// Também confere que as únicas fontes carregadas são as da Titillium Web.
// Uso: npm run check:identidade
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const SRC = path.resolve("src");
// Cada regra: [padrão, motivo, arquivos onde ela não vale (opcional)]. O registro de pendências cita o
// lema do logotipo justamente para dizer ao Célio o que falta confirmar; ele nunca é exibido no site.
const FORBIDDEN = [
  [/barlow/i, "fonte da Motrinpipes (Barlow)"],
  [/#0b1522/i, "azul-aço da Motrinpipes"],
  [
    /zone-dark|gborder|t-kicker|surface-steel|btn-steel|logo-glow/,
    "classe do visual da Motrinpipes",
  ],
  [/SplitHeading|Parallax/, "componente do visual da Motrinpipes"],
  [/#f1c40f/i, "amarelo genérico do site antigo (o ouro da marca é #E4AC32)"],
  [/#f6f7f4/i, "fundo claro do site antigo (a marca é 90% escura)"],
  [/space[ -]?grotesk/i, "fonte do site antigo"],
  [
    /\buppercase\b|text-transform:\s*uppercase/,
    "caixa alta (o plano evita etiqueta em caixa alta)",
  ],
  [
    /excelência técnica|presença internacional|technical excellence|international presence/i,
    "frase vazia que o plano manda evitar",
  ],
  [/dado em consolidação|disponível sob consulta/i, "texto de modelo não preenchido"],
  [
    /Industrial Construction|Industrial Technology/,
    "lema do logotipo ainda sem confirmação (lib/pending.json → tagline)",
    ["src/lib/pending.json"],
  ],
];
const errors = [];

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

for await (const file of walk(SRC)) {
  const rel = path.relative(process.cwd(), file).replaceAll("\\", "/");
  if (/\.woff2$/.test(file)) {
    if (!/titillium-web-.*\.woff2$/.test(file))
      errors.push(`${rel}: fonte que não é a Titillium Web.`);
    continue;
  }
  if (!/\.(ts|tsx|css|json)$/.test(file) || /\.test\.ts$/.test(file)) continue;
  const lines = (await readFile(file, "utf8")).split(/\r?\n/);
  lines.forEach((line, i) => {
    for (const [re, why, skip = []] of FORBIDDEN)
      if (re.test(line) && !skip.includes(rel)) errors.push(`${rel}:${i + 1}: ${why}.`);
  });
}

if (errors.length) {
  console.error(`check:identidade FALHOU (${errors.length}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log("check:identidade OK: nada da Motrinpipes, do site antigo nem dos clichês no código.");

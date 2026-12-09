// Verifica a integridade das fotos do cliente e do que se gera delas. Dependência: sharp (para o hash
// percetual). Uso (dentro de site/):  npm run check:fotos [-- --require-out]
//
//  1. Cada foto do manifesto (src/lib/photos.json) tem o original em ../assets/brand/ e todas as
//     saídas: public/obras/NN-<largura>.webp (as larguras que não ampliam), a pré-visualização
//     desfocada em src/lib/blur-data.json e as imagens de partilha (public/og/, 1200×630).
//  2. Nenhuma foto do manifesto é cópia de outra: nem byte a byte (a 07 é a 06 reenviada, e por isso
//     fica de fora) nem a mesma fotografia recomprimida (hash percetual dHash).
//  3. Todo id usado no código (photo("NN"), blurProps("NN"), listas em photos.ts) existe no manifesto.
//  4. Depois do build: out/ só referencia fotos e imagens de partilha que existem. Sem out/, esta
//     parte é saltada, a não ser com --require-out.
// Sai com código 1 se houver erros; os avisos (originais fora do manifesto) não falham.
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SITE = path.resolve(import.meta.dirname, "..");
const SRC = path.resolve(SITE, "..", "assets", "brand");
const OBRAS = path.join(SITE, "public", "obras");
const OG = path.join(SITE, "public", "og");
const OUT = path.join(SITE, "out");
const WIDTHS = [640, 828, 1200, 1600, 2400];
const OG_PAGES = ["home", "projects"];
const REQUIRE_OUT = process.argv.includes("--require-out");
const DHASH_MAX = 10; // bits de diferença (de 64) abaixo dos quais duas fotos são «a mesma»
const errors = [];
const warnings = [];

const manifest = JSON.parse(await readFile(path.join(SITE, "src/lib/photos.json"), "utf8"));
const blur = JSON.parse(await readFile(path.join(SITE, "src/lib/blur-data.json"), "utf8"));
const ids = Object.keys(manifest);

// 1. saídas
for (const id of ids) {
  const original = path.join(SRC, manifest[id].file);
  if (!existsSync(original)) errors.push(`Falta o original ${manifest[id].file} em assets/brand/.`);
  for (const w of WIDTHS.filter((w) => w <= manifest[id].max)) {
    if (!existsSync(path.join(OBRAS, `${id}-${w}.webp`)))
      errors.push(`Falta public/obras/${id}-${w}.webp (npm run fotos).`);
  }
  if (!blur[id])
    errors.push(`Foto ${id} sem pré-visualização em src/lib/blur-data.json (npm run fotos).`);
  if (!/^\d+% \d+%$/.test(manifest[id].focus)) errors.push(`Foto ${id}: ponto de foco inválido.`);
}
for (const page of OG_PAGES) {
  const f = path.join(OG, `${page}.jpg`);
  if (!existsSync(f)) errors.push(`Falta public/og/${page}.jpg (npm run fotos).`);
  else {
    const m = await sharp(f).metadata();
    if (m.width !== 1200 || m.height !== 630)
      errors.push(`public/og/${page}.jpg não tem 1200×630.`);
  }
}

// 2. nenhuma foto repetida
const sha = new Map();
for (const id of ids) {
  const f = path.join(SRC, manifest[id].file);
  if (!existsSync(f)) continue;
  const h = createHash("sha256")
    .update(await readFile(f))
    .digest("hex");
  sha.set(h, [...(sha.get(h) ?? []), id]);
}
for (const group of sha.values())
  if (group.length > 1)
    errors.push(
      `Fotos ${group.join(" e ")} são o mesmo arquivo: tire a cópia de src/lib/photos.json.`,
    );

async function dhash(file) {
  const { data } = await sharp(file)
    .rotate()
    .greyscale()
    .resize(9, 8, { fit: "fill" })
    .raw()
    .toBuffer({ resolveWithObject: true });
  let bits = "";
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) bits += data[y * 9 + x] < data[y * 9 + x + 1] ? "1" : "0";
  return bits;
}
const hashes = {};
for (const id of ids) {
  const f = path.join(SRC, manifest[id].file);
  if (existsSync(f)) hashes[id] = await dhash(f);
}
let closest = { d: 64, pair: "" };
for (const a of Object.keys(hashes))
  for (const b of Object.keys(hashes)) {
    if (a >= b) continue;
    let d = 0;
    for (let i = 0; i < 64; i++) if (hashes[a][i] !== hashes[b][i]) d++;
    if (d < closest.d) closest = { d, pair: `${a} e ${b}` };
    if (d <= DHASH_MAX)
      errors.push(`Fotos ${a} e ${b} parecem a mesma fotografia (dHash a ${d} bits de 64).`);
  }

// originais fora do manifesto: só aviso (a 07 é cópia da 06)
if (existsSync(SRC)) {
  const inManifest = new Set(ids.map((id) => manifest[id].file));
  for (const f of await readdir(SRC))
    if (/^foto-cr-\d+\.jpe?g$/i.test(f) && !inManifest.has(f))
      warnings.push(`${f} não está no manifesto.`);
}

// 3. ids usados no código
async function* sources(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* sources(p);
    else if (/\.(ts|tsx)$/.test(e.name) && !/\.test\./.test(e.name)) yield p;
  }
}
for await (const file of sources(path.join(SITE, "src"))) {
  const src = await readFile(file, "utf8");
  const rel = path.relative(SITE, file).replaceAll("\\", "/");
  for (const m of src.matchAll(/\b(?:photo|blurProps|photoFocus|blurOf)\(\s*"(\d+)"/g))
    if (!(m[1] in manifest)) errors.push(`${rel}: foto ${m[1]} não existe no manifesto.`);
  if (rel.endsWith("lib/photos.ts"))
    for (const m of src.matchAll(
      /(?:railPhotos|detailPhotos|HERO_PHOTO)[^=]*=\s*\[?\s*((?:"\d+",?\s*)+)\]?/g,
    ))
      for (const n of m[1].matchAll(/"(\d+)"/g))
        if (!(n[1] in manifest)) errors.push(`${rel}: foto ${n[1]} não existe no manifesto.`);
}

// 4. out/
async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}
if (existsSync(OUT)) {
  const refs = new Set();
  for await (const f of walk(OUT)) {
    if (!/\.(html|txt|xml)$/.test(f)) continue;
    const text = await readFile(f, "utf8");
    for (const m of text.matchAll(/\/(?:obras|og)\/[\w.-]+\.(?:webp|jpg)/g)) refs.add(m[0]);
  }
  const before = errors.length;
  for (const r of refs) {
    // `/obras/NN.webp` (sem largura) é a prop src do <Image> dentro do payload do React: o loader a troca
    // por `/obras/NN-<largura>.webp` no navegador. Nesse caso confere-se o id no manifesto; as
    // referências com largura (srcset, preload, imagem de partilha) têm de existir como arquivo.
    const bare = r.match(/^\/obras\/(\d+)\.webp$/);
    if (bare) {
      if (!(bare[1] in manifest))
        errors.push(`out/ usa a foto ${bare[1]}, que não está no manifesto.`);
    } else if (!existsSync(path.join(OUT, r))) {
      errors.push(`out/ referencia ${r}, que não existe.`);
    }
  }
  if (errors.length === before)
    console.log(
      `check:fotos: out/ referencia ${refs.size} imagens (ids e arquivos), todas válidas.`,
    );
} else if (REQUIRE_OUT) {
  errors.push("out/ não existe (correr npm run build antes de check:fotos --require-out).");
}

for (const w of warnings) console.warn(`aviso: ${w}`);
if (errors.length) {
  console.error(`check:fotos FALHOU (${errors.length}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(
  `check:fotos OK: ${ids.length} fotos, todas as saídas presentes, nenhuma repetida (par mais parecido: ${closest.pair}, ${closest.d} bits).`,
);

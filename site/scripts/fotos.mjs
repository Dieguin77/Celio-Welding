// Gera, a partir das fotos do cliente em ../assets/brand/, tudo o que o site usa delas:
//   public/obras/NN-<largura>.webp   WebP nas larguras 640, 828, 1200, 1600 e 2400 px, sem ampliar
//   src/lib/blur-data.json           pré-visualização desfocada (LQIP) de cada foto, em data URL
//   public/og/home.jpg, projects.jpg imagens de partilha (1200×630, sem texto, com a linha de solda)
// A lista de fotos, a largura máxima e o ponto de foco vêm de src/lib/photos.json (a mesma que o
// código lê). O Next não faz isto no build (exportação estática, sem otimizador de imagens).
// Uso (dentro de site/):  npm run fotos           gera tudo
//                         ... -- --if-missing      só gera se faltar alguma saída (prebuild/predev)
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SITE = path.resolve(import.meta.dirname, "..");
const SRC = path.resolve(SITE, "..", "assets", "brand");
const OBRAS = path.join(SITE, "public", "obras");
const OG = path.join(SITE, "public", "og");
const BLUR = path.join(SITE, "src", "lib", "blur-data.json");
const WIDTHS = [640, 828, 1200, 1600, 2400];
const OG_PAGES = { home: "11", projects: "09" };

const manifest = JSON.parse(await readFile(path.join(SITE, "src/lib/photos.json"), "utf8"));
const mark = JSON.parse(await readFile(path.join(SITE, "src/lib/logo-mark.json"), "utf8"));
const ids = Object.keys(manifest);
const widthsOf = (id) => WIDTHS.filter((w) => w <= manifest[id].max);

const expected = [
  ...ids.flatMap((id) => widthsOf(id).map((w) => path.join(OBRAS, `${id}-${w}.webp`))),
  ...Object.keys(OG_PAGES).map((p) => path.join(OG, `${p}.jpg`)),
  BLUR,
];
if (process.argv.includes("--if-missing")) {
  const blurOk =
    existsSync(BLUR) && Object.keys(JSON.parse(await readFile(BLUR, "utf8"))).length === ids.length;
  if (blurOk && expected.every((f) => existsSync(f))) {
    console.log("fotos: saídas já existem (use `npm run fotos` para regenerar).");
    process.exit(0);
  }
}

if (!existsSync(SRC)) {
  console.error(`fotos: pasta de originais não encontrada: ${SRC}`);
  process.exit(1);
}
await mkdir(OBRAS, { recursive: true });
await mkdir(OG, { recursive: true });

const original = (id) => path.join(SRC, manifest[id].file);

// 1. WebP
let files = 0;
for (const id of ids) {
  if (!existsSync(original(id))) {
    console.error(`fotos: falta o original ${manifest[id].file}`);
    process.exit(1);
  }
  for (const w of widthsOf(id)) {
    await sharp(original(id))
      .rotate()
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: 76, effort: 5 })
      .toFile(path.join(OBRAS, `${id}-${w}.webp`));
    files++;
  }
}

// 2. Pré-visualização desfocada: 16 px de largura, ≈ 250 caracteres cada
const blur = {};
for (const id of ids) {
  const buf = await sharp(original(id))
    .rotate()
    .resize({ width: 16 })
    .webp({ quality: 40 })
    .toBuffer();
  blur[id] = `data:image/webp;base64,${buf.toString("base64")}`;
}
await writeFile(BLUR, JSON.stringify(blur, null, 2) + "\n");

// 3. Imagens de partilha: foto escurecida + marca + linha de solda estática (sem texto)
const W = 1200;
const H = 630;
const GOLD = "#E4AC32";
const overlay = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="v" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#00010D" stop-opacity=".82"/>
      <stop offset="1" stop-color="#00010D" stop-opacity=".35"/>
    </linearGradient>
    <filter id="g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#v)"/>
  <svg x="64" y="56" width="105" height="69" viewBox="${mark.viewBox}">
    ${mark.paths.map((d) => `<path fill="${GOLD}" d="${d}"/>`).join("")}
  </svg>
  <path d="M 116 140 V 470 a 22 22 0 0 0 22 22 H 640" fill="none" stroke="${GOLD}" stroke-width="3"/>
  <circle cx="640" cy="492" r="9" fill="${GOLD}" filter="url(#g)"/>
  <circle cx="640" cy="492" r="4" fill="#FFF6DC"/>
</svg>`);
for (const [page, id] of Object.entries(OG_PAGES)) {
  const [fx, fy] = manifest[id].focus.split(" ").map((p) => parseFloat(p) / 100);
  const meta = await sharp(original(id)).rotate().metadata();
  const scale = Math.max(W / meta.width, H / meta.height);
  const rw = Math.round(meta.width * scale);
  const rh = Math.round(meta.height * scale);
  await sharp(original(id))
    .rotate()
    .resize(rw, rh)
    .extract({
      left: Math.min(rw - W, Math.max(0, Math.round(rw * fx - W / 2))),
      top: Math.min(rh - H, Math.max(0, Math.round(rh * fy - H / 2))),
      width: W,
      height: H,
    })
    .composite([{ input: overlay }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(OG, `${page}.jpg`));
}

console.log(
  `fotos: ${files} WebP, ${ids.length} pré-visualizações e ${Object.keys(OG_PAGES).length} imagens de partilha.`,
);

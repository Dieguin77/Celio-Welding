// Passo depois do build (o npm corre-o sozinho a seguir a `npm run build`). Sem dependências.
//
//  1. CSP por página: põe em cada HTML de out/ um <meta http-equiv="Content-Security-Policy"> logo a
//     seguir ao <meta charset>, com o hash (sha256) de cada script inline executável dessa página
//     (o arranque do Turbopack, os blocos self.__next_f do React e o redirecionamento da entrada /).
//     Os scripts de dados (JSON-LD) não correm, por isso não entram. Por página, e não no _headers,
//     porque os hashes mudam de página para página. Pode correr outra vez: substitui o <meta>.
//  2. out/_headers (Cloudflare Pages e Netlify), sempre: cabeçalhos de segurança em todas as
//     respostas (o que o <meta> não consegue: frame-ancestors, HSTS, nosniff…) e cache longa para
//     /_next/static/ (arquivos com hash no nome). Com NEXT_PUBLIC_NOINDEX=1 (prévia para o
//     cliente) junta X-Robots-Tag: noindex, nofollow. O GitHub Pages ignora este arquivo.
//
// Um serviço novo de fora (analytics, mapa embutido) tem de entrar em csp.mjs, senão o navegador
// bloqueia-o. `npm run check:csp` confirma o resultado.
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  CHARSET,
  CSP_META,
  headersFile,
  htmlFiles,
  inlineScriptHashes,
  pagePolicy,
} from "./csp.mjs";

const OUT = path.resolve("out");
const NOINDEX = process.env.NEXT_PUBLIC_NOINDEX === "1";

if (!existsSync(OUT)) {
  console.error("post-build: out/ não existe.");
  process.exit(1);
}

let pages = 0;
let scripts = 0;
for await (const file of htmlFiles(OUT)) {
  const html = (await readFile(file, "utf8")).replace(CSP_META, "");
  if (!html.includes(CHARSET)) {
    console.error(`post-build: ${path.relative(OUT, file)} não tem ${CHARSET}; CSP por pôr.`);
    process.exit(1);
  }
  const hashes = inlineScriptHashes(html);
  const meta = `<meta http-equiv="Content-Security-Policy" content="${pagePolicy(hashes)}"/>`;
  await writeFile(
    file,
    html.replace(CHARSET, () => CHARSET + meta),
  );
  pages++;
  scripts += hashes.length;
}

await writeFile(path.join(OUT, "_headers"), headersFile({ noindex: NOINDEX }));
console.log(
  `post-build: CSP em ${pages} páginas (${scripts} scripts inline com hash); out/_headers escrito` +
    `${NOINDEX ? " (com X-Robots-Tag: noindex, nofollow)" : ""}.`,
);

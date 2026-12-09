// Confirma a política de segurança do build (npm run check:csp, no CI, depois do build). Sem
// dependências. Falha se:
//  - um HTML de out/ não tiver exatamente um <meta> de CSP, antes do primeiro <script>;
//  - um script inline executável não tiver o seu hash na CSP da página (o navegador bloqueá-lo-ia
//    e o site ficava sem JavaScript: o conteúdo com entrada animada não aparecia);
//  - houver atributos de evento inline (onclick="…") ou ligações javascript: (a CSP bloqueia-os);
//  - out/_headers faltar ou não tiver os cabeçalhos de segurança e a cache de /_next/static/.
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { CSP_META, htmlFiles, inlineScriptHashes } from "./csp.mjs";

const OUT = path.resolve("out");
const errors = [];

if (!existsSync(OUT)) {
  console.error("check:csp: out/ não existe (correr npm run build antes).");
  process.exit(1);
}

let pages = 0;
for await (const file of htmlFiles(OUT)) {
  const rel = path.relative(OUT, file).replaceAll("\\", "/");
  const html = await readFile(file, "utf8");
  pages++;
  const metas = [...html.matchAll(CSP_META)];
  if (metas.length !== 1) {
    errors.push(`${rel}: ${metas.length} <meta> de CSP (devia ter 1).`);
    continue;
  }
  const firstScript = html.indexOf("<script");
  if (firstScript !== -1 && metas[0].index > firstScript)
    errors.push(`${rel}: a CSP vem depois do primeiro <script> (não o protegeria).`);
  const policy = metas[0][1];
  const allowed = new Set(policy.match(/'sha256-[^']+'/g) ?? []);
  const needed = inlineScriptHashes(html.replace(CSP_META, ""));
  for (const h of needed) if (!allowed.has(h)) errors.push(`${rel}: script inline sem hash ${h}.`);
  for (const h of allowed)
    if (!needed.includes(h)) errors.push(`${rel}: hash ${h} sem script correspondente.`);
  for (const m of html.matchAll(/<[a-z][^>]*?\s(on[a-z]+)=/gi))
    errors.push(`${rel}: atributo de evento inline ${m[1]}= (bloqueado pela CSP).`);
  if (/href=["']\s*javascript:/i.test(html))
    errors.push(`${rel}: ligação javascript: (bloqueada pela CSP).`);
}

const headersPath = path.join(OUT, "_headers");
if (!existsSync(headersPath)) errors.push("out/_headers não existe.");
else {
  const headers = await readFile(headersPath, "utf8");
  for (const needed of [
    "frame-ancestors 'none'",
    "Strict-Transport-Security:",
    "X-Content-Type-Options: nosniff",
    "Referrer-Policy:",
    "Permissions-Policy:",
    "/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable",
  ]) {
    if (!headers.includes(needed)) errors.push(`out/_headers sem «${needed.split("\n")[0]}».`);
  }
}

if (errors.length) {
  console.error(`check:csp FALHOU (${errors.length}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`check:csp OK: ${pages} páginas com CSP e hashes certos; out/_headers completo.`);

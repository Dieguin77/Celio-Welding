// Política de segurança (CSP) e cabeçalhos do site estático. Partilhado por post-build.mjs (que os
// escreve) e check-csp.mjs (que os confirma). Sem dependências e sem efeitos ao importar.
import { createHash } from "node:crypto";
import { readdir } from "node:fs/promises";
import path from "node:path";

/** <script> sem src: o conteúdo é o grupo 2. */
const SCRIPT = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g;
/** O <meta> que o post-build põe (para o substituir ao correr outra vez). */
export const CSP_META = /<meta http-equiv="Content-Security-Policy" content="([^"]*)"\/>/g;
/** O <meta> que abre o <head> do Next: a CSP fica logo a seguir, antes de qualquer script. */
export const CHARSET = '<meta charSet="utf-8"/>';

/** Hashes ('sha256-…') dos scripts inline executáveis de um HTML (sem os de dados, como o JSON-LD). */
export function inlineScriptHashes(html) {
  const hashes = new Set();
  for (const [, attrs, body] of html.matchAll(SCRIPT)) {
    const type = attrs.match(/\btype="([^"]*)"/)?.[1];
    if (type && !/^(text\/javascript|application\/javascript|module)$/i.test(type)) continue;
    hashes.add(`'sha256-${createHash("sha256").update(body, "utf8").digest("base64")}'`);
  }
  return [...hashes];
}

/** Política do <meta> de uma página, com os hashes dos seus scripts inline. */
export const pagePolicy = (hashes) =>
  [
    "default-src 'self'",
    `script-src 'self' ${hashes.join(" ")}`.trim(),
    // atributos style="--d: …" das animações e o <style> do <noscript>
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");

/** Conteúdo de out/_headers (Netlify e Cloudflare Pages; o GitHub Pages ignora este arquivo). */
export const headersFile = ({ noindex }) =>
  [
    "# Gerado por scripts/post-build.mjs: não editar à mão.",
    "/*",
    // o resto da CSP (scripts, estilos, ligações) está no <meta> de cada página; frame-ancestors
    // só funciona num cabeçalho
    "  Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
    "  Strict-Transport-Security: max-age=31536000",
    "  X-Content-Type-Options: nosniff",
    "  X-Frame-Options: DENY",
    "  Referrer-Policy: strict-origin-when-cross-origin",
    "  Permissions-Policy: accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=(), browsing-topics=()",
    "  Cross-Origin-Opener-Policy: same-origin",
    ...(noindex ? ["  X-Robots-Tag: noindex, nofollow"] : []),
    "",
    // JS, CSS e fontes com hash no nome: nunca mudam, podem ficar um ano em cache
    "/_next/static/*",
    "  Cache-Control: public, max-age=31536000, immutable",
    "",
  ].join("\n");

/** Todos os .html de uma pasta, recursivamente. */
export async function* htmlFiles(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* htmlFiles(p);
    else if (e.name.endsWith(".html")) yield p;
  }
}

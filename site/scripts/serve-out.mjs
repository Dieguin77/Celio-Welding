// Serve o build estático (out/) para ver o site e para os testes de navegador. Sem dependências.
// Uso (dentro de site/):  npm run build && npm start   (ou: node scripts/serve-out.mjs [porta])
//
// Porta: argumento, senão a variável PORT, senão 3000. O `next start` não serve este site (com
// `output: "export"` o Next recusa-o), por isso o `npm start` aponta para aqui.
//
// Comporta-se como uma hospedagem estática com `trailingSlash: true`:
//  - /pt-br/projetos       → 301 para /pt-br/projetos/ (a pasta tem index.html);
//  - /x/ → x/index.html; um ficheiro existente é servido com o seu tipo;
//  - o que não existe → out/404.html com o código 404;
//  - nunca sai de out/ (caminhos com .. são recusados).
// NÃO é o ambiente final: não comprime, responde sempre `Cache-Control: no-cache` e trata as
// maiúsculas como o sistema de ficheiros (no Windows, /PT-BR/ serve /pt-br/; no Linux dá 404;
// o Netlify redireciona as maiúsculas para as minúsculas, com 301).
import { createReadStream, existsSync, statSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "out");
const PORT_ARG = process.argv[2] ?? process.env.PORT ?? "3000";
const PORT = Number(PORT_ARG);

if (!Number.isInteger(PORT) || PORT < 0 || PORT > 65535) {
  console.error(`Porta inválida: ${PORT_ARG}`);
  process.exit(1);
}
if (!existsSync(path.join(ROOT, "index.html"))) {
  console.error("out/ não existe (ou está vazio): correr `npm run build` antes de `npm start`.");
  process.exit(1);
}

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
};

/** O caminho fica dentro de out/? (a barra evita aceitar uma pasta vizinha como out-x/) */
const inside = (file) => file === ROOT || file.startsWith(ROOT + path.sep);

/** Ficheiro (não pasta) a servir para um caminho absoluto dentro de out/, ou null. */
function resolveFile(target) {
  if (!existsSync(target)) return null;
  if (statSync(target).isFile()) return target;
  const index = path.join(target, "index.html");
  return existsSync(index) ? index : null;
}

const server = http.createServer((req, res) => {
  let url;
  let target;
  try {
    url = new URL(req.url ?? "/", "http://localhost");
    target = path.join(ROOT, decodeURIComponent(url.pathname));
  } catch {
    res.writeHead(400).end("Pedido inválido");
    return;
  }
  if (!inside(target)) target = null; // fora de out/: 404

  // pasta sem barra final: redireciona (como as hospedagens com trailingSlash). O Location usa o
  // caminho como veio (codificado), nunca o descodificado.
  if (
    target &&
    !url.pathname.endsWith("/") &&
    existsSync(target) &&
    statSync(target).isDirectory()
  ) {
    res.writeHead(301, { Location: `${url.pathname}/${url.search}` }).end();
    return;
  }

  let file = target && resolveFile(target);
  let status = 200;
  if (!file) {
    file = path.join(ROOT, "404.html");
    status = 404;
  }
  const type = TYPES[path.extname(file)] ?? "application/octet-stream";
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-cache" });
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  const stream = createReadStream(file);
  stream.on("error", () => res.destroy());
  stream.pipe(res);
});

server.on("error", (err) => {
  console.error(
    err.code === "EADDRINUSE"
      ? `A porta ${PORT} está ocupada: escolher outra (npm start -- 3001, ou a variável PORT).`
      : err.message,
  );
  process.exit(1);
});
server.listen(PORT, () => console.log(`out/ em http://localhost:${PORT}/ (Ctrl+C para sair)`));

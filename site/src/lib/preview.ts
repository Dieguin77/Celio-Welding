// Prévia para o cliente: com NEXT_PUBLIC_NOINDEX=1 o site fica fora dos motores de pesquisa (meta
// robots noindex, robots.txt a recusar tudo, sitemap vazio e X-Robots-Tag em out/_headers, escrito
// por scripts/post-build.mjs). Nunca ligar no site definitivo.
export const NOINDEX = process.env.NEXT_PUBLIC_NOINDEX === "1";

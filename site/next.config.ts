import path from "node:path";
import type { NextConfig } from "next";

// Prefixo do endereço, só se o site for publicado numa subpasta (ex.: GitHub Pages sem domínio
// próprio: NEXT_PUBLIC_BASE_PATH=/Celio-Welding). Na prévia (Cloudflare Pages) fica vazio.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  ...(basePath ? { basePath } : {}),
  // As fotos já saem otimizadas de scripts/fotos.mjs (WebP em 640, 828, 1200, 1600 e 2400 px, sem
  // ampliar). Sem otimizador na exportação estática, o `srcset` só existe com um loader próprio
  // (src/lib/image-loader.ts). Os degraus de `deviceSizes` são os ficheiros que existem.
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [640, 828, 1200, 1600, 2400],
    imageSizes: [320],
  },
  // Página 404 de todo o site em app/global-not-found.tsx: há dois layouts raiz ((root) e [lang]).
  experimental: {
    globalNotFound: true,
  },
  turbopack: {
    // o repositório tem outro package-lock.json na raiz (site estático antigo): fixa a raiz aqui
    root: path.resolve(import.meta.dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

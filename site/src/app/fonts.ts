import localFont from "next/font/local";

// Titillium Web, a fonte oficial da marca, servida pelo próprio site: o build não depende do Google
// Fonts nem da rede. Arquivos woff2 do subconjunto latino (tem os acentos do português e do
// holandês), copiados do @fontsource/titillium-web; licença SIL Open Font License 1.1 em
// app/fonts/OFL.txt. Só os pesos usados: 400 (texto), 600 (menu, legendas em itálico) e 700 (títulos
// e marca). O Next gera uma fonte de recurso com as métricas ajustadas à Arial, para o texto não
// saltar quando a fonte chega.
const titillium = localFont({
  src: [
    { path: "./fonts/titillium-web-400-normal-latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/titillium-web-600-normal-latin.woff2", weight: "600", style: "normal" },
    { path: "./fonts/titillium-web-600-italic-latin.woff2", weight: "600", style: "italic" },
    { path: "./fonts/titillium-web-700-normal-latin.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-titillium",
  display: "swap",
  adjustFontFallback: "Arial",
  // o Next pré-carrega todos os arquivos declarados acima: por isso só entram os pesos que o CSS usa
  preload: true,
});

/** Classe que define `--font-titillium`: vai no `<html>`. */
export const fontVariables = titillium.variable;

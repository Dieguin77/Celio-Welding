import { LOCALE_STORAGE_KEY, defaultLocale, localeInfo, locales } from "@/i18n/config";
import { homePath } from "@/i18n/routes";

// Entrada por "/": vai para o idioma que o visitante escolheu antes (gravado só pelo seletor); senão,
// para o primeiro idioma do site que o navegador pede (navigator.languages); senão, para o idioma
// por defeito. Só aqui se lê a preferência: uma URL já localizada nunca é redirecionada. Sem
// JavaScript, o <noscript> e as ligações levam ao idioma por defeito. A tabela id → página inicial
// vem de `homePath`, para o script não repetir a regra.
const homes = Object.fromEntries(locales.map((l) => [l, homePath(l)]));
const script = `(function(){var h=${JSON.stringify(homes)},d=${JSON.stringify(defaultLocale)},t=h[d];try{var s=localStorage.getItem(${JSON.stringify(LOCALE_STORAGE_KEY)});if(Object.prototype.hasOwnProperty.call(h,s)){t=h[s]}else{var n=navigator.languages||[navigator.language];for(var i=0;i<n.length;i++){var c=String(n[i]).toLowerCase().split("-")[0],k=Object.keys(h).filter(function(x){return x.toLowerCase().split("-")[0]===c})[0];if(k){t=h[k];break}}}}catch(e){}location.replace(t+location.hash)})()`;

export default function Entry() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <noscript>
        <meta httpEquiv="refresh" content={`0;url=${homePath(defaultLocale)}`} />
      </noscript>
      <main className="grid min-h-dvh place-items-center px-5 text-center">
        <ul className="t-lead flex gap-6">
          {locales.map((l) => (
            <li key={l}>
              <a href={homePath(l)} hrefLang={localeInfo[l].hrefLang} className="link-line">
                {localeInfo[l].name}
              </a>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}

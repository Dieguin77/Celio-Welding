import type { MetadataRoute } from "next";
import { NOINDEX } from "@/lib/preview";
import { BASE_PATH, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  // Prévia para o cliente: não indexa nada, mas deixa os robôs de pré-visualização de link
  // (LinkedIn, X, Facebook) lerem as imagens de partilha; o noindex continua no meta e no cabeçalho.
  if (NOINDEX) {
    return {
      rules: [
        { userAgent: ["LinkedInBot", "Twitterbot", "facebookexternalhit", "WhatsApp"], allow: "/" },
        { userAgent: "*", disallow: "/" },
      ],
    };
  }
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE_URL}${BASE_PATH}/sitemap.xml` };
}

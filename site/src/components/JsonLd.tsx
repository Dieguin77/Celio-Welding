import { jsonLdString } from "@/lib/jsonld";

/** <script type="application/ld+json"> com os dados já tratados por `lib/jsonld.ts`. */
export default function JsonLd({ data }: { data: object }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(data) }} />
  );
}

import { WHATSAPP_NUMBER } from "@/lib/cars";
import { fr } from "@/lib/i18n/fr";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export function SiteJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description: fr.meta.description,
        inLanguage: "fr-TN",
      },
      {
        "@type": "CarRental",
        "@id": `${SITE_URL}/#business`,
        name: SITE_NAME,
        url: SITE_URL,
        description: fr.meta.description,
        image: `${SITE_URL}/icon-512.png`,
        telephone: `+${WHATSAPP_NUMBER}`,
        areaServed: {
          "@type": "Country",
          name: "Tunisia",
        },
        priceRange: "$$",
        availableLanguage: ["French", "Arabic"],
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

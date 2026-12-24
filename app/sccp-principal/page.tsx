import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteUrl } from "../site-config";

const brabasLayerIds = new Set([
  "df67ecab0618",
  "36d4c656fee1",
  "4d1882104353",
  "4ff7aa65d52a",
  "a71c5be830df",
  "libertadores-2026"
]);

export const metadata: Metadata = {
  title: "Atlas Geográfico do Corinthians: mapa histórico interativo",
  description:
    "Explore o Atlas Geográfico do ATLAS1910: mapa interativo com estádios, partidas, competições, deslocamentos e dados espaciais da história do Corinthians.",
  alternates: { canonical: "/sccp-principal/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "ATLAS1910",
    title: "Atlas Geográfico do Corinthians | ATLAS1910",
    description:
      "Navegue pelo mapa histórico do Corinthians: estádios, partidas, competições e presença da Fiel.",
    url: "/sccp-principal/",
    images: [{ url: "/opengraph-image/", alt: "ATLAS1910 - História do Corinthians em mapas" }]
  },
  twitter: {
    card: "summary_large_image",
    title: "Atlas Geográfico do Corinthians | ATLAS1910",
    description:
      "Explore estádios, partidas, competições, deslocamentos e dados do Corinthians em um mapa interativo.",
    images: ["/opengraph-image/"]
  }
};

export default async function MainMap({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (Array.isArray(value)) value.forEach((item) => params.append(key, item));
    else if (value !== undefined) params.set(key, value);
  }
  const query = params.toString();
  const subgroup = params.get("subgrupo") ?? "";
  const layer = params.get("camada") ?? "";
  if (
    subgroup.startsWith("estadios_brabas-")
    || subgroup.startsWith("competicoes_brabas-")
    || brabasLayerIds.has(layer)
  ) {
    redirect(`/as-brabas/${query ? `?${query}` : ""}`);
  }
  const source = `/mapa/sccp-principal.html${query ? `?${query}` : ""}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Atlas Geográfico do Corinthians | ATLAS1910",
    url: new URL("/sccp-principal/", siteUrl).toString(),
    description:
      "Mapa interativo do Corinthians no Atlas Geográfico, com camadas históricas de estádios, partidas, competições e torcidas.",
    isPartOf: {
      "@type": "WebSite",
      name: "ATLAS1910",
      url: siteUrl
    },
    inLanguage: "pt-BR"
  };

  return (
    <main className="map-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <h1 className="map-page-label">Atlas Geográfico do Corinthians: mapa histórico interativo</h1>
      <iframe
        title="WebGIS ATLAS1910 - acervo cartográfico do Corinthians"
        src={source}
        allow="geolocation"
      />
    </main>
  );
}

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
  title: { absolute: "Atlas em Mapa do Corinthians: mapa histórico interativo" },
  description:
    "Explore o Atlas em Mapa do ATLAS1910: mapa interativo com estádios, partidas, competições, deslocamentos e dados espaciais da história do Corinthians.",
  alternates: { canonical: "/sccp-principal/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "ATLAS1910",
    title: "Atlas em Mapa do Corinthians | ATLAS1910",
    description:
      "Navegue pelo mapa histórico do Corinthians: estádios, partidas, competições e presença da Fiel.",
    url: "/sccp-principal/",
    images: [{ url: "/opengraph-image/", alt: "ATLAS1910 - História do Corinthians em mapas" }]
  },
  twitter: {
    card: "summary_large_image",
    title: "Atlas em Mapa do Corinthians | ATLAS1910",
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
    name: "Atlas em Mapa do Corinthians | ATLAS1910",
    url: new URL("/sccp-principal/", siteUrl).toString(),
    description:
      "Mapa interativo do Corinthians no Atlas em Mapa, com camadas históricas de estádios, partidas, competições e torcidas.",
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
      <h1 className="map-page-label">Atlas em Mapa do Corinthians: mapa histórico interativo</h1>
      <iframe
        title="WebGIS ATLAS1910 - acervo cartográfico do Corinthians"
        src={source}
        allow="geolocation"
      />
      <details className="map-sobre">
        <summary aria-label="Sobre este mapa">
          <span className="map-sobre-longo">Sobre este mapa</span>
          <span className="map-sobre-curto" aria-hidden="true">i</span>
        </summary>
        <div className="map-sobre-texto">
          <h2>Mapa do Corinthians: onde o Timão já jogou</h2>
          <p>
            Este mapa interativo reúne mais de 400 estádios onde o time masculino
            do Corinthians jogou desde 1910, no Brasil e no exterior. Toque em um
            ponto para ver partidas, resultados e gols naquele estádio.
          </p>
          <h3>Estádios com mais jogos do Corinthians</h3>
          <p>
            Pacaembu, Morumbi, Parque São Jorge (Fazendinha) e Neo Química Arena
            são os que mais receberam partidas registradas no mapa.
          </p>
          <h3>O que mais você encontra</h3>
          <p>
            As casas do clube, os países que o time visitou, as viagens da
            temporada 2026 e os núcleos da Fiel pelo mundo. Você também pode
            filtrar os jogos por competição.
          </p>
          <p>
            Veja também o <a href="/as-brabas/">mapa das Brabas</a>, do futebol
            feminino, e o <a href="/quiz/temporada2026/">quiz da temporada</a>.
          </p>
          <p className="map-sobre-fonte">Principal fonte dos jogos: Meu Timão.</p>
        </div>
      </details>
    </main>
  );
}

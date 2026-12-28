import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "../components/SiteFooter";
import { AtlasTopo } from "../components/AtlasTopo";
import { siteUrl } from "../site-config";
import encyclopedia from "./personagens-data.json";
import { LinhaDoTempo } from "./LinhaDoTempo";
import { getFatos, getRegua } from "./linha-do-tempo";
import "./linha-do-tempo.css";
import { PersonSearch } from "./PersonSearch";
import { serializeJsonLd } from "./seo";

export const metadata: Metadata = {
  title: { absolute: "Atlas em Linha do Tempo: personagens do Corinthians" },
  description:
    "Conheça jogadores, fundadores, dirigentes e outros personagens da história do Corinthians em perfis documentados por livros e fontes identificadas.",
  alternates: { canonical: "/enciclopedia/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "ATLAS1910",
    title: "Atlas em Linha do Tempo do Corinthians: personagens e histórias | ATLAS1910",
    description:
      "Uma enciclopédia corinthiana com perfis de jogadores, fundadores, dirigentes e personagens ligados à história do clube.",
    url: "/enciclopedia/"
  },
  twitter: {
    card: "summary_large_image",
    title: "Atlas em Linha do Tempo do Corinthians | ATLAS1910",
    description:
      "Perfis documentados de jogadores, fundadores, dirigentes e personagens da história corinthiana.",
    images: ["/opengraph-image/"]
  },
  robots: { index: true, follow: true, "max-image-preview": "large" }
};

export default function EncyclopediaPage() {
  const people = encyclopedia.people;
  const relatedEventCount = people.reduce(
    (total, person) => total + person.relatedEvents.length,
    0
  );
  const roleCount = new Set(people.flatMap((person) => person.categories)).size;
  const searchPeople = people.map((person) => ({
    id: person.id,
    slug: person.slug,
    name: person.name,
    categories: person.categories,
    entityType: person.entityType,
    summary: person.summary,
    aliases: person.aliases,
    source: {
      title: person.sources.map((source) => source.title).join(" · "),
      author: person.sources.length === 1 ? person.sources[0].author : null
    },
    portrait: person.portrait
      ? {
          src: person.portrait.src,
          alt: person.portrait.alt,
          credit: person.portrait.credit,
          sourceUrl: person.portrait.sourceUrl,
          license: person.portrait.license,
          licenseUrl: person.portrait.licenseUrl
        }
      : null,
    relatedEventCount: person.relatedEvents.length
  }));
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Atlas em Linha do Tempo do Corinthians: Enciclopédia corinthiana",
    description: metadata.description,
    url: new URL("/enciclopedia/", siteUrl).toString(),
    inLanguage: "pt-BR",
    numberOfItems: people.length,
    isPartOf: {
      "@type": "WebSite",
      name: "ATLAS1910",
      url: siteUrl
    }
  };
  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Atlas em Linha do Tempo",
        item: new URL("/enciclopedia/", siteUrl).toString()
      }
    ]
  };

  return (
    <div className="site-shell lt-pagina">
      <AtlasTopo inicio />
      <h1 className="sr-only">Atlas em Linha do Tempo do Corinthians</h1>
      <LinhaDoTempo
        iniciais={getFatos().filter((fato) => fato.grupo === "1910")}
        regua={getRegua()}
      />
      <main className="encyclopedia-main" id="personagens">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbData) }}
        />
        <header className="encyclopedia-hero">
          <h2>Personagens do Corinthians</h2>
          <p className="encyclopedia-lead">
            Uma enciclopédia corinthiana em construção: pesquise jogadores,
            fundadores, dirigentes, torcedores e outros personagens. Os perfis
            conectam trajetórias e acontecimentos a livros e registros
            do acervo, com as fontes identificadas para consulta.
          </p>
        </header>
        <div className="encyclopedia-stats" aria-label="Resumo do acervo">
          <div>
            <strong>{people.length}</strong>
            <span>perfis catalogados</span>
          </div>
          <div>
            <strong>{relatedEventCount}</strong>
            <span>vínculos com registros</span>
          </div>
          <div>
            <strong>{roleCount}</strong>
            <span>categorias catalogadas</span>
          </div>
        </div>
        <p className="encyclopedia-occurrence-index-link">
          <Link href="/enciclopedia/ocorrencias/">
            Ver os registros organizados por livro e fonte
            <span aria-hidden="true">↗</span>
          </Link>
        </p>
        <div className="encyclopedia-editorial-note">
          <strong>Sobre esta edição</strong>
          <p>
            Esta edição reúne as pessoas identificáveis nos catálogos dos livros.
            Quando ainda não há texto biográfico revisado, o artigo apresenta os
            registros e os livros de referência sem inventar uma trajetória.
            Entidades coletivas e registros cuja identidade não permite confirmar
            que se trata de uma pessoa não são apresentados como personagens.
            Registros de livros diferentes permanecem separados até que sua
            identidade possa ser conciliada com segurança; a fonte de cada perfil
            aparece no card e no artigo.
          </p>
        </div>
        <PersonSearch people={searchPeople} />
      </main>
      <SiteFooter />
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "../../components/SiteFooter";
import { SiteHeader } from "../../components/SiteHeader";
import { siteUrl } from "../../site-config";
import { getOccurrences, occurrencePath } from "../events";
import { serializeJsonLd } from "../seo";
import { TimelineExplorer, type TimelineYear } from "./TimelineExplorer";

export const metadata: Metadata = {
  title: "Ocorrências documentadas da história do Corinthians",
  description:
    "Explore ocorrências históricas do Corinthians catalogadas por fonte, período e personagens, com páginas individuais e referências do acervo.",
  alternates: { canonical: "/enciclopedia/ocorrencias/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "ATLAS1910",
    title: "Ocorrências documentadas | Atlas Histórico ATLAS1910",
    description:
      "Índice de ocorrências históricas do Corinthians, com links para artigos, personagens e fontes do acervo.",
    url: "/enciclopedia/ocorrencias/"
  },
  robots: { index: true, follow: true, "max-image-preview": "large" }
};

export default function OccurrencesIndexPage() {
  const occurrences = getOccurrences();
  const groups = new Map<
    string,
    ReturnType<typeof getOccurrences>
  >();

  for (const occurrence of occurrences) {
    const sourceTitle = occurrence.sourceTitle || "Fonte não identificada";
    const sourceEvents = groups.get(sourceTitle) ?? [];
    sourceEvents.push(occurrence);
    groups.set(sourceTitle, sourceEvents);
  }

  const orderedGroups = [...groups.entries()]
    .map(([sourceTitle, occurrences]) => [
      sourceTitle,
      occurrences.sort(
        (a, b) =>
          (a.date || "9999").localeCompare(b.date || "9999", "pt-BR") ||
          a.title.localeCompare(b.title, "pt-BR")
      )
    ] as const)
    .sort(([sourceA], [sourceB]) => sourceA.localeCompare(sourceB, "pt-BR"));

  const timeline = new Map<string, TimelineYear["entries"]>();
  for (const occurrence of occurrences) {
    const year = occurrence.date?.match(/(?:^|\D)((?:18|19|20)\d{2})(?=\D|$)/)?.[1];
    if (!year) continue;

    const entries = timeline.get(year) ?? [];
    entries.push({
      id: occurrence.id,
      title: occurrence.title,
      href: occurrencePath(occurrence),
      date: occurrence.date || year,
      type: occurrence.type,
      pages: occurrence.pages
    });
    timeline.set(year, entries);
  }
  const timelineYears: TimelineYear[] = [...timeline.entries()]
    .map(([year, entries]) => ({
      year,
      entries: entries.sort(
        (a, b) =>
          a.date.localeCompare(b.date, "pt-BR") ||
          a.title.localeCompare(b.title, "pt-BR")
      )
    }))
    .sort((a, b) => a.year.localeCompare(b.year));

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Ocorrências documentadas da história do Corinthians",
    description: metadata.description,
    url: new URL("/enciclopedia/ocorrencias/", siteUrl).toString(),
    inLanguage: "pt-BR",
    numberOfItems: occurrences.length,
    isPartOf: {
      "@type": "WebSite",
      name: "Atlas Histórico do Corinthians",
      url: new URL("/enciclopedia/", siteUrl).toString()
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
        name: "Atlas Histórico",
        item: new URL("/enciclopedia/", siteUrl).toString()
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "Ocorrências",
        item: new URL("/enciclopedia/ocorrencias/", siteUrl).toString()
      }
    ]
  };

  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="encyclopedia-main">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbData) }}
        />
        <nav className="encyclopedia-breadcrumbs" aria-label="Navegação estrutural">
          <Link href="/">Início</Link>
          <span aria-hidden="true">/</span>
          <Link href="/enciclopedia/">Atlas Histórico</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Ocorrências</span>
        </nav>
        <header className="encyclopedia-occurrence-hero">
          <div className="encyclopedia-occurrence-hero-copy">
            <span className="eyebrow">ATLAS1910 · Memória corinthiana</span>
            <h1>Histórias que formam o Corinthians</h1>
            <p className="encyclopedia-lead">
              Explore acontecimentos, personagens e momentos registrados nos
              livros e periódicos do acervo. Cada história tem sua própria
              página e conecta você às pessoas e fontes relacionadas.
            </p>
          </div>
          <div className="encyclopedia-occurrence-hero-mark" aria-hidden="true">
            <span>1910</span>
            <i />
            <small>Atlas Histórico</small>
          </div>
        </header>
        <div className="encyclopedia-occurrence-overview" aria-label="Resumo do catálogo">
          <div>
            <strong>{occurrences.length}</strong>
            <span>histórias catalogadas</span>
          </div>
          <div>
            <strong>{orderedGroups.length}</strong>
            <span>livros e fontes</span>
          </div>
          <p>
            Navegue pelos anos ou escolha uma fonte para ver seus registros. As
            ocorrências permanecem ligadas aos personagens e às referências do
            acervo.
          </p>
        </div>
        <TimelineExplorer years={timelineYears} />
        <div className="encyclopedia-occurrence-index-heading">
          <div>
            <span className="eyebrow">Explore o acervo documental</span>
            <h2>Histórias por fonte</h2>
          </div>
          <span>Selecione uma fonte para abrir os registros</span>
        </div>
        <div className="encyclopedia-occurrence-source-groups">
          {orderedGroups.map(([sourceTitle, occurrences]) => (
            <details
              className="encyclopedia-occurrence-source-group"
              key={sourceTitle}
            >
              <summary>
                <span className="encyclopedia-occurrence-book-icon" aria-hidden="true">
                  ↗
                </span>
                <span className="encyclopedia-occurrence-book-title">
                  <strong>{sourceTitle}</strong>
                  <small>{occurrences.length} histórias neste livro</small>
                </span>
                <span className="encyclopedia-occurrence-book-action">
                  Ver histórias
                </span>
              </summary>
              <ol>
                {occurrences.map((occurrence) => (
                  <li key={occurrence.id}>
                    <Link
                      className="encyclopedia-occurrence-index-item"
                      href={occurrencePath(occurrence)}
                    >
                      <span className="encyclopedia-occurrence-index-meta">
                        {occurrence.date || "Período não informado"}
                        {occurrence.type && (
                          <span>{occurrence.type}</span>
                        )}
                      </span>
                      <strong>{occurrence.title}</strong>
                      <small>
                        {occurrence.pages
                          ? occurrence.pages.startsWith("PDF p. ")
                            ? occurrence.pages
                            : `Referência nas páginas ${occurrence.pages}`
                          : `Registro ${occurrence.id}`}
                      </small>
                      <span className="encyclopedia-occurrence-index-arrow" aria-hidden="true">
                        ↗
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </details>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

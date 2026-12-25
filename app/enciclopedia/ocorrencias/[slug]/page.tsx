import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "../../../components/SiteFooter";
import { AtlasTopo } from "../../../components/AtlasTopo";
import { estadioPath, getEstadioDoLugar } from "../../../estadios/dados";
import { siteUrl } from "../../../site-config";
import {
  getOccurrenceBySlug,
  getOccurrences,
  getRelatedOccurrences,
  occurrencePath,
  occurrenceSlug
} from "../../events";
import { formatarData, getFato, getRegua, getVizinhos } from "../../linha-do-tempo";
import { LUGARES, linkDoPeriodo, nomeDoPeriodo } from "../../linha-do-tempo-tipos";
import "../../linha-do-tempo.css";
import { Regua } from "../../Regua";
import { isOccurrenceIndexable, occurrencePageTitle, serializeJsonLd } from "../../seo";

function formatConfidence(value: string) {
  switch (value.toLocaleLowerCase("pt-BR")) {
    case "high":
      return "alta";
    case "medium":
      return "média";
    case "low":
      return "baixa";
    default:
      return value;
  }
}

const CONFERENCIAS: Record<string, { titulo: string; texto: string }> = {
  confirmado: {
    titulo: "Outra fonte confirma",
    texto: "Uma fonte independente traz a mesma informação."
  },
  repetido: {
    titulo: "Outra fonte diz o mesmo",
    texto:
      "Não sabemos se ela pesquisou por conta própria ou repetiu o mesmo material; por isso não conta como prova independente."
  },
  divergente: {
    titulo: "As fontes não concordam",
    texto: "Mantemos as duas versões até que um documento da época resolva a dúvida."
  }
};

export function generateStaticParams() {
  return getOccurrences().map((occurrence) => ({
    slug: occurrenceSlug(occurrence)
  }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const occurrence = getOccurrenceBySlug(slug);
  if (!occurrence) return {};

  const tituloRepetido = getOccurrences().some(
    (other) => other.id !== occurrence.id && other.title === occurrence.title
  );
  const title = occurrencePageTitle(
    occurrence.title,
    tituloRepetido ? getFato(occurrence.id).ano : null
  );
  const descriptionSource = [
    occurrence.summary,
    occurrence.date ? `Período: ${occurrence.date}.` : "",
    occurrence.sourceTitle ? `Fonte: ${occurrence.sourceTitle}.` : ""
  ]
    .filter(Boolean)
    .join(" ");
  const description =
    descriptionSource.length <= 160
      ? descriptionSource
      : `${descriptionSource.slice(0, 157).replace(/\s+\S*$/, "")}...`;
  const canonical = occurrencePath(occurrence);

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    robots: {
      index: isOccurrenceIndexable(occurrence),
      follow: true,
      "max-image-preview": "large"
    },
    openGraph: {
      type: "article",
      locale: "pt_BR",
      siteName: "ATLAS1910",
      title,
      description,
      url: canonical,
      images: ["/opengraph-image/"]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/opengraph-image/"]
    }
  };
}

export default async function OccurrenceArticlePage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const occurrence = getOccurrenceBySlug(slug);
  if (!occurrence) notFound();

  const articleUrl = new URL(occurrencePath(occurrence), siteUrl).toString();
  const relatedOccurrences = getRelatedOccurrences(occurrence.id);
  const { conferencia } = occurrence;
  const fato = getFato(occurrence.id);
  const estadio = fato.lugar ? getEstadioDoLugar(fato.lugar) : undefined;
  const { anterior, proximo } = getVizinhos(occurrence.id);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: occurrence.title,
    description: occurrence.summary,
    mainEntityOfPage: articleUrl,
    articleSection: occurrence.type || "História do Corinthians",
    inLanguage: "pt-BR",
    author: { "@type": "Organization", name: "ATLAS1910" },
    publisher: { "@type": "Organization", name: "ATLAS1910" },
    isPartOf: {
      "@type": "WebSite",
      name: "Atlas em Linha do Tempo do Corinthians",
      url: new URL("/enciclopedia/", siteUrl).toString()
    },
    citation: [
      occurrence.sourceTitle,
      occurrence.sourceAuthor,
      occurrence.pages
        ? occurrence.pages.startsWith("PDF p. ")
          ? occurrence.pages
          : `páginas ${occurrence.pages}`
        : null
    ]
      .filter(Boolean)
      .join(" — "),
    about: {
      "@type": "Thing",
      name: occurrence.title,
      description: occurrence.summary
    },
    mentions: occurrence.people.map((person) => ({
      "@type": "Person",
      name: person.name,
      url: new URL(
        `/enciclopedia/personagens/${person.slug}/`,
        siteUrl
      ).toString()
    }))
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
      },
      {
        "@type": "ListItem",
        position: 3,
        name: occurrence.title,
        item: articleUrl
      }
    ]
  };

  return (
    <div className="site-shell lt-pagina">
      <AtlasTopo />
      <Regua {...getRegua()} periodo={fato.grupo} />
      <main className="encyclopedia-main encyclopedia-article">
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
          <Link href="/enciclopedia/">Atlas em Linha do Tempo</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{occurrence.title}</span>
        </nav>
        <div className="lt-artigo-topo">
          <Link
            className="lt-botao"
            href={`${linkDoPeriodo(fato.grupo)}&fato=${encodeURIComponent(fato.id)}`}
          >
            ‹ {nomeDoPeriodo(fato.grupo)} na linha do tempo
          </Link>
          {fato.lugar && (
            <a className="lt-botao principal" href={`/sccp-principal/?local=${fato.lugar}`}>
              Ver no mapa: {LUGARES[fato.lugar]}
            </a>
          )}
          {estadio && (
            <Link className="lt-botao" href={estadioPath(estadio)}>
              Jogos neste estádio
            </Link>
          )}
        </div>
        <article className="encyclopedia-occurrence-article">
          <header className="encyclopedia-article-header">
            <span className="eyebrow">Uma história do Atlas em Linha do Tempo</span>
            <h1>{occurrence.title}</h1>
            <div className="encyclopedia-occurrence-meta">
              {occurrence.date && (
                <span className="encyclopedia-occurrence-date">
                  <span aria-hidden="true">◷</span>
                  {formatarData(occurrence.date)}
                </span>
              )}
              {occurrence.type && (
                <span className="encyclopedia-occurrence-type">
                  {occurrence.type}
                </span>
              )}
              <span>Registro {occurrence.id}</span>
            </div>
          </header>

          <div className="encyclopedia-occurrence-content-grid">
            <div className="encyclopedia-occurrence-main-column">
              <section
                className="encyclopedia-article-section encyclopedia-occurrence-story"
                aria-labelledby="occurrence-summary-title"
              >
                <span className="eyebrow">O registro</span>
                <h2 id="occurrence-summary-title">O que aconteceu</h2>
                <p className="encyclopedia-summary">{occurrence.summary}</p>
                {occurrence.uncertainty && (
                  <aside className="encyclopedia-review-note">
                    <strong>Nota de conferência</strong>
                    <p>{occurrence.uncertainty}</p>
                  </aside>
                )}
              </section>

              {conferencia && (
                <section
                  className="encyclopedia-article-section encyclopedia-occurrence-evidence"
                  aria-labelledby="occurrence-check-title"
                >
                  <span className="eyebrow">Conferência em outras fontes</span>
                  <h2 id="occurrence-check-title">
                    {CONFERENCIAS[conferencia.resultado].titulo}
                  </h2>
                  <p>{conferencia.fonte}</p>
                  {conferencia.observacao && <p>{conferencia.observacao}</p>}
                  <p>
                    <small>
                      {conferencia.alcance === "jogo" &&
                        "Conferimos só o jogo, a data e o placar. "}
                      {CONFERENCIAS[conferencia.resultado].texto}
                    </small>
                  </p>
                  {conferencia.links.length > 0 && (
                    <p>
                      <small>
                        Onde conferir:{" "}
                        {conferencia.links.map((link, index) => (
                          <span key={link.url}>
                            {index > 0 && " · "}
                            <a href={link.url} target="_blank" rel="noopener noreferrer">
                              {link.nome}
                            </a>
                          </span>
                        ))}
                      </small>
                    </p>
                  )}
                </section>
              )}

              {occurrence.sourceEvidence &&
                occurrence.sourceEvidence.length > 0 && (
                  <section
                    className="encyclopedia-article-section encyclopedia-occurrence-evidence"
                    aria-labelledby="occurrence-evidence-title"
                  >
                    <span className="eyebrow">Fonte primária</span>
                    <h2 id="occurrence-evidence-title">
                      Referências e páginas consultadas
                    </h2>
                    <ol>
                      {occurrence.sourceEvidence.map((source, index) => {
                        const pageReferences = [
                          source.printedPages.length
                            ? `página impressa ${source.printedPages.join(", ")}`
                            : null,
                          source.pdfPages.length
                            ? `PDF p. ${source.pdfPages.join(", ")}`
                            : null
                        ].filter(Boolean);

                        return (
                          <li key={`${occurrence.id}-evidence-${index}`}>
                            {source.citation && <strong>{source.citation}</strong>}
                            {source.evidence && <p>{source.evidence}</p>}
                            {pageReferences.length > 0 && (
                              <small>{pageReferences.join(" · ")}</small>
                            )}
                            {source.uncertainty && (
                              <p className="encyclopedia-occurrence-evidence-note">
                                Observação: {source.uncertainty}
                              </p>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  </section>
                )}

              {relatedOccurrences.length > 0 && (
                <section
                  className="encyclopedia-article-section encyclopedia-occurrence-related"
                  aria-labelledby="nearby-occurrences-title"
                >
                  <div className="encyclopedia-occurrence-section-heading">
                    <div>
                      <span className="eyebrow">Continue explorando</span>
                      <h2 id="nearby-occurrences-title">
                        Histórias relacionadas
                      </h2>
                    </div>
                    <Link href="/enciclopedia/ocorrencias/">
                      Ver catálogo <span aria-hidden="true">↗</span>
                    </Link>
                  </div>
                  <ul className="encyclopedia-event-list encyclopedia-nearby-events">
                    {relatedOccurrences.map(
                      ({ occurrence: related, sharedPeople }) => (
                        <li key={related.id}>
                          <article>
                            <Link
                              className="encyclopedia-nearby-event-link"
                              href={occurrencePath(related)}
                            >
                              {related.title}
                              <span aria-hidden="true">↗</span>
                            </Link>
                            <p>
                              {[related.date, related.type]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                            <small>
                              Em comum:{" "}
                              {sharedPeople.map((person) => person.name).join(", ")}
                            </small>
                          </article>
                        </li>
                      )
                    )}
                  </ul>
                </section>
              )}
            </div>

            <aside className="encyclopedia-occurrence-sidebar">
              <section
                className="encyclopedia-occurrence-source-card"
                aria-labelledby="occurrence-source-title"
              >
                <span className="encyclopedia-occurrence-card-icon" aria-hidden="true">
                  I
                </span>
                <h2 id="occurrence-source-title">Fonte desta história</h2>
                <h3>{occurrence.sourceTitle}</h3>
                {occurrence.sourceAuthor && (
                  <p>{occurrence.sourceAuthor}</p>
                )}
                {occurrence.pages && (
                  <p className="encyclopedia-occurrence-source-pages">
                    {occurrence.pages.startsWith("PDF p. ")
                      ? occurrence.pages
                      : `Páginas ${occurrence.pages}`}
                  </p>
                )}
                <div className="encyclopedia-occurrence-source-note">
                  <p>Identificador do registro: {occurrence.id}</p>
                  {occurrence.confidence && (
                    <p>
                      Conferência da extração:{" "}
                      {formatConfidence(occurrence.confidence)}
                    </p>
                  )}
                  <small>
                    Resumo editorial do catálogo; não é transcrição da fonte.
                  </small>
                </div>
              </section>

              {occurrence.people.length > 0 && (
                <section
                  className="encyclopedia-occurrence-people"
                  aria-labelledby="occurrence-people-title"
                >
                  <span className="eyebrow">Conectados a esta história</span>
                  <h2 id="occurrence-people-title">Personagens</h2>
                  <ul>
                    {occurrence.people.map((person) => (
                      <li key={person.slug}>
                        <Link href={`/enciclopedia/personagens/${person.slug}/`}>
                          <span className="encyclopedia-occurrence-person-initial" aria-hidden="true">
                            {person.name.charAt(0)}
                          </span>
                          <span>
                            <strong>{person.name}</strong>
                            <small>
                              {person.categories.join(" · ") || "Ver perfil"}
                            </small>
                          </span>
                          <span aria-hidden="true">↗</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </aside>
          </div>
        </article>
        <nav className="lt-vizinhos" aria-label="Outros fatos da linha do tempo">
          {anterior && (
            <Link className="lt-botao" href={anterior.href} prefetch={false}>‹ Anterior</Link>
          )}
          {proximo && (
            <Link className="lt-botao" href={proximo.href} prefetch={false}>Próximo fato ›</Link>
          )}
        </nav>
      </main>
      <SiteFooter />
    </div>
  );
}

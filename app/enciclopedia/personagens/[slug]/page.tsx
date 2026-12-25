import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "../../../components/SiteFooter";
import { AtlasTopo } from "../../../components/AtlasTopo";
import { siteUrl } from "../../../site-config";
import { FootballStats } from "./FootballStats";
import encyclopedia from "../../personagens-data.json";
import { occurrencePath, tituloCurto } from "../../events";
import { formatarData, formatConfidence } from "../../linha-do-tempo";
import { isProfileIndexable, serializeJsonLd, tituloDaBusca } from "../../seo";
import "../../linha-do-tempo.css";

type Person = (typeof encyclopedia.people)[number];
type PersonEvent = Person["relatedEvents"][number];

function normalizePersonName(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

const personNameCounts = new Map<string, number>();
for (const person of encyclopedia.people) {
  const key = normalizePersonName(person.name);
  personNameCounts.set(key, (personNameCounts.get(key) ?? 0) + 1);
}

function getPerson(slug: string): Person | undefined {
  return encyclopedia.people.find((person) => person.slug === slug);
}

function isHomonymousProfile(person: Person) {
  return (personNameCounts.get(normalizePersonName(person.name)) ?? 0) > 1;
}

function sourceDisambiguator(person: Person) {
  return person.source.author || person.source.title;
}

function pageLabels(person: Person) {
  return person.pages
    .map((page) => String(page))
    .filter(Boolean)
    .join(", ");
}

function isFootballRecordType(
  recordType: string
): recordType is "season" | "career" {
  return recordType === "season" || recordType === "career";
}

function isOneOf<T extends string>(
  value: string,
  choices: readonly T[]
): value is T {
  return choices.some((choice) => choice === value);
}

export function generateStaticParams() {
  return encyclopedia.people.map((person) => ({ slug: person.slug }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const person = getPerson(slug);
  if (!person) return {};

  const categories = person.categories.slice(0, 2).join(", ");
  const homonymContext = isHomonymousProfile(person)
    ? ` (${sourceDisambiguator(person)})`
    : "";
  const descriptionSource = person.summary
    ? `${person.name}${homonymContext} no Corinthians${categories ? ` (${categories})` : ""}: ${person.summary} Consulte trajetória e fontes do Atlas em Linha do Tempo ATLAS1910.`
    : `${person.name}${homonymContext}: perfil documental da história do Corinthians${categories ? ` (${categories})` : ""}, com registros e fontes do Atlas em Linha do Tempo ATLAS1910.`;
  const description =
    descriptionSource.length <= 160
      ? descriptionSource
      : `${descriptionSource.slice(0, 157).replace(/\s+\S*$/, "")}...`;
  const canonical = `/enciclopedia/personagens/${person.slug}/`;
  const fonte = sourceDisambiguator(person);
  const opcoesDeTitulo = isHomonymousProfile(person)
    ? [`${person.name} (${fonte})`, `${person.name} (${fonte.split(" ").at(-1)})`]
    : [
        `${person.name}: história no Corinthians`,
        `${person.name} no Corinthians`,
        person.name
      ];
  const title = opcoesDeTitulo[0];

  return {
    title: { absolute: tituloDaBusca(...opcoesDeTitulo) },
    description,
    alternates: { canonical },
    robots: {
      index: isProfileIndexable(person),
      follow: true,
      "max-image-preview": "large"
    },
    openGraph: {
      type: "article",
      locale: "pt_BR",
      siteName: "ATLAS1910",
      title: `${title} | Atlas em Linha do Tempo`,
      description,
      url: canonical,
      images: [
        {
          url: person.portrait?.src ?? "/opengraph-image/",
          alt: person.portrait?.alt ?? `Atlas em Linha do Tempo do Corinthians: ${person.name}`
        }
      ]
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ATLAS1910`,
      description,
      images: [person.portrait?.src ?? "/opengraph-image/"]
    }
  };
}

export default async function PersonArticlePage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const person = getPerson(slug);
  if (!person) notFound();

  const relatedEventGroups = Array.from(
    person.relatedEvents.reduce<Map<string, PersonEvent[]>>((groups, event) => {
      const category = event.type || "Outros registros";
      const events = groups.get(category) ?? [];
      events.push(event);
      groups.set(category, events);
      return groups;
    }, new Map<string, PersonEvent[]>())
  )
    .map(([category, events]) => [
      category,
      [...events].sort((a, b) =>
        (a.date || "9999").localeCompare(b.date || "9999", "pt-BR")
      )
    ] as const)
    .sort(([categoryA], [categoryB]) =>
      categoryA.localeCompare(categoryB, "pt-BR")
    );

  const articleUrl = new URL(
    `/enciclopedia/personagens/${person.slug}/`,
    siteUrl
  ).toString();
  const articleTitle = isHomonymousProfile(person)
    ? `${person.name}: registro documentado por ${sourceDisambiguator(person)}`
    : `${person.name}: história e registros no Corinthians`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: articleTitle,
    description: person.summary,
    mainEntityOfPage: articleUrl,
    author: { "@type": "Organization", name: "ATLAS1910" },
    publisher: { "@type": "Organization", name: "ATLAS1910" },
    isPartOf: {
      "@type": "WebSite",
      name: "Atlas em Linha do Tempo do Corinthians",
      url: new URL("/enciclopedia/", siteUrl).toString()
    },
    about: {
      "@type": "Person",
      name: person.name,
      description: person.summary,
      knowsAbout: person.categories,
      ...(person.portrait
        ? { image: new URL(person.portrait.src, siteUrl).toString() }
        : {})
    },
    ...(person.portrait
      ? {
          image: {
            "@type": "ImageObject",
            url: new URL(person.portrait.src, siteUrl).toString(),
            caption: person.portrait.alt
          }
        }
      : {}),
    keywords: [
      "história do Corinthians",
      "personagens corinthianos",
      ...person.categories
    ],
    inLanguage: "pt-BR"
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
      { "@type": "ListItem", position: 3, name: person.name, item: articleUrl }
    ]
  };
  const personCategories = new Set<string>(person.categories);
  const relatedPeople = encyclopedia.people
    .filter(
      (candidate) =>
        candidate.slug !== person.slug &&
        candidate.categories.some((category) => personCategories.has(category))
    )
    .slice(0, 4);
  const footballStats = person.footballStats
    ? {
        ...person.footballStats,
        statistics: person.footballStats.statistics.map((stat) => {
          const recordType = stat.recordType;
          if (!isFootballRecordType(recordType)) {
            throw new Error(
              `Unsupported football statistic record type "${recordType}" for ${person.slug}`
            );
          }
          return { ...stat, recordType };
        }),
        incidents: person.footballStats.incidents.map((incident) => {
          const type = incident.type;
          if (!isOneOf(type, ["goal", "yellow_card", "red_card"])) {
            throw new Error(
              `Unsupported football incident type "${type}" for ${person.slug}`
            );
          }
          return { ...incident, type };
        })
      }
    : null;

  return (
    <div className="site-shell lt-pagina">
      <AtlasTopo />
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
          <span aria-current="page">{person.name}</span>
        </nav>
        <header className="encyclopedia-article-header">
          <span className="eyebrow">Atlas em Linha do Tempo · Personagem corinthiano</span>
          <h1>{person.name}</h1>
          <p className="encyclopedia-article-source">
            Fonte do registro: {person.source.title}
            {person.source.author ? ` · ${person.source.author}` : ""}
          </p>
          {person.portrait && (
            <figure className="encyclopedia-profile-portrait">
              <Image
                src={person.portrait.src}
                alt={person.portrait.alt}
                width={400}
                height={497}
                priority
                unoptimized
              />
              <figcaption>
                <a href={person.portrait.sourceUrl} target="_blank" rel="noreferrer">
                  {person.portrait.credit}
                </a>
                {" · "}
                {person.portrait.licenseUrl ? (
                  <a href={person.portrait.licenseUrl} target="_blank" rel="noreferrer">
                    {person.portrait.license}
                  </a>
                ) : (
                  person.portrait.license
                )}
              </figcaption>
            </figure>
          )}
          <div className="encyclopedia-article-badges">
            {person.categories.map((category) => (
              <span key={category}>{category}</span>
            ))}
            <span>{person.relatedEvents.length} registros relacionados</span>
          </div>
        </header>

        <aside className="encyclopedia-review-note">
          <strong>Perfil documental em desenvolvimento</strong>
          <p>
            Este artigo sintetiza registros do acervo e ainda requer revisão
            editorial e confronto entre fontes. Relatos não corroborados são
            apresentados com a ressalva presente no catálogo, não como fatos
            definitivamente estabelecidos.
          </p>
        </aside>

        <section className="encyclopedia-article-section" aria-labelledby="summary-title">
          <h2 id="summary-title">Resumo</h2>
          <p className="encyclopedia-summary">
            {person.summary || "O perfil está em organização a partir das fontes do acervo."}
          </p>
          <dl className="encyclopedia-profile-facts">
            <div>
              <dt>Categorias</dt>
              <dd>
                {person.categories.length
                  ? person.categories.join(" · ")
                  : "Ainda não classificadas"}
              </dd>
            </div>
            <div>
              <dt>Fonte principal deste perfil</dt>
              <dd>
                {person.source.title}
                {person.source.author ? ` — ${person.source.author}` : ""}
              </dd>
            </div>
          </dl>
        </section>

        <section
          className="encyclopedia-article-section"
          aria-labelledby="biography-title"
        >
          <h2 id="biography-title">Trajetória</h2>
          <div className="encyclopedia-biography">
            {person.biography.length ? (
              person.biography.map((paragraph, index) => (
                <p key={`${person.id}-biography-${index}`}>{paragraph}</p>
              ))
            ) : (
              <p>
                Ainda não há uma narrativa biográfica revisada para este
                personagem. Os registros e as referências disponíveis no acervo
                são apresentados abaixo, sem completar lacunas por inferência.
              </p>
            )}
          </div>
        </section>

        {person.externalContext.length > 0 && (
          <section
            className="encyclopedia-article-section"
            aria-labelledby="external-context-title"
          >
            <h2 id="external-context-title">Complemento de fontes externas</h2>
            <div className="encyclopedia-external-facts">
              {person.externalContext.map((fact, index) => (
                <article key={`${person.id}-external-${index}`}>
                  <p>{fact.text}</p>
                  <small>
                    Fonte:{" "}
                    <a href={fact.source.url} target="_blank" rel="noreferrer">
                      {fact.source.title}
                    </a>{" "}
                    — {fact.source.publisher}.{" "}
                    {fact.source.licenseUrl ? (
                      <a href={fact.source.licenseUrl} target="_blank" rel="noreferrer">
                        {fact.source.license}
                      </a>
                    ) : (
                      fact.source.license
                    )}
                  </small>
                </article>
              ))}
            </div>
            <p className="encyclopedia-source-method">
              Os resumos derivados da Wikipédia são atribuídos e disponibilizados
              sob CC BY-SA 4.0; as fontes institucionais são identificadas
              individualmente em cada item.
            </p>
          </section>
        )}

        {footballStats && (
          <section
            className="encyclopedia-article-section"
            aria-labelledby="football-stats-title"
          >
            <h2 id="football-stats-title">Números no futebol</h2>
            <FootballStats data={footballStats} />
          </section>
        )}

        <section className="encyclopedia-article-section" aria-labelledby="events-title">
          <h2 id="events-title">Registros relacionados no acervo</h2>
          <p className="encyclopedia-occurrence-index-link">
            <Link href="/enciclopedia/ocorrencias/">
              Ver índice completo de ocorrências
            </Link>
          </p>
          {person.relatedEvents.length ? (
            <details className="encyclopedia-event-catalog">
              <summary className="encyclopedia-event-catalog-trigger">
                <span>Explorar ocorrências catalogadas</span>
                <span className="encyclopedia-event-catalog-count">
                  {person.relatedEvents.length} registros
                </span>
              </summary>
              <div className="encyclopedia-event-groups">
                {relatedEventGroups.map(([category, events]) => (
                  <section
                    className="encyclopedia-event-group"
                    key={category}
                    aria-label={category}
                  >
                    <h3>
                      {category}
                      <span>{events.length}</span>
                    </h3>
                    <ol className="encyclopedia-event-list">
                      {events.map((event) => (
                        <li key={event.id}>
                          <details className="encyclopedia-event-disclosure">
                            <summary>
                              <span className="encyclopedia-event-summary-meta">
                                {event.date && <time>{formatarData(event.date)}</time>}
                                {event.confidence && (
                                  <span>
                                    Confiança da extração:{" "}
                                    {formatConfidence(event.confidence)}
                                  </span>
                                )}
                              </span>
                              <span className="encyclopedia-event-summary-title">
                                {tituloCurto(event)}
                              </span>
                              <span className="encyclopedia-event-open-label">
                                Abrir ocorrência
                              </span>
                            </summary>
                            <article>
                              {event.summary && <p>{event.summary}</p>}
                              {event.pages && (
                                <p className="encyclopedia-event-pages">
                                  Páginas citadas: {event.pages}
                                </p>
                              )}
                              {event.uncertainty && (
                                <p className="encyclopedia-event-uncertainty">
                                  Nota de conferência: {event.uncertainty}
                                </p>
                              )}
                              <small>Referência do acervo: {event.id}</small>
                              <Link
                                className="encyclopedia-occurrence-link"
                                href={occurrencePath(event)}
                              >
                                Abrir página desta ocorrência
                                <span aria-hidden="true">↗</span>
                              </Link>
                            </article>
                          </details>
                        </li>
                      ))}
                    </ol>
                  </section>
                ))}
              </div>
            </details>
          ) : (
            <p>
              Ainda não há eventos vinculados a este registro no catálogo
              unificado.
            </p>
          )}
        </section>

        <section className="encyclopedia-article-section" aria-labelledby="sources-title">
          <h2 id="sources-title">Fontes e referências</h2>
          <div className="encyclopedia-source-card">
            <h3>{person.source.title}</h3>
            {person.source.author && <p>Autoria: {person.source.author}</p>}
            <p>
              Páginas associadas a este perfil no catálogo:{" "}
              {pageLabels(person) || "não informadas"}.
            </p>
            <p>
              Identificador de origem: {person.source.entityId}.
            </p>
          </div>
          <p className="encyclopedia-source-method">
            As páginas e eventos indicados são referências do catálogo digital.
            A numeração segue a fonte original quando registrada e pode divergir
            da numeração do arquivo digitalizado.
          </p>
        </section>

        {relatedPeople.length > 0 && (
          <section className="encyclopedia-article-section" aria-labelledby="related-people-title">
            <h2 id="related-people-title">Personagens de categorias relacionadas</h2>
            <ul className="encyclopedia-related-people">
              {relatedPeople.map((related) => (
                <li key={related.id}>
                  <Link href={`/enciclopedia/personagens/${related.slug}/`}>
                    {related.name}
                  </Link>
                  <span>{related.categories.join(" · ")}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <Link className="button encyclopedia-back-link" href="/enciclopedia/">
          Voltar ao Atlas em Linha do Tempo <span className="button-arrow" aria-hidden="true">↗</span>
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}

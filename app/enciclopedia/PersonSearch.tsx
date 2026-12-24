"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

type Portrait = {
  src: string;
  alt: string;
  credit: string;
  sourceUrl: string;
  license: string;
  licenseUrl?: string;
};

type PersonSummary = {
  id: string;
  slug: string;
  name: string;
  categories: string[];
  entityType: string;
  summary: string;
  aliases: string[];
  source: {
    title: string;
    author: string | null;
  };
  portrait: Portrait | null;
  relatedEventCount: number;
};

const roleFilters = [
  { value: "all", label: "Todos" },
  { value: "players", label: "Jogadores" },
  { value: "directors", label: "Dirigentes" },
  { value: "founders", label: "Fundadores" },
  { value: "fans", label: "Torcida" },
  { value: "other", label: "Outras pessoas" }
] as const;

function normalizeSearchText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");
}

function matchesRoleFilter(person: PersonSummary, filter: string) {
  if (filter === "all") return true;

  const role = normalizeSearchText(
    `${person.categories.join(" ")} ${person.entityType}`
  );
  const roleTerms: Record<string, string[]> = {
    players: ["jogador", "atleta", "tecnico", "treinador"],
    directors: ["dirigente", "articulador", "lideranca"],
    founders: ["fundador"],
    fans: ["torcedor", "torcedora"],
    other: []
  };

  if (filter === "other") {
    const knownRoles = Object.values(roleTerms)
      .filter((terms) => terms.length > 0)
      .flat();
    return !knownRoles.some((term) => role.includes(term));
  }
  return (roleTerms[filter] ?? []).some((term) => role.includes(term));
}

export function PersonSearch({ people }: { people: PersonSummary[] }) {
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [visibleCount, setVisibleCount] = useState(60);
  const filteredPeople = useMemo(() => {
    const normalizedQuery = normalizeSearchText(query.trim());
    return people.filter((person) =>
      matchesRoleFilter(person, roleFilter) &&
      (!normalizedQuery ||
        normalizeSearchText(
          [
            person.name,
            ...person.categories,
            person.summary,
            person.source.title,
            ...person.aliases
          ].join(" ")
        ).includes(normalizedQuery))
    );
  }, [people, query, roleFilter]);
  const visiblePeople = filteredPeople.slice(0, visibleCount);

  return (
    <>
      <section className="encyclopedia-filter-panel" aria-label="Filtros de personagens">
        <label className="encyclopedia-search-label" htmlFor="person-search">
          Buscar personagem
        </label>
        <input
          className="encyclopedia-search"
          id="person-search"
          type="search"
          autoComplete="off"
          placeholder="Nome, função ou assunto"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setVisibleCount(60);
          }}
        />
        <div
          aria-label="Filtrar por atuação"
          className="encyclopedia-role-filters"
          role="group"
        >
          {roleFilters.map((filter) => (
            <button
              aria-pressed={roleFilter === filter.value}
              className="encyclopedia-role-filter"
              key={filter.value}
              onClick={() => {
                setRoleFilter(filter.value);
                setVisibleCount(60);
              }}
              type="button"
            >
              {filter.label}
            </button>
          ))}
        </div>
      </section>
      <p className="encyclopedia-result-count" aria-live="polite">
        {filteredPeople.length}{" "}
        {filteredPeople.length === 1 ? "personagem" : "personagens"}
      </p>
      {filteredPeople.length ? (
        <>
          <div className="encyclopedia-people-grid">
            {visiblePeople.map((person) => (
            <article className="encyclopedia-person-card" key={person.id}>
              {person.portrait && (
                <figure className="encyclopedia-person-portrait">
                  <Image
                    alt={person.portrait.alt}
                    height={497}
                    src={person.portrait.src}
                    unoptimized
                    width={400}
                  />
                  <figcaption>
                    <a href={person.portrait.sourceUrl} rel="noreferrer" target="_blank">
                      {person.portrait.credit}
                    </a>
                    {" · "}
                    {person.portrait.licenseUrl ? (
                      <a href={person.portrait.licenseUrl} rel="noreferrer" target="_blank">
                        {person.portrait.license}
                      </a>
                    ) : (
                      person.portrait.license
                    )}
                  </figcaption>
                </figure>
              )}
              <div className="encyclopedia-person-card-content">
                {person.categories.length > 0 && (
                  <div className="encyclopedia-card-meta">
                    {person.categories.map((category) => (
                      <span key={category}>{category}</span>
                    ))}
                  </div>
                )}
                <h2>
                  <Link href={`/enciclopedia/personagens/${person.slug}/`}>
                    {person.name}
                  </Link>
                </h2>
                <span className="encyclopedia-card-source">
                  {person.source.title}
                  {person.source.author ? ` · ${person.source.author}` : ""}
                </span>
                <p>{person.summary || "Perfil em organização a partir das fontes do acervo."}</p>
                <span className="encyclopedia-card-events">
                  {person.relatedEventCount}{" "}
                  {person.relatedEventCount === 1
                    ? "registro relacionado"
                    : "registros relacionados"}
                </span>
                <Link
                  className="encyclopedia-card-link"
                  href={`/enciclopedia/personagens/${person.slug}/`}
                  aria-label={`Ler artigo sobre ${person.name}`}
                >
                  Ler artigo <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </article>
            ))}
          </div>
          {visibleCount < filteredPeople.length && (
            <button
              className="encyclopedia-load-more"
              onClick={() => setVisibleCount((count) => count + 60)}
              type="button"
            >
              Mostrar mais personagens
            </button>
          )}
        </>
      ) : (
        <p className="encyclopedia-empty">
          Nenhum personagem encontrado com esse termo. Tente outro nome ou
          assunto.
        </p>
      )}
    </>
  );
}

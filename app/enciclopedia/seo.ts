type EditorialProfile = {
  summary: string;
  biography: string[];
  externalContext: { text: string }[];
  relatedEvents: { summary: string }[];
};

const MINIMUM_INDEXABLE_WORDS = 120;
const MINIMUM_INDEXABLE_OCCURRENCE_WORDS = 40;

function wordCount(value: string) {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

export function isProfileIndexable(person: EditorialProfile) {
  // Keep catalog-only stubs out of search until they have substantive sourced text.
  const editorialText = [
    person.summary,
    ...person.biography,
    ...person.externalContext.map((fact) => fact.text),
    ...person.relatedEvents.map((event) => event.summary)
  ];
  const uniqueText = new Set(
    editorialText.map((text) => text.trim().replace(/\s+/g, " ").toLocaleLowerCase("pt-BR"))
  );
  const editorialWords = [...uniqueText].reduce(
    (total, text) => total + wordCount(text),
    0
  );

  return editorialWords >= MINIMUM_INDEXABLE_WORDS;
}

// O texto cresceu só por causa de uma correção; nenhuma outra fonte foi achada ainda.
const AGUARDAM_CONFERENCIA = new Set(["CC-FULL-0041", "CC-FULL-0307", "CC-FULL-0409"]);

export function isOccurrenceIndexable(occurrence: {
  id: string;
  summary: string | null;
  sourceEvidence?: {
    citation: string | null;
    evidence: string | null;
    uncertainty: string | null;
  }[];
  conferencia?: { fonte: string; observacao: string; pendente: boolean };
}) {
  // Registro pendente não ganha pontos pela conferência: ainda falta achar a própria fonte.
  const { conferencia } = occurrence;
  if (!conferencia && AGUARDAM_CONFERENCIA.has(occurrence.id)) return false;

  const editorialText = [
    occurrence.summary,
    ...(occurrence.sourceEvidence ?? []).flatMap((source) => [
      source.citation,
      source.evidence,
      source.uncertainty
    ]),
    ...(conferencia && !conferencia.pendente
      ? [conferencia.fonte, conferencia.observacao]
      : [])
  ].filter((text): text is string => typeof text === "string");
  const uniqueText = new Set(
    editorialText.map((text) =>
      text.trim().replace(/\s+/g, " ").toLocaleLowerCase("pt-BR")
    )
  );
  const editorialWords = [...uniqueText].reduce(
    (total, text) => total + wordCount(text),
    0
  );

  return editorialWords >= MINIMUM_INDEXABLE_OCCURRENCE_WORDS;
}

// O Google costuma cortar títulos com mais de 60 caracteres: só acrescenta o que couber.
export function occurrencePageTitle(title: string, ano?: number | null) {
  if (ano) title = `${title} (${ano})`;
  const suffixes = /Corinthians/i.test(title)
    ? ["ATLAS1910"]
    : ["História do Corinthians", "Corinthians"];
  const suffix = suffixes.find((option) => title.length + option.length + 3 <= 60);
  return suffix ? `${title} | ${suffix}` : title;
}

// Usa a primeira opção que couber; o nome do site só entra se sobrar espaço.
export function tituloDaBusca(...opcoes: string[]) {
  const titulo = opcoes.find((opcao) => opcao.length <= 60) ?? opcoes[opcoes.length - 1];
  return titulo.length + 12 <= 60 ? `${titulo} | ATLAS1910` : titulo;
}

export function serializeJsonLd(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

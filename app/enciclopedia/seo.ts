import fatosNoGoogle from "./fatos-no-google.json";

type EditorialProfile = {
  summary: string;
  biography: string[];
  externalContext: { text: string }[];
  relatedEvents: { summary: string }[];
};

const MINIMUM_INDEXABLE_WORDS = 120;

function wordCount(value: string) {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

export function isProfileIndexable(person: EditorialProfile) {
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

const liberados = new Set(fatosNoGoogle);

export function isOccurrenceIndexable(occurrence: { id: string }) {
  return liberados.has(occurrence.id);
}

export function occurrencePageTitle(title: string, ano?: number | null) {
  if (ano) title = `${title} (${ano})`;
  const suffixes = /Corinthians/i.test(title)
    ? ["ATLAS1910"]
    : ["História do Corinthians", "Corinthians"];
  const suffix = suffixes.find((option) => title.length + option.length + 3 <= 60);
  return suffix ? `${title} | ${suffix}` : title;
}

export function tituloDaBusca(...opcoes: string[]) {
  const titulo = opcoes.find((opcao) => opcao.length <= 60) ?? opcoes[opcoes.length - 1];
  return titulo.length + 12 <= 60 ? `${titulo} | ATLAS1910` : titulo;
}

export function serializeJsonLd(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

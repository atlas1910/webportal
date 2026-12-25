import { getOccurrences, occurrencePath, type OccurrenceRecord } from "./events";
import {
  ANTES,
  SEM_DATA,
  type Categoria,
  type Fato,
  type Grupo,
  type LugarId
} from "./linha-do-tempo-tipos";

// A ordem importa: o primeiro lugar citado no título (ou, sem ele, no resumo) vale.
const PADROES: [LugarId, RegExp][] = [
  ["pg", /Ponte Grande/],
  ["psj", /Parque São Jorge|Fazendinha|Alfredo Sch/],
  ["pac", /Pacaembu/],
  ["nq", /Neo Química|Itaquera/],
  ["mar", /Maracanã/],
  ["mor", /Morumbi/]
];

function lugarDe(occurrence: OccurrenceRecord): LugarId | null {
  for (const texto of [
    occurrence.tituloCompleto ?? occurrence.title,
    occurrence.summary ?? ""
  ]) {
    const achado = PADROES.find(([, padrao]) => padrao.test(texto));
    if (achado) return achado[0];
  }
  return null;
}

function categoriaDe(occurrence: OccurrenceRecord): Categoria {
  const tipo = (occurrence.type ?? "").toLocaleLowerCase("pt-BR");
  const titulo = (occurrence.tituloCompleto ?? occurrence.title).toLocaleLowerCase(
    "pt-BR"
  );
  // Vice-campeonato é acontecimento, não título conquistado.
  if (/t[íi]tulo/.test(tipo) && !/vice|segundo lugar/.test(titulo)) return "Títulos";
  if (/jogador|trajet|personag|recorde/.test(tipo)) return "Jogadores";
  return "Eventos";
}

function anoDe(date: string | null | undefined) {
  const ano = date?.match(/(?:^|\D)((?:18|19|20)\d{2})(?=\D|$)/)?.[1];
  return ano ? Number(ano) : null;
}

export function formatarData(date: string | null | undefined) {
  if (!date) return "Data não informada";
  const partes = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(date);
  return partes ? [partes[3], partes[2], partes[1]].filter(Boolean).join("/") : date;
}

export function formatConfidence(value: string) {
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

function formatarPaginas(pages: string | null | undefined) {
  if (!pages) return "página não informada";
  return /p\.|pdf/i.test(pages) ? pages : `p. ${pages}`;
}

function paraFato(occurrence: OccurrenceRecord): Fato {
  const ano = anoDe(occurrence.date);
  return {
    id: occurrence.id,
    ano,
    grupo: ano === null ? SEM_DATA : ano < 1910 ? ANTES : String(ano),
    data: formatarData(occurrence.date),
    titulo: occurrence.title,
    resumo: occurrence.summary ?? "",
    nota: occurrence.uncertainty || null,
    categoria: categoriaDe(occurrence),
    lugar: lugarDe(occurrence),
    href: occurrencePath(occurrence),
    fonte: [occurrence.sourceAuthor, occurrence.sourceTitle, formatarPaginas(occurrence.pages)]
      .filter(Boolean)
      .join(", "),
    pessoas: occurrence.people.map(({ slug, name }) => ({ slug, nome: name }))
  };
}

function ordem(occurrence: OccurrenceRecord) {
  const ano = anoDe(occurrence.date);
  if (ano === null) return "9999";
  const exata = /^\d{4}-\d{2}(-\d{2})?$/.test(occurrence.date ?? "");
  // Registros só com o ano ficam depois dos que têm dia ou mês.
  return exata ? String(occurrence.date) : `${ano}-99`;
}

const fatos = [...getOccurrences()]
  .sort(
    (a, b) =>
      ordem(a).localeCompare(ordem(b)) || a.title.localeCompare(b.title, "pt-BR")
  )
  .map(paraFato);

const posicao = new Map(fatos.map((fato, indice) => [fato.id, indice]));

const contagem: Record<string, number> = {};
for (const { grupo } of fatos) contagem[grupo] = (contagem[grupo] ?? 0) + 1;

const ultimoAno = Math.max(...fatos.map((fato) => fato.ano ?? 1910));

const grupos: Grupo[] = [
  ...(contagem[ANTES] ? [{ id: ANTES, rotulo: "Antes de 1910", anos: [] }] : []),
  ...Array.from({ length: Math.floor((ultimoAno - 1910) / 10) + 1 }, (_, i) => {
    const decada = 1910 + i * 10;
    return {
      id: String(decada),
      rotulo: String(decada),
      anos: Array.from({ length: 10 }, (_, j) => decada + j)
    };
  }),
  ...(contagem[SEM_DATA] ? [{ id: SEM_DATA, rotulo: "Sem data", anos: [] }] : [])
];

export function getFatos() {
  return fatos;
}

export function getRegua() {
  return { grupos, contagem };
}

export function getFato(id: string) {
  return fatos[posicao.get(id) ?? -1];
}

export function getVizinhos(id: string) {
  const indice = posicao.get(id) ?? -1;
  return { anterior: fatos[indice - 1], proximo: fatos[indice + 1] };
}

export function getContagemPorLugar() {
  const total: Partial<Record<LugarId, number>> = {};
  for (const { lugar } of fatos) if (lugar) total[lugar] = (total[lugar] ?? 0) + 1;
  return total;
}

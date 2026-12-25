export const ANTES = "antes";
export const SEM_DATA = "sem-data";

// Mesmos códigos usados pelo mapa em public/js/perguntas.js.
export const LUGARES = {
  pg: "Ponte Grande",
  psj: "Parque São Jorge",
  pac: "Pacaembu",
  nq: "Neo Química Arena",
  mar: "Maracanã",
  mor: "Morumbi"
} as const;

export type LugarId = keyof typeof LUGARES;
export type Categoria = "Eventos" | "Jogadores" | "Títulos";

export type Fato = {
  id: string;
  ano: number | null;
  grupo: string;
  data: string;
  titulo: string;
  resumo: string;
  nota: string | null;
  categoria: Categoria;
  lugar: LugarId | null;
  href: string;
  fonte: string;
  pessoas: { slug: string; nome: string }[];
};

export type Grupo = { id: string; rotulo: string; anos: number[] };
export type DadosRegua = { grupos: Grupo[]; contagem: Record<string, number> };

export function nomeDoPeriodo(periodo: string) {
  if (periodo === ANTES) return "Antes de 1910";
  if (periodo === SEM_DATA) return "Sem data";
  return periodo;
}

export function grupoDoPeriodo(periodo: string) {
  return /^\d{4}$/.test(periodo) ? `${periodo.slice(0, 3)}0` : periodo;
}

export function linkDoPeriodo(periodo: string) {
  return `/enciclopedia/?ano=${periodo}`;
}

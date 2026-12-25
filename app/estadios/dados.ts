import fs from "node:fs";
import path from "node:path";
import { getFatos } from "../enciclopedia/linha-do-tempo";
import type { LugarId } from "../enciclopedia/linha-do-tempo-tipos";
import paginas from "./paginas.json";

// "fonte" é o nome do estádio no Meu Timão. O robô nunca altera esse nome, então o
// endereço da página continua o mesmo se o nome exibido no mapa mudar.
type Pagina = { slug: string; nome: string; local: string; fonte: string; lugar?: string };

type Propriedades = Record<string, string | number | null | undefined>;

export type Jogo = {
  id: string;
  data: string;
  mandante: string;
  visitante: string;
  golsMandante: number;
  golsVisitante: number;
  adversario: string;
  resultado: "V" | "E" | "D";
  saldo: number;
  golsPro: number;
  golsContra: number;
  competicao: string;
  url: string;
};

export type Resumo = {
  jogos: number;
  vitorias: number;
  empates: number;
  derrotas: number;
  golsPro: number;
  golsContra: number;
};

const SIGLAS = new Set(["XV", "CRB", "CSA", "ABC", "CEUB", "SPR", "CENE", "EC", "C.A.", "A.A.", "S.C.", "SP", "RJ", "MG", "PR", "BA", "MS", "RN", "DF", "UR", "GO"]);
const LIGACOES = new Set(["de", "da", "do", "das", "dos", "e"]);

export function nomeTime(nome: string) {
  return nome
    .split(/([\s\-/]+)/)
    .map((parte, indice) => {
      if (SIGLAS.has(parte)) return parte;
      const minuscula = parte.toLocaleLowerCase("pt-BR");
      if (indice > 0 && LIGACOES.has(minuscula)) return minuscula;
      return minuscula.charAt(0).toLocaleUpperCase("pt-BR") + minuscula.slice(1);
    })
    .join("");
}

export const numero = (valor: number) => valor.toLocaleString("pt-BR");
export const plural = (valor: number, um: string, varios: string) => `${numero(valor)} ${valor === 1 ? um : varios}`;
export const dataCurta = (data: string) => data.split("-").reverse().join("/");

export function resumir(jogos: Jogo[]): Resumo {
  const contar = (resultado: Jogo["resultado"]) => jogos.filter((jogo) => jogo.resultado === resultado).length;
  return {
    jogos: jogos.length,
    vitorias: contar("V"),
    empates: contar("E"),
    derrotas: contar("D"),
    golsPro: jogos.reduce((total, jogo) => total + jogo.golsPro, 0),
    golsContra: jogos.reduce((total, jogo) => total + jogo.golsContra, 0)
  };
}

function agrupar(jogos: Jogo[], chave: (jogo: Jogo) => string) {
  const grupos = new Map<string, Jogo[]>();
  for (const jogo of jogos) grupos.set(chave(jogo), [...(grupos.get(chave(jogo)) ?? []), jogo]);
  return [...grupos].map(([nome, lista]) => ({ nome, ...resumir(lista) }));
}

function paraJogo(p: Propriedades): Jogo {
  const golsPro = Number(p["GOLS SCCP"]);
  const golsContra = Number(p["GOLS ADVERSÁRIO"]);
  return {
    id: String(p.MEUTIMAO_ID),
    data: String(p.DATA),
    mandante: nomeTime(String(p["TIME MANDANTE"])),
    visitante: nomeTime(String(p["TIME VISITANTE"])),
    golsMandante: Number(p["GOLS MANDANTE"]),
    golsVisitante: Number(p["GOLS VISITANTE"]),
    adversario: nomeTime(String(p["ADVERSÁRIO"])),
    resultado: golsPro > golsContra ? "V" : golsPro < golsContra ? "D" : "E",
    saldo: golsPro - golsContra,
    golsPro,
    golsContra,
    competicao: String(p["COMPETIÇÃO"] ?? ""),
    url: String(p.URL_FONTE)
  };
}

function lerPropriedades(arquivo: string) {
  const caminho = path.join(process.cwd(), "public/data", arquivo);
  const { features } = JSON.parse(fs.readFileSync(caminho, "utf8")) as { features: { properties: Propriedades }[] };
  return features.map(({ properties }) => properties);
}

function lerPartidas() {
  const porFonte = new Map<string, Propriedades[]>();
  for (const properties of lerPropriedades("partidas/corinthians_masculino.geojson")) {
    const fonte = String(properties["ESTÁDIO_ORIGINAL"]);
    const lista = porFonte.get(fonte);
    if (lista) lista.push(properties);
    else porFonte.set(fonte, [properties]);
  }
  return porFonte;
}

const partidas = lerPartidas();
const pontosDoMapa = lerPropriedades("estadios/estadios_estatisticas_unificadas.geojson")
  .filter((ponto) => Number(ponto.TOTAL_JOGOS) > 0 && ponto.LATITUDE != null);

// Partidas e mapa podem dar nomes diferentes ao mesmo estádio: a posição é que liga os dois.
function nomeNoMapa(partida: Propriedades) {
  if (partida.LATITUDE == null) return null;
  const ponto = pontosDoMapa.find(
    ({ LATITUDE, LONGITUDE }) =>
      Math.abs(Number(LATITUDE) - Number(partida.LATITUDE)) < 0.0005
      && Math.abs(Number(LONGITUDE) - Number(partida.LONGITUDE)) < 0.0005
  );
  const nome = ponto?.NOME_ATUAL ?? ponto?.ESTADIO;
  return nome ? String(nome) : null;
}

const estadios = (paginas as Pagina[])
  .map((pagina) => {
    const registros = partidas.get(pagina.fonte);
    if (!registros) throw new Error(`Nenhum jogo encontrado para a página de estádio ${pagina.slug}`);
    const jogos = registros.map(paraJogo).sort((a, b) => a.data.localeCompare(b.data));
    return {
      ...pagina,
      lugar: pagina.lugar as LugarId | undefined,
      nomeNoMapa: nomeNoMapa(registros[0]),
      jogos,
      resumo: resumir(jogos)
    };
  })
  .sort((a, b) => b.resumo.jogos - a.resumo.jogos);

export type Estadio = (typeof estadios)[number];

export const estadioPath = ({ slug }: { slug: string }) => `/estadios/${slug}/`;
export const getEstadios = () => estadios;
export const getEstadio = (slug: string) => estadios.find((estadio) => estadio.slug === slug);
export const getEstadioDoLugar = (lugar: LugarId) => estadios.find((estadio) => estadio.lugar === lugar);

export function getAdversarios(estadio: Estadio) {
  return agrupar(estadio.jogos, (jogo) => jogo.adversario)
    .sort((a, b) => b.jogos - a.jogos || a.nome.localeCompare(b.nome, "pt-BR"))
    .slice(0, 10);
}

export function getDecadas(estadio: Estadio) {
  return agrupar(estadio.jogos, (jogo) => `${jogo.data.slice(0, 3)}0`).sort((a, b) => a.nome.localeCompare(b.nome));
}

export function getMaioresVitorias(estadio: Estadio) {
  return estadio.jogos
    .filter((jogo) => jogo.resultado === "V")
    .sort((a, b) => b.saldo - a.saldo || b.golsPro - a.golsPro || a.data.localeCompare(b.data))
    .slice(0, 5);
}

export function getHistorias(estadio: Estadio) {
  return estadio.lugar ? getFatos().filter((fato) => fato.lugar === estadio.lugar) : [];
}

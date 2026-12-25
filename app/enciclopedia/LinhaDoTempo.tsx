"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent
} from "react";
import { Regua } from "./Regua";
import {
  LUGARES,
  nomeDoPeriodo,
  type Categoria,
  type DadosRegua,
  type Fato,
  type LugarId
} from "./linha-do-tempo-tipos";

const ANO_INICIAL = "1910";
const FUNDACAO = "01/09/1910";
const MUDOU = "atlas:endereco";
const FILTROS: ("Todos" | Categoria)[] = ["Todos", "Eventos", "Jogadores", "Títulos"];

// O endereço guarda ano, lugar, filtro e fato: voltar e compartilhar funcionam.
function assinar(avisar: () => void) {
  window.addEventListener("popstate", avisar);
  window.addEventListener(MUDOU, avisar);
  return () => {
    window.removeEventListener("popstate", avisar);
    window.removeEventListener(MUDOU, avisar);
  };
}

function navegar(mudancas: Record<string, string | null>, trocar = false) {
  const params = new URLSearchParams(window.location.search);
  for (const [chave, valor] of Object.entries(mudancas)) {
    if (valor) params.set(chave, valor);
    else params.delete(chave);
  }
  const url = `${window.location.pathname}?${params}`;
  if (trocar) window.history.replaceState(null, "", url);
  else window.history.pushState(null, "", url);
  window.dispatchEvent(new Event(MUDOU));
}

function cliqueComum(evento: MouseEvent) {
  return !(evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey || evento.button);
}

export function LinhaDoTempo({ regua, iniciais }: { regua: DadosRegua; iniciais: Fato[] }) {
  const busca = useSyncExternalStore(assinar, () => window.location.search, () => "");
  const [todos, setTodos] = useState<Fato[] | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const lista = useRef<HTMLOListElement>(null);
  const artigo = useRef<HTMLElement>(null);

  useEffect(() => {
    let ativo = true;
    fetch("/enciclopedia/fatos.json")
      .then((resposta) => {
        if (!resposta.ok) throw new Error(String(resposta.status));
        return resposta.json() as Promise<Fato[]>;
      })
      .then((dados) => ativo && setTodos(dados))
      .catch(() => ativo && setFalhou(true));
    return () => {
      ativo = false;
    };
  }, [tentativa]);

  const params = new URLSearchParams(busca);
  const fatos = todos ?? iniciais;
  const pedido = params.get("fato");
  const escolhido = pedido ? fatos.find((fato) => fato.id === pedido) : undefined;
  const lugarPedido = params.get("lugar") ?? "";
  const lugar = lugarPedido in LUGARES ? (lugarPedido as LugarId) : null;
  const anoPedido = params.get("ano") ?? "";
  const filtro = FILTROS.find((nome) => nome === params.get("tipo")) ?? "Todos";

  const doLugar = lugar ? fatos.filter((fato) => fato.lugar === lugar) : null;
  const periodo =
    escolhido?.grupo ??
    (regua.contagem[anoPedido] ? anoPedido : doLugar?.[0]?.grupo ?? ANO_INICIAL);
  const base = doLugar ?? fatos.filter((fato) => fato.grupo === periodo);
  const visiveis = base.filter((fato) => filtro === "Todos" || fato.categoria === filtro);
  // 1910 abre na fundação; os outros anos, no primeiro registro.
  const fato =
    escolhido ??
    (lugar ? undefined : visiveis.find(({ data }) => data === FUNDACAO)) ??
    visiveis[0];
  const sequencia = doLugar ?? fatos;
  const indice = fato ? sequencia.findIndex(({ id }) => id === fato.id) : -1;
  const carregando = !todos && (Boolean(lugar) || Boolean(pedido) || periodo !== ANO_INICIAL);
  const titulo = lugar ? LUGARES[lugar] : nomeDoPeriodo(periodo);

  useEffect(() => {
    if (lista.current) lista.current.scrollTop = 0;
  }, [periodo, lugar, filtro]);

  useEffect(() => {
    if (artigo.current) artigo.current.scrollTop = 0;
    lista.current
      ?.querySelector('[aria-current="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [fato?.id]);

  function escolherPeriodo(evento: MouseEvent, ano: string) {
    if (!cliqueComum(evento)) return;
    evento.preventDefault();
    navegar({ ano, lugar: null, fato: null, tipo: null });
  }

  function escolherFato(evento: MouseEvent, novo: Fato, manterFiltro = true) {
    if (!cliqueComum(evento)) return;
    evento.preventDefault();
    navegar({
      ano: novo.grupo,
      fato: novo.id,
      ...(manterFiltro ? {} : { tipo: null })
    });
    if (!manterFiltro) artigo.current?.focus({ preventScroll: true });
  }

  const vizinho = (outro: Fato | undefined, rotulo: string) =>
    outro && (
      <Link
        className="lt-botao"
        href={outro.href}
        onClick={(evento) => escolherFato(evento, outro, false)}
        prefetch={false}
      >
        {rotulo}
      </Link>
    );

  return (
    <section
      aria-label="Linha do tempo do Corinthians"
      className={`lt${escolhido ? " lt-lendo" : ""}`}
    >
      <Regua {...regua} aoEscolher={escolherPeriodo} periodo={periodo} />
      <div className="lt-corpo">
        <div className="lt-lista">
          <div className="lt-lista-topo">
            <h2 className={lugar || !/^\d+$/.test(periodo) ? "lt-ano menor" : "lt-ano"}>{titulo}</h2>
            <p aria-live="polite">
              {carregando
                ? falhou
                  ? "Não foi possível carregar os registros."
                  : "Carregando registros..."
                : `${visiveis.length} ${visiveis.length === 1 ? "registro" : "registros"}`}
            </p>
            {falhou && !todos && (
              <button
                className="lt-botao"
                onClick={() => {
                  setFalhou(false);
                  setTentativa((n) => n + 1);
                }}
                type="button"
              >
                Tentar de novo
              </button>
            )}
            {lugar && (
              <button
                className="lt-botao"
                onClick={() => navegar({ lugar: null, ano: periodo, fato: null })}
                type="button"
              >
                Mostrar o ano inteiro
              </button>
            )}
            <div aria-label="Filtrar registros" className="lt-filtros" role="group">
              {FILTROS.map((nome) => (
                <button
                  aria-pressed={nome === filtro}
                  className="lt-botao"
                  key={nome}
                  onClick={() =>
                    navegar(
                      { ano: periodo, tipo: nome === "Todos" ? null : nome, fato: null },
                      true
                    )
                  }
                  type="button"
                >
                  {nome}
                </button>
              ))}
            </div>
          </div>
          <ol ref={lista}>
            {visiveis.map((item) => (
              <li key={item.id}>
                <Link
                  aria-current={item.id === fato?.id ? "true" : undefined}
                  href={item.href}
                  onClick={(evento) => escolherFato(evento, item)}
                  prefetch={false}
                >
                  <small>
                    {item.data} · {item.categoria}
                  </small>
                  <strong>{item.titulo}</strong>
                </Link>
              </li>
            ))}
            {!visiveis.length && !carregando && (
              <li className="lt-vazio">Nenhum registro deste tipo aqui.</li>
            )}
          </ol>
        </div>
        <article aria-live="polite" className="lt-artigo" ref={artigo} tabIndex={-1}>
          <div className="lt-voltar">
            <button className="lt-botao" onClick={() => navegar({ fato: null })} type="button">
              ‹ {titulo}
            </button>
          </div>
          {fato && !carregando && (
            <div className="lt-texto">
              <p className="lt-rotulo">
                {fato.categoria} · {fato.data}
              </p>
              <h2>{fato.titulo}</h2>
              <p className="lt-resumo">{fato.resumo}</p>
              {fato.nota && <p className="lt-nota">Nota de conferência: {fato.nota}</p>}
              <div className="lt-acoes">
                {fato.lugar && (
                  <a className="lt-botao principal" href={`/sccp-principal/?local=${fato.lugar}`}>
                    Ver no mapa: {LUGARES[fato.lugar]}
                  </a>
                )}
                <Link className="lt-botao" href={fato.href} prefetch={false}>
                  Artigo completo e fontes
                </Link>
              </div>
              {fato.pessoas.length > 0 && (
                <p className="lt-pessoas">
                  Personagens:{" "}
                  {fato.pessoas.map((pessoa) => (
                    <Link
                      href={`/enciclopedia/personagens/${pessoa.slug}/`}
                      key={pessoa.slug}
                      prefetch={false}
                    >
                      {pessoa.nome}
                    </Link>
                  ))}
                </p>
              )}
              <p className="lt-fonte">Fonte: {fato.fonte}.</p>
              <div className="lt-vizinhos">
                {vizinho(sequencia[indice - 1], "‹ Anterior")}
                {vizinho(sequencia[indice + 1], "Próximo fato ›")}
              </div>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}

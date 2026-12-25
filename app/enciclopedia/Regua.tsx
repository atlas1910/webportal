"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import {
  grupoDoPeriodo,
  linkDoPeriodo,
  nomeDoPeriodo,
  type DadosRegua,
  type Grupo
} from "./linha-do-tempo-tipos";

type Props = DadosRegua & {
  periodo: string;
  aoEscolher?: (evento: MouseEvent, periodo: string) => void;
};

function plural(total: number) {
  return `${total} ${total === 1 ? "registro" : "registros"}`;
}

export function Regua({ grupos, contagem, periodo, aoEscolher }: Props) {
  const maior = Math.max(...Object.values(contagem));
  const altura = (chave: string | number) =>
    `${Math.round(100 * Math.sqrt((contagem[chave] ?? 0) / maior))}%`;
  const primeiro = (grupo: Grupo) =>
    grupo.anos.length
      ? String(grupo.anos.find((ano) => contagem[ano]) ?? grupo.anos[0])
      : grupo.id;
  const indice = grupos.findIndex((grupo) => grupo.id === grupoDoPeriodo(periodo));
  const atual = grupos[indice] ?? grupos[0];

  const seta = (grupo: Grupo | undefined, sinal: string, rotulo: string) =>
    grupo ? (
      <Link
        aria-label={`${rotulo}: ${grupo.rotulo}`}
        className="regua-seta"
        href={linkDoPeriodo(primeiro(grupo))}
        onClick={(evento) => aoEscolher?.(evento, primeiro(grupo))}
        prefetch={false}
        scroll={false}
      >
        {sinal}
      </Link>
    ) : (
      <span aria-hidden="true" className="regua-seta">{sinal}</span>
    );

  return (
    <nav className="regua" aria-label="Escolher o ano">
      <div className="regua-decadas">
        {grupos.map((grupo) => {
          const total = grupo.anos.length
            ? grupo.anos.reduce((soma, ano) => soma + (contagem[ano] ?? 0), 0)
            : contagem[grupo.id];
          return (
            <Link
              aria-current={grupo === atual ? "true" : undefined}
              aria-label={`${grupo.rotulo}, ${plural(total)}`}
              className="regua-decada"
              href={linkDoPeriodo(primeiro(grupo))}
              key={grupo.id}
              onClick={(evento) => aoEscolher?.(evento, primeiro(grupo))}
              prefetch={false}
              scroll={false}
            >
              <span aria-hidden="true" className="regua-barras">
                {(grupo.anos.length ? grupo.anos : [grupo.id]).map((chave) => (
                  <i
                    className={String(chave) === periodo ? "ativa" : undefined}
                    key={chave}
                    style={{ height: altura(chave) }}
                  />
                ))}
              </span>
              {grupo.rotulo}
            </Link>
          );
        })}
      </div>
      <div className="regua-anos">
        {seta(grupos[indice - 1], "▲", "Período anterior")}
        {atual.anos.length ? (
          atual.anos.map((ano) =>
            contagem[ano] ? (
              <Link
                aria-current={String(ano) === periodo ? "true" : undefined}
                aria-label={`${ano}, ${plural(contagem[ano])}`}
                className="regua-ano"
                href={linkDoPeriodo(String(ano))}
                key={ano}
                onClick={(evento) => aoEscolher?.(evento, String(ano))}
                prefetch={false}
                scroll={false}
              >
                {ano}
              </Link>
            ) : (
              <span className="regua-ano vazio" key={ano} title="Nenhum registro neste ano">
                {ano}
              </span>
            )
          )
        ) : (
          <span className="regua-aviso">{nomeDoPeriodo(atual.id)}</span>
        )}
        {seta(grupos[indice + 1], "▼", "Próximo período")}
      </div>
    </nav>
  );
}

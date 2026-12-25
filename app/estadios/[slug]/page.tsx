import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AtlasTopo } from "../../components/AtlasTopo";
import { SiteFooter } from "../../components/SiteFooter";
import { serializeJsonLd, tituloDaBusca } from "../../enciclopedia/seo";
import "../../enciclopedia/linha-do-tempo.css";
import { siteUrl } from "../../site-config";
import {
  dataCurta,
  estadioPath,
  getAdversarios,
  getDecadas,
  getEstadio,
  getEstadios,
  getHistorias,
  getMaioresVitorias,
  numero,
  plural,
  type Estadio,
  type Jogo,
  type Resumo
} from "../dados";
import "../estadios.css";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getEstadios().map(({ slug }) => ({ slug }));
}

const titulo = (estadio: Estadio) => `${estadio.nome}: jogos do Corinthians`;

function campanha({ vitorias, empates, derrotas }: Resumo) {
  return `${plural(vitorias, "vitória", "vitórias")}, ${plural(empates, "empate", "empates")} e ${plural(derrotas, "derrota", "derrotas")}`;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const estadio = getEstadio((await params).slug);
  if (!estadio) return {};
  const title = titulo(estadio);
  const description = `${estadio.nome}, ${estadio.local}: ${plural(estadio.resumo.jogos, "jogo", "jogos")} do Corinthians, com ${campanha(estadio.resumo)}. Veja placares e adversários.`;
  const url = estadioPath(estadio);
  return {
    title: { absolute: tituloDaBusca(title) },
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", locale: "pt_BR", siteName: "ATLAS1910", title, description, url, images: ["/opengraph-image/"] },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image/"] }
  };
}

function TabelaJogos({ jogos, legenda }: { jogos: Jogo[]; legenda: string }) {
  return (
    <div className="est-tabela" tabIndex={0} role="region" aria-label={legenda}>
      <table>
        <caption>{legenda}</caption>
        <thead>
          <tr>
            <th scope="col">Data</th>
            <th scope="col">Jogo</th>
            <th scope="col">Competição</th>
          </tr>
        </thead>
        <tbody>
          {jogos.map((jogo) => (
            <tr key={jogo.id}>
              <td className="num">{dataCurta(jogo.data)}</td>
              <th scope="row">
                <a href={jogo.url} target="_blank" rel="noopener noreferrer">
                  {jogo.mandante} {jogo.golsMandante} x {jogo.golsVisitante} {jogo.visitante}
                </a>
              </th>
              <td>{jogo.competicao}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TabelaCampanha({ linhas, coluna, legenda }: { linhas: (Resumo & { nome: string })[]; coluna: string; legenda: string }) {
  return (
    <div className="est-tabela" tabIndex={0} role="region" aria-label={legenda}>
      <table>
        <caption>{legenda}</caption>
        <thead>
          <tr>
            <th scope="col">{coluna}</th>
            <th scope="col" className="num">Jogos</th>
            <th scope="col" className="num">V</th>
            <th scope="col" className="num">E</th>
            <th scope="col" className="num">D</th>
            <th scope="col" className="num">Gols</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((linha) => (
            <tr key={linha.nome}>
              <th scope="row">{linha.nome}</th>
              <td className="num">{numero(linha.jogos)}</td>
              <td className="num">{numero(linha.vitorias)}</td>
              <td className="num">{numero(linha.empates)}</td>
              <td className="num">{numero(linha.derrotas)}</td>
              <td className="num">{numero(linha.golsPro)} a {numero(linha.golsContra)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function EstadioPage({ params }: Params) {
  const estadio = getEstadio((await params).slug);
  if (!estadio) notFound();

  const { jogos, resumo } = estadio;
  const primeiro = jogos[0];
  const ultimo = jogos[jogos.length - 1];
  const adversarios = getAdversarios(estadio);
  const vitorias = getMaioresVitorias(estadio);
  const historias = getHistorias(estadio);
  const poucos = jogos.length <= 40;
  const mapa = estadio.lugar
    ? `/sccp-principal/?local=${estadio.lugar}`
    : `/sccp-principal/?estadio=${encodeURIComponent(estadio.nomeNoMapa ?? "")}`;
  const trilha = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Estádios", item: new URL("/estadios/", siteUrl).toString() },
      { "@type": "ListItem", position: 3, name: estadio.nome, item: new URL(estadioPath(estadio), siteUrl).toString() }
    ]
  };

  return (
    <div className="site-shell lt-pagina">
      <AtlasTopo secao="estadios" />
      <main className="encyclopedia-main encyclopedia-article">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(trilha) }} />
        <nav className="encyclopedia-breadcrumbs" aria-label="Navegação estrutural">
          <Link href="/">Início</Link>
          <span aria-hidden="true">/</span>
          <Link href="/estadios/">Estádios</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{estadio.nome}</span>
        </nav>
        <header className="encyclopedia-article-header">
          <span className="eyebrow">{estadio.local}</span>
          <h1>{titulo(estadio)}</h1>
          <p className="encyclopedia-summary">
            O acervo registra {plural(resumo.jogos, "jogo", "jogos")} do time masculino do Corinthians neste
            estádio, entre {dataCurta(primeiro.data)} e {dataCurta(ultimo.data)}: {campanha(resumo)}. Adversário
            mais frequente: {adversarios[0].nome} ({plural(adversarios[0].jogos, "jogo", "jogos")}).
          </p>
          <dl className="est-numeros">
            <div><dt>Jogos</dt><dd>{numero(resumo.jogos)}</dd></div>
            <div><dt>Vitórias</dt><dd>{numero(resumo.vitorias)}</dd></div>
            <div><dt>Empates</dt><dd>{numero(resumo.empates)}</dd></div>
            <div><dt>Derrotas</dt><dd>{numero(resumo.derrotas)}</dd></div>
            <div><dt>Gols marcados</dt><dd>{numero(resumo.golsPro)}</dd></div>
            <div><dt>Gols sofridos</dt><dd>{numero(resumo.golsContra)}</dd></div>
          </dl>
          <div className="est-acoes">
            {estadio.nomeNoMapa && <a className="lt-botao principal" href={mapa}>Ver no mapa</a>}
            <Link className="lt-botao" href="/estadios/">Todos os estádios</Link>
          </div>
        </header>

        {historias.length > 0 && (
          <section className="encyclopedia-article-section" aria-labelledby="historias">
            <h2 id="historias">Histórias deste lugar</h2>
            <ul className="est-historias">
              {historias.slice(0, 12).map((fato) => (
                <li key={fato.id}>
                  <Link href={fato.href} prefetch={false}><small>{fato.data}</small>{fato.titulo}</Link>
                </li>
              ))}
            </ul>
            <Link className="lt-botao" href={`/enciclopedia/?lugar=${estadio.lugar}`}>
              Ver {plural(historias.length, "história", "histórias")} na linha do tempo
            </Link>
          </section>
        )}

        <section className="encyclopedia-article-section" aria-labelledby="adversarios">
          <h2 id="adversarios">Adversários mais frequentes</h2>
          <TabelaCampanha linhas={adversarios} coluna="Adversário" legenda="Campanha do Corinthians contra cada adversário neste estádio" />
        </section>

        {vitorias.length > 0 && (
          <section className="encyclopedia-article-section" aria-labelledby="vitorias">
            <h2 id="vitorias">Maiores vitórias</h2>
            <TabelaJogos jogos={vitorias} legenda="Vitórias com maior diferença de gols" />
          </section>
        )}

        <section className="encyclopedia-article-section" aria-labelledby="decadas">
          <h2 id="decadas">Década a década</h2>
          <TabelaCampanha linhas={getDecadas(estadio)} coluna="Década" legenda="Campanha do Corinthians por década" />
        </section>

        <section className="encyclopedia-article-section" aria-labelledby="jogos">
          <h2 id="jogos">{poucos ? "Todos os jogos" : "Primeiros e últimos jogos"}</h2>
          {poucos ? (
            <TabelaJogos jogos={jogos} legenda="Do mais antigo ao mais recente" />
          ) : (
            <>
              <TabelaJogos jogos={jogos.slice(0, 5)} legenda="Os cinco primeiros" />
              <br />
              <TabelaJogos jogos={jogos.slice(-15).reverse()} legenda="Os quinze mais recentes" />
            </>
          )}
        </section>

        <p className="est-fonte">
          Fonte dos jogos: Meu Timão. Cada placar leva à página do jogo na fonte. Os números são só do time
          masculino; os jogos do feminino estão em <a href="/as-brabas/">As Brabas</a>.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}

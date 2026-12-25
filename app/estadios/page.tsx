import type { Metadata } from "next";
import Link from "next/link";
import { AtlasTopo } from "../components/AtlasTopo";
import { SiteFooter } from "../components/SiteFooter";
import { serializeJsonLd } from "../enciclopedia/seo";
import "../enciclopedia/linha-do-tempo.css";
import { siteUrl } from "../site-config";
import { estadioPath, getEstadios, numero } from "./dados";
import "./estadios.css";

const estadios = getEstadios();
const title = "Estádios onde o Corinthians jogou";
const description = `Jogos, vitórias, empates e derrotas do Corinthians em ${estadios.length} estádios, do Campo do Lenheiro à Neo Química Arena, com placares e fontes.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/estadios/" },
  openGraph: { type: "website", locale: "pt_BR", siteName: "ATLAS1910", title, description, url: "/estadios/", images: ["/opengraph-image/"] },
  twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image/"] }
};

export default function EstadiosPage() {
  const lista = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: title,
    itemListElement: estadios.map((estadio, indice) => ({
      "@type": "ListItem",
      position: indice + 1,
      name: estadio.nome,
      url: new URL(estadioPath(estadio), siteUrl).toString()
    }))
  };

  return (
    <div className="site-shell lt-pagina">
      <AtlasTopo secao="estadios" />
      <main className="encyclopedia-main encyclopedia-article">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(lista) }} />
        <nav className="encyclopedia-breadcrumbs" aria-label="Navegação estrutural">
          <Link href="/">Início</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Estádios</span>
        </nav>
        <header className="encyclopedia-article-header">
          <h1>{title}</h1>
          <p className="encyclopedia-summary">
            Os estádios com dez jogos ou mais do time masculino no acervo. Abra um deles para ver placares,
            adversários e histórias.
          </p>
          <div className="est-acoes">
            <a className="lt-botao principal" href="/sccp-principal/">Ver todos no mapa</a>
          </div>
        </header>
        <section className="encyclopedia-article-section" aria-label="Lista de estádios">
          <div className="est-tabela" tabIndex={0} role="region" aria-label="Tabela de estádios">
            <table>
              <thead>
                <tr>
                  <th scope="col">Estádio</th>
                  <th scope="col">Cidade</th>
                  <th scope="col" className="num">Jogos</th>
                  <th scope="col" className="num">Vitórias</th>
                  <th scope="col" className="num">Empates</th>
                  <th scope="col" className="num">Derrotas</th>
                </tr>
              </thead>
              <tbody>
                {estadios.map((estadio) => (
                  <tr key={estadio.slug}>
                    <th scope="row"><Link href={estadioPath(estadio)} prefetch={false}>{estadio.nome}</Link></th>
                    <td>{estadio.local}</td>
                    <td className="num">{numero(estadio.resumo.jogos)}</td>
                    <td className="num">{numero(estadio.resumo.vitorias)}</td>
                    <td className="num">{numero(estadio.resumo.empates)}</td>
                    <td className="num">{numero(estadio.resumo.derrotas)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";

// Mesma barra do Atlas em Mapa (public/mapa/sccp-principal.html).
export function AtlasTopo({
  inicio = false,
  secao = "tempo"
}: {
  inicio?: boolean;
  secao?: "tempo" | "estadios";
}) {
  return (
    <header className="atlas-topo">
      <Link className="atlas-topo-marca" href="/" aria-label="ATLAS1910, página inicial">
        <Image src="/assets/PRETO-TRANSPARENTE.png" alt="" width={30} height={30} priority />
        <span>ATLAS1910</span>
      </Link>
      <nav className="atlas-topo-nav" aria-label="Navegação do portal">
        <Link href="/sccp-principal/" prefetch={false}>Mapa</Link>
        <Link href="/enciclopedia/" aria-current={secao === "tempo" ? (inicio ? "page" : "true") : undefined}>
          <span className="so-computador">Linha do Tempo</span>
          <span className="so-celular">Tempo</span>
        </Link>
        <Link className="so-computador" href="/estadios/" aria-current={secao === "estadios" ? "true" : undefined}>
          Estádios
        </Link>
        <Link className="so-computador" href="/acervo/">O acervo</Link>
        <a href="/as-brabas/">As Brabas</a>
      </nav>
    </header>
  );
}

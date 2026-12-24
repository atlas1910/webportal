# Linha do tempo e arquitetura de artigos

Pedido do usuário em 24/12/2026. Nada disto foi programado ainda.

## Decidido

- Cada evento, jogador e título tem categoria e artigo próprios.
- Os artigos ficam dentro de uma linha do tempo acessível por deslizamento: no topo no computador; na lateral no celular e no tablet.

## Ideia em aberto: a.C. e d.C.

"Antes do Corinthians" e "depois do Corinthians", com 1910 como ano zero. Serve para mostrar que houve um contexto para a criação do clube. O usuário avisou que o conceito não é final: não trate como decisão.

Cuidados para a proposta:
- Aqui existe ano zero (1910), ao contrário do calendário comum. 1909 = 1 a.C.; 1911 = 1 d.C.
- Mostre sempre o ano civil junto ("1914 · 4 d.C."). Sozinho, "4 d.C." será lido como depois de Cristo.
- Títulos, descrições, endereços e dados estruturados usam só o ano civil.
- 1910 é o ano da fundação, mas também tem fatos anteriores a 1º de setembro: ordene por data dentro do ano.

## Ponto de partida medido

- `app/enciclopedia/ocorrencias/TimelineExplorer.tsx` já navega por anos.
- Personagens e ocorrências têm página, endereço canônico e dados estruturados. **Títulos ainda não têm categoria nem artigo.**
- Nos 918 fatos do banco: 23 começam antes de 1910, 115 em 1910, 713 depois e 67 não trazem ano legível no campo de data (contagem automática pelo primeiro ano citado).

## Ordem sugerida

1. Endereço estável para ocorrências, independente do título.
2. Lista de títulos conferida pelo `atlas-historiador`; depois, categoria e artigos.
3. Jornada e protótipo da linha do tempo (`atlas-ux`, `atlas-ui`) nos três tamanhos de tela, com teclado e leitor de tela.
4. Junção de registros repetidos entre livros.
5. Revisão do `atlas-seo` e publicação com aprovação.

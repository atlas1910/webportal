# Diagnóstico das abas

Retrato de 24/12/2026, sobre a cópia local. Feito por leitura de código e medição dos dados; **não houve teste visual no navegador**. Marque `[x]` ao resolver.

## Situação geral

- Site no ar em https://atlas1910.vercel.app, plano Hobby, publicação diária automática, nenhum erro de execução nos últimos 7 dias.
- A Enciclopédia não está publicada (404); está em commit local, no branch `atlas/skill-webgis-agentes`, ainda sem push.
- A cópia local está 83 commits atrás do GitHub, todos do robô de dados. Nenhum toca nos arquivos alterados localmente.

## Ordem sugerida

1. Salvar em commit o trabalho local e trazer os 83 commits.
2. Navegação entre abas (N1, N2).
3. Mapa respondendo antes dos dados e limites mais leves (M1, M3, B1).
4. Lentidão de fichas e filtros (M2).
5. Jogos das Brabas fora do mapa (B2).
6. Filtros e nomes repetidos da Enciclopédia (E1, E2), e então publicá-la.
7. Quiz com dados reais.

## Navegação

- [x] **N1 alta** (corrigido em 24/12/2026) "As Brabas" abre dentro do iframe do mapa masculino, e a volta empilha outro. `public/mapa/sccp-principal.html:83`, `public/as-brabas.html:86`, `public/js/app.js:42,46`. Usar `target="_top"` e `window.top.location`.
- [x] **N2 alta** (corrigido em 24/12/2026) Os mapas não têm link para a home, o acervo ou a enciclopédia; "Voltar para a home" leva ao mapa masculino.

## Home

Fortes: atalhos temáticos funcionam; página leve (7 KB comprimidos); metadados completos.

- [ ] **H1 média** Links do menu e rodapé com 10 px, difíceis de tocar. `app/globals.css:216,510,565`
- [ ] **H2 média** Página 404 em inglês, sem navegação. Falta `app/not-found.tsx`
- [ ] **H3 baixa** Aba atual sem destaque. `app/components/SiteHeader.tsx:21`
- [ ] **H4 baixa** "Países visitados" usa a miniatura das torcidas. `app/page.tsx:46`

## Mapa masculino

Fortes: 6.346 jogos coerentes entre arquivos; partidas só baixam sob demanda; textos escapados.

- [x] **M1 alta** (corrigido em 24/12/2026) Botões só funcionam depois de baixar tudo. `public/js/app.js:100-106`
- [ ] **M2 alta** Ficha leva até 3,4 s e filtro até 4 s, medidos em Node num PC. Comparação de nomes a cada par. `public/js/camadas.js:1122-1171`
- [x] **M3 alta** (corrigido em 24/12/2026) Limites de países: 6 MB (2 MB comprimidos) na abertura. Agora 420 KB comprimidos (Brabas: 127 KB), gerados por `scripts/simplificar_limites.py`.
- [ ] **M4 média** Falhas de rede invisíveis. `public/js/app.js:166,1641`
- [ ] **M5 média** Legenda não explica o tamanho dos círculos. `public/js/camadas.js:172-216,1711`
- [ ] **M6 média** Crédito das fontes com 6 px; rotas sem crédito OSM. `public/css/style.css:1567`
- [ ] **M7 média** Círculos pequenos demais para o dedo; sem acesso por teclado.
- [ ] **M8 baixa** Botão direito, Ctrl+S e Ctrl+U bloqueados. `public/js/app.js:120`
- [ ] **M9 baixa** Leaflet em CDN sem verificação; proj4 baixado sem uso.

## As Brabas

Fortes: 567 partidas batem com os estádios; filtros corretos nas 10 categorias; links antigos preservados.

- [x] **B1 alta** (corrigido em 24/12/2026) Mesmo travamento na carga. `public/js/brabas.js:164-176`
- [ ] **B2 alta** 21 partidas em 10 registros sem coordenada, inalcançáveis no mapa.
- [ ] **B3 alta** 144 jogos sem geometria em `as_brabas_jogos.geojson`; a cópia de setembro tinha 3. Não afeta o mapa atual.
- [ ] **B4 média** Total de títulos fixo em 19 no código. `public/js/brabas.js:1163`. Conferir em fonte oficial.
- [ ] **B5 média** Estádios duplicados (Joaquinzão, Martins Pereira, Nicolau Alayon).
- [ ] **B6 média** Painel do estádio ignora o filtro escolhido. `public/js/brabas.js:266`
- [ ] **B7 baixa** 31% do código idêntico ao do mapa masculino.

## Acervo

Fortes: estática, leve, metadados próprios.

- [ ] **A1 média** Título de 64 px pode ser cortado no celular. `app/globals.css:229`

## Enciclopédia (não publicada)

Fortes: 1.040 perfis e 665 ocorrências; toda ocorrência com fonte; JSON grande fica só no servidor.

- [ ] **E1 alta** Filtro "Jogadores" mostra 25; 994 perfis sem categoria caem em "Outras pessoas". `app/enciclopedia/PersonSearch.tsx:48`
- [ ] **E2 alta** 145 nomes repetidos em 348 perfis, sem ligação entre si.
- [ ] **E3 alta** 993 perfis sem conteúdo. Dos 47 com algum conteúdo, 33 já estão entre os 60 primeiros da lista; os demais ficam espalhados até o fim.
- [ ] **E4 média** 24 de 26 blocos de "Números no futebol" vazios. `app/enciclopedia/personagens/[slug]/page.tsx:390`
- [ ] **E5 média** Datas ordenadas como texto. `app/enciclopedia/ocorrencias/page.tsx:46`
- [ ] **E6 média** 50 ocorrências sem ano somem da linha do tempo. `app/enciclopedia/ocorrencias/page.tsx:55`
- [ ] **E7 média** Sem ligação com o mapa, embora o banco tenha 253 eventos com coordenadas.
- [ ] **E8 média** Fonte grafada "Resistência e Rendção", em 78 perfis.
- [ ] **E9 média** O lint falha com 3 erros. `app/enciclopedia/personagens/[slug]/FootballStats.tsx:371,372,518`

## Quiz

Fortes: código pequeno; avisa que é demonstração.

- [ ] **Q1 alta** Não é um quiz: prévia de retrospectiva com 3 jogos fixos.
- [ ] **Q2 média** "Editar jogos" duplica o jogo ao finalizar. `PreviewExperience.tsx:93`

## Publicação

- [ ] **V1 média** Cache de um ano em `/js` e `/css` com versão manual. `next.config.ts:55`
- [ ] **V2 média** Commit e deploy diários mesmo sem dado novo. `.github/workflows/update-meutimao.yml:44`
- [ ] **V3 média** Workflow com permissão de escrita instala pacotes sem versão fixa.
- [ ] **V4** Esclarecer com a Vercel se a doação é compatível com o plano gratuito.

## Avaliado e descartado por enquanto

MapLibre e PMTiles: são 394 pontos, e os gargalos são ordem de carga, peso dos limites e comparação de nomes. A troca custaria a projeção Equal Earth.

# Nova aba, camada ou mapa

## Nova camada em mapa existente
1. `atlas-dados-geo`: GeoJSON em EPSG:4326, 5 casas decimais, só os campos usados, com fonte e data. Acima de 500 KB comprimidos, simplificar ou dividir.
2. `atlas-mapa`: entrada no catálogo `public/js/camadas.js`, com ID estável, legenda, atribuição e carga sob demanda.
3. Se a camada for das Brabas, o ID também está repetido em `proxy.ts` e `app/sccp-principal/page.tsx`.
4. Conferir o link direto `?camada=` e `?subgrupo=`.

## Nova aba
1. Definir a pergunta que a aba responde e de onde vêm os dados.
2. `atlas-interface`: `app/<rota>/page.tsx` como componente de servidor, com título, descrição, canonical, sitemap e links no cabeçalho e rodapé.
3. Abrir a partir da home e voltar a ela, no celular e no desktop.

## Novo mapa dentro do Next
Evite repetir o iframe: é a causa da navegação presa. Use um componente cliente que crie o Leaflet no `useEffect` e o destrua ao sair. Hospede o Leaflet no próprio site em vez de CDN. Estados obrigatórios: carregando, vazio, erro com nova tentativa.

## Quiz ou retrospectiva
A prévia em `../QUIZ/QUIZ - DESLOSCAMENTOS` tem 3 jogos fixos no código. Para virar produto:
1. exportar os jogos de `../QUIZ/Banco_Resultados_Corinthians` para um JSON enxuto;
2. trazer componente e CSS para uma rota do portal, sem copiar `layout.tsx`, `globals.css` ou `package.json`;
3. perguntas históricas vêm de `../QUIZ/Banco_Corinthians_Unificado`, só com fonte e status "revisado".

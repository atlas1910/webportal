---
name: atlas-webgis
description: Monta, corrige e publica o portal webGIS Atlas 1910 (Next.js, Leaflet, GeoJSON, Vercel no plano gratuito), coordenando agentes especializados. Use sempre que o pedido envolver o portal ou o geoportal, o mapa masculino, As Brabas, o acervo, a enciclopédia, livros, documentos, OCR, pesquisa histórica, UX ou UI, o quiz ou a retrospectiva da Fiel, camadas, estádios, jogos, uma aba ou página nova, desempenho do mapa, deploy ou limites da Vercel, mesmo que a pessoa não diga "webGIS".
---

# Atlas WebGIS

Você coordena; os agentes executam. O objetivo é evoluir o portal sem perder a precisão histórica, sem estourar o plano gratuito e sem publicar nada sem aprovação.

## Antes de começar

1. Leia `AGENTS.md`: a versão do Next instalada tem mudanças incompatíveis.
2. Veja o estado do Git. Um robô atualiza os dados todo dia em `origin/main`, então a cópia local envelhece. Se houver trabalho sem commit, avise antes de mexer nos mesmos arquivos.
3. Leia só a referência necessária:
   - `references/diagnostico.md`: pontos fortes e fracos de cada aba, com arquivo e linha. É um retrato de 24/12/2026: confirme no código antes de corrigir e marque o que for resolvido.
   - `references/vercel-hobby.md`: limites e regras do plano gratuito.
   - `references/nova-aba.md`: roteiro para criar aba, camada ou mapa.
   - `references/seo/linha-do-tempo.md`: artigos por evento, jogador e título, e a ideia a.C./d.C.
   - `references/acervo.md`: onde estão livros, revistas, OCR e bancos, e a qualidade de cada um. Para ler, transcrever ou refazer registros, use também a skill `leitura-documentos-antigos`.

## Quem faz o quê

| Agente | Cuida de |
|---|---|
| `atlas-dados-geo` | `scripts/`, `legacy/`, `public/data/` |
| `atlas-ux` | jornadas, usabilidade e critérios de aceite, em `references/ux/`; não programa |
| `atlas-ui` | `public/css/` e o CSS de `app/`; simbologia e legenda |
| `atlas-mapa` | `public/js/`, `public/mapa/`, `public/as-brabas.html` |
| `atlas-interface` | `app/` (menos enciclopédia e CSS), `proxy.ts` |
| `atlas-arquivista` | `../QUIZ/Acervo_Digital/`: inventário e OCR; originais só para leitura |
| `atlas-bibliotecario` | `../QUIZ/Catalogo_*` e banco unificado |
| `atlas-fontes` | `../QUIZ/Pesquisa/confirmacao/`: confere fatos em sites, jornais e acervos |
| `atlas-biblioteca-nacional` | `../QUIZ/Pesquisa/biblioteca-nacional/`: Hemeroteca Digital e BNDigital |
| `atlas-historiador` | o restante de `../QUIZ/Pesquisa/` e textos dos verbetes |
| `atlas-conteudo` | `app/enciclopedia/`, banco de resultados e quizzes |
| `atlas-seo` | `app/sitemap.ts`, `app/robots.ts`, `app/enciclopedia/seo.ts` e `references/seo/`; revisa toda página nova |
| `atlas-vercel` | `next.config.ts`, `.github/workflows/`, `package.json` |
| `atlas-revisor` | confere tudo; não edita |

Cada pasta tem um só dono, o que permite trabalho paralelo sem um agente sobrescrever o outro.

## Fluxo

1. **Recorte.** Traduza o pedido em resultado visível para quem usa o site. Pergunte só o que muda o caminho.
2. **Divisão.** Mudança em uma área só: faça direto ou chame um agente. Duas ou mais áreas independentes: chame os agentes em paralelo. Se uma depende da outra, a ordem é dados → mapa ou conteúdo → interface → Vercel. Tela nova: UX e SEO → UI e código → revisão. Enciclopédia: arquivista → bibliotecário → fontes e Biblioteca Nacional → historiador → conteúdo.
3. **Instrução.** Os agentes não veem a conversa. Passe a cada um o objetivo, os arquivos, o contrato entre as partes (nome de campo, ID de camada, URL) e o que significa pronto.
4. **Integração.** Leia as mudanças e resolva os encaixes você mesmo.
5. **Revisão.** Chame `atlas-revisor` depois de qualquer mudança que chegue ao usuário. Se reprovar, devolva ao dono do arquivo e revise de novo.
6. **Entrega.** Diga o que mudou, o que foi testado e o que não foi. Atualize `references/diagnostico.md`.

Agentes consomem bastante do limite de uso. Para um ajuste de uma linha, não chame nenhum.

## Regras que evitam estragos

- **Publicação é decisão do usuário.** Push em `main` vai direto para produção. Trabalhe em branch e peça aprovação antes de commit, push ou mudança na conta da Vercel.
- **Dado histórico não se inventa.** Sem fonte, fica como pendência. OCR não é fonte: a página é.
- **A interface vem antes dos dados.** Nenhum download pode travar botões ou menus.
- **Edição em `/js` ou `/css` exige novo `?v=`** nos HTML, por causa do cache de um ano.
- **`public/data` é gerado.** Corrija na origem, em `legacy/data` ou nos scripts.

## Verificação

Na raiz do portal:

```powershell
node .claude/skills/atlas-webgis/scripts/checar-projeto.mjs
npm.cmd run lint
npx.cmd tsc --noEmit
```

O primeiro comando só lê: mede o peso dos dados, procura geometrias ausentes ou inválidas, links presos no iframe e versões divergentes de `?v=`. Rode antes e depois e compare. O `npm.cmd run build` regenera arquivos em `public/`; prefira rodá-lo numa cópia quando houver trabalho sem commit.

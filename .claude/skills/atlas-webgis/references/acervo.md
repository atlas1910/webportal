# Acervo e base de conhecimento

Levantado em 24/12/2026. Caminhos relativos à raiz do portal; `ACERVO` = `../../../01-PROJETOS/05-HISTORIA-E-MEMORIA/PSJ 100 ANOS`. Os catálogos ainda citam `D:\0-ATLAS DO POVO\00-PSJ 100 ANOS`, pasta que mudou para esse endereço.

## O que existe

| Material | Onde | Situação |
|---|---|---|
| Banco unificado | `../QUIZ/Banco_Corinthians_Unificado/corinthians_unificado.sqlite` | 918 eventos, 1.247 nomes, 2.607 páginas citadas, 216 lugares |
| Banco de resultados | `../QUIZ/Banco_Resultados_Corinthians/resultados_corinthians.sqlite` | 6.352 partidas; escalações vazias, 2 lances |
| Livros e teses | `ACERVO/BIBLIO` | 15 PDFs e 1 MOBI; 6 obras catalogadas |
| Revista Corinthians, 1927-1958 | `ACERVO/Exemplares` | 115 PDFs; 6 lidos em parte, 29 fatos |
| A Gazeta Esportiva | `ACERVO/REVISTAS - GAZETA ESPORTIVA` | 7 PDFs, sem catálogo |
| Estatuto do clube | `../../../08-ACERVO-E-REFERENCIAS` | 1 PDF, sem catálogo |
| OCR do Almanaque | `ACERVO/BIBLIO/Almanaque_Corinthians_OCR/_ocr_progress.jsonl` | 4.018 partidas em 269 páginas; falha nas páginas 268 e 271; páginas não processadas: 269, 270; sem texto corrido |
| OCR da tese de Salun, p. 62-94 | `../QUIZ/salun_ocr_pages_62_94.txt` | texto por página |
| OCR de Haja Coração | `../QUIZ/Catalogo_Haja_Coracao/_working` | texto por página |

Eventos por obra: Diaféria 422, Negreiros 164, Goulart 119, Salun 105, Domingos 54, Revista 29, Marques 25.

## Qualidade medida

- Almanaque: de 3.273 partidas com data lida, 3.088 (94%) coincidem em data e placar com o banco de resultados; 82 divergem no placar, 103 têm data fora do banco e outras 745 ficaram sem data. Coincidir não prova independência entre as fontes.
- Só 29 dos 918 eventos estão marcados como revisados e nenhum tem dificuldade de quiz avaliada.
- Os 918 têm página citada.
- `confidence` mistura `alta`/`high` e `média`/`medium`; 159 estão vazios.

## Prioridades sugeridas

1. Inventariar as 115 revistas e a Gazeta Esportiva e completar a leitura: são as fontes de época mais próximas dos fatos.
2. Conferir na imagem as 82 divergências de placar do Almanaque.
3. Ligar os nomes repetidos entre livros, sem fundir.
4. Revisar primeiro fundação, Parque São Jorge, títulos, Invasão de 1976 e Democracia Corinthiana.
5. Preencher escalações e gols com fonte.

## Onde pesquisar fora

Hemeroteca Digital Brasileira (Biblioteca Nacional), Arquivo Público do Estado de São Paulo, Arquivo Histórico Municipal de São Paulo, acervos de O Estado de S. Paulo e da Folha, bibliotecas de teses da USP, PUC-SP e Unifesp, Museu do Futebol e o memorial do clube. Verifique acesso e termos de uso de cada um antes de coletar.

## Regras

- Originais nunca são alterados.
- `../QUIZ` está fora do Git: cópia em `../QUIZ/_backups/<data>/` antes de editar.
- O repositório do portal é público. Nele entram fatos, paráfrases e citações curtas; não entram digitalizações nem textos integrais protegidos.

## Fluxo

documento → `atlas-arquivista` (inventário e OCR) → `atlas-bibliotecario` (registro e nomes) → `atlas-historiador` (verificação e verbete) → `atlas-conteudo` (enciclopédia e quiz) → `atlas-revisor`

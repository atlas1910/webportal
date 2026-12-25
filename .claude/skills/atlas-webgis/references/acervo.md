# Acervo e base de conhecimento

Levantado em 24/12/2026. Caminhos relativos à raiz do portal; `ACERVO` = `../../../01-PROJETOS/05-HISTORIA-E-MEMORIA/PSJ 100 ANOS`. Os catálogos ainda citam `D:\0-ATLAS DO POVO\00-PSJ 100 ANOS`, pasta que mudou para esse endereço.

## O que existe

| Material | Onde | Situação |
|---|---|---|
| Banco unificado | `../QUIZ/Banco_Corinthians_Unificado/corinthians_unificado.sqlite` | 918 eventos, 1.247 nomes, 2.607 páginas citadas, 216 lugares |
| Banco de resultados | `../QUIZ/Banco_Resultados_Corinthians/resultados_corinthians.sqlite` | 6.352 partidas; escalações vazias, 2 lances |
| Livros e teses | `ACERVO/BIBLIO` | 15 PDFs e 1 MOBI; 6 obras catalogadas |
| Revista Corinthians, 1927-1958 | `ACERVO/Exemplares` | 115 PDFs, nº 1 a 110 sem o nº 85, mais edições de 1933 a 1946; 6 catalogados em parte, 29 fatos |
| A Gazeta Esportiva | `ACERVO/REVISTAS - GAZETA ESPORTIVA` | 1935, 425 páginas em 1 PDF; outros 6 e o ZIP são partes prováveis; sem texto |
| Estatuto do clube | `../../../08-ACERVO-E-REFERENCIAS` | 1 PDF, 48 páginas, sem texto |
| Inventário | `../QUIZ/Acervo_Digital/inventario.csv` | 145 arquivos com hash, páginas, data e base da data |
| Texto da Revista | `../QUIZ/Catalogo_Revista_Corinthians/texto_extraido_paginas.jsonl` | 2.554 páginas: falta leitura crítica, não OCR; busque com `leitura-documentos-antigos/scripts/buscar.py` |
| OCR do Almanaque | `ACERVO/BIBLIO/Almanaque_Corinthians_OCR/_ocr_progress.jsonl` | 4.018 partidas; o PDF tem 369 páginas e faltam as de 268 a 369; sem texto corrido |
| OCR da tese de Salun, p. 62-94 | `../QUIZ/salun_ocr_pages_62_94.txt` | texto por página |
| OCR de Haja Coração | `../QUIZ/Catalogo_Haja_Coracao/_working` | texto por página |

Eventos por obra: Diaféria 422, Negreiros 164, Goulart 119, Salun 105, Domingos 54, Revista 29, Marques 25.

## Qualidade medida

- Almanaque: de 3.273 partidas com data lida, 3.088 (94%) coincidem em data e placar com o banco de resultados; 82 divergem no placar, 103 têm data fora do banco e outras 745 ficaram sem data. Coincidir não prova independência entre as fontes.
- Só 29 dos 918 eventos estão marcados como revisados e nenhum tem dificuldade de quiz avaliada.
- Os 918 têm página citada.
- Piloto de 24/12/2026 (`../QUIZ/Pesquisa/piloto-1937/`): dos 11 fatos da revista de 1937, já marcados como revisados, 3 tinham erro de leitura e 3 pediram ajuste. "Revisado" na versão 1 não dispensa conferir a imagem.
- `confidence` mistura `alta`/`high` e `média`/`medium`; 159 estão vazios.

## Prioridades sugeridas

1. Refazer os 918 registros por lotes, com a skill `leitura-documentos-antigos`, e catalogar as 109 revistas ainda sem leitura crítica. OCR da Gazeta de 1935, do Estatuto e do resto do Almanaque.
2. Conferir na imagem as 82 divergências de placar do Almanaque.
3. Ligar os nomes repetidos entre livros, sem fundir.
4. Revisar primeiro fundação, Parque São Jorge, títulos, Invasão de 1976 e Democracia Corinthiana.
5. Preencher escalações e gols com fonte.

## Onde pesquisar fora

Meu Timão, Todo Poderoso Timão e Timãopédia (endereços em `atlas-fontes`), Hemeroteca Digital Brasileira (Biblioteca Nacional), Arquivo Público do Estado de São Paulo, Arquivo Histórico Municipal de São Paulo, acervos de O Estado de S. Paulo e da Folha, bibliotecas de teses da USP, PUC-SP e Unifesp, Museu do Futebol e o memorial do clube. Verifique acesso e termos de uso de cada um antes de coletar.

## Regras

- Originais nunca são alterados.
- `../QUIZ` está fora do Git: cópia em `../QUIZ/_backups/<data>/` antes de editar.
- O repositório do portal é público. Nele entram fatos, paráfrases e citações curtas; não entram digitalizações nem textos integrais protegidos.

## Fluxo

documento → `atlas-arquivista` (inventário e OCR) → `atlas-bibliotecario` (registro e nomes) → `atlas-fontes` e `atlas-biblioteca-nacional` (confirmação externa) → `atlas-historiador` (interpretação e verbete) → `atlas-conteudo` (enciclopédia e quiz) → `atlas-revisor`

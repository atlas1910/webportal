---
name: leitura-documentos-antigos
description: Lê, transcreve e critica documentos brasileiros antigos (revistas, jornais, atas, estatutos e livros de 1910 a 1971) sem se enganar com a grafia da época, o jargão do futebol ou erros de OCR, e refaz registros já catalogados com método histórico. Use sempre que a tarefa envolver a Revista Corinthians, A Gazeta Esportiva, o Almanaque, OCR, português antigo, transcrição, datação, conferência de nome, data ou placar, ou revisão do banco de fatos, mesmo que a pessoa só peça para "ver o que diz a página".
---
# Leitura de documentos antigos

O texto extraído serve para **achar** a página. Quem **prova** é a imagem. Um OCR errado costuma virar uma palavra plausível: no catálogo original, "A. A. Allemã de Esportes" (clube alemão) virou "Além de Esportes" em três fatos marcados como revisados.

## Passos

1. **Identifique o documento.** Título, número, data impressa e onde ela está (capa, expediente, rodapé). Nome de arquivo e pasta são pista, não prova.
2. **Situe a grafia** pelo ano: `references/ortografia.md`. Isso evita "corrigir" o que está certo e aceitar o que é erro de leitura.
3. **Procure com tolerância**: `python scripts/buscar.py "atletismo" --ocr`. Encontra `athletismo` e pequenos erros de OCR. Zero resultado não prova ausência: veja a cobertura do texto.
4. **Abra a imagem** da página inteira e amplie nomes, números, datas e placares (300 dpi ou mais). Muitos PDFs trazem duas páginas impressas por folha: registre a do PDF e a impressa.
5. **Transcreva** o trecho que sustenta o fato, literal, com as convenções de `references/transcricao-e-ocr.md`. A leitura modernizada vai em campo separado.
6. **Interprete** com o sentido da época: `references/vocabulario.md`.
7. **Critique a fonte e registre**: `references/metodo.md`. É também o protocolo para refazer os registros existentes.

## Regras que não se dobram

- Não complete de memória o que a página não mostra. Use `[ilegível]` ou `[1936?]` e diga por quê.
- Nome próprio fica como impresso; a forma preferida é outro campo.
- Número duvidoso exige segunda leitura independente (outra passagem, outro documento ou o banco de resultados).
- A primeira versão do registro é preservada. Corrigir é criar a versão 2, com motivo.
- O repositório é público: aqui entram método e citações curtas, nunca páginas ou transcrições longas.

"""Busca tolerante à grafia antiga e, com --ocr, a um erro de leitura por palavra.
Uso: python buscar.py "bola ao cesto" [--ocr] [--max 20] [--fonte RC-SRC-003] [--arquivo transcricoes.jsonl]
Somente leitura. O resultado localiza páginas; a imagem é que confirma."""
import argparse, hashlib, json, re, sys, tempfile, unicodedata
from functools import lru_cache
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[4]
PADRAO = RAIZ.parent / "QUIZ/Catalogo_Revista_Corinthians/texto_extraido_paginas.jsonl"
PALAVRA = re.compile(r"[^\W_]+(?:['’][^\W_]+)?")

@lru_cache(maxsize=None)
def norma(p):
    p = "".join(c for c in unicodedata.normalize("NFD", p.lower().replace("ç", "ss")) if c.isalnum())
    for a, b in (("ph", "f"), ("th", "t"), ("rh", "r"), ("y", "i"), ("sc", "c"), ("ct", "t"),
                 ("pt", "t"), ("mn", "n"), ("gn", "n"), ("mpt", "nt")):
        p = p.replace(a, b)
    p = re.sub(r"([aeiou])h([aeiou])", r"\1\2", p)
    p = re.sub(r"^h", "", p)
    p = re.sub(r"([^\d])\1", r"\1", p)
    return re.sub(r"z$", "s", p)

@lru_cache(maxsize=None)
def perto(a, b):
    """Distância de edição <= 1; palavras curtas e números exigem igualdade."""
    if a == b: return True
    if len(a) < 5 or a.isdigit() or abs(len(a) - len(b)) > 1: return False
    i = 0
    while i < min(len(a), len(b)) and a[i] == b[i]: i += 1
    return a[i+1:] == b[i+1:] or a[i:] == b[i+1:] or a[i+1:] == b[i:]

def indice(arquivo):
    """Palavras normalizadas por página, guardadas na pasta temporária até o arquivo mudar."""
    st = arquivo.stat()
    chave = hashlib.sha1(f"{arquivo.resolve()}{st.st_mtime_ns}{st.st_size}{Path(__file__).stat().st_mtime_ns}".encode()).hexdigest()[:16]
    guardado = Path(tempfile.gettempdir()) / f"atlas-busca-{chave}.json"
    paginas = [json.loads(l) for l in open(arquivo, encoding="utf-8")]
    if guardado.exists():
        return paginas, json.loads(guardado.read_text("utf-8"))
    print("Preparando o índice (só na primeira busca)...", file=sys.stderr)
    palavras = [[norma(m.group()) for m in PALAVRA.finditer(p["text"])] for p in paginas]
    guardado.write_text(json.dumps(palavras, ensure_ascii=False), "utf-8")
    return paginas, palavras

def achar(n, alvo, igual):
    """Posições (início, fim) em palavras. Aceita palavra partida em duas na quebra de linha."""
    def passo(j, a):
        if j < len(n) and igual(a, n[j]): return 1
        if j + 1 < len(n) and 2 <= len(n[j]) < len(a) and a[0] == n[j][0] and igual(a, norma(n[j] + n[j+1])): return 2
        return 0
    for i in range(len(n)):
        j = i
        for a in alvo:
            k = passo(j, a)
            if not k: break
            j += k
        else:
            yield i, j - 1

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(); ap.add_argument("termo"); ap.add_argument("--ocr", action="store_true")
    ap.add_argument("--max", type=int, default=20); ap.add_argument("--fonte"); ap.add_argument("--arquivo", type=Path, default=PADRAO)
    a = ap.parse_args(); alvo = [norma(m.group()) for m in PALAVRA.finditer(a.termo)]
    if not alvo: sys.exit("Informe uma palavra.")
    igual = perto if a.ocr else (lambda x, y: x == y)
    total = lidas = 0; achadas = set()
    for r, n in zip(*indice(a.arquivo)):
        if a.fonte and r["source_id"] != a.fonte: continue
        lidas += 1; pos = None
        for i, j in achar(n, alvo, igual):
            total += 1; achadas.add((r["source_id"], r["pdf_page"]))
            if total <= a.max:
                t = r["text"]; pos = pos or [m.span() for m in PALAVRA.finditer(t)]; ini, fim = pos[i][0], pos[j][1]
                print(f"{r['source_id']} p.{r['pdf_page']}: " + " ".join((t[max(0,ini-60):ini] + "«" + t[ini:fim] + "»" + t[fim:fim+60]).split()))
    print(f"\n{total} ocorrências em {len(achadas)} páginas ({lidas} páginas pesquisadas).")

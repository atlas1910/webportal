// Checagem somente leitura do portal. Uso, na raiz: node .claude/skills/atlas-webgis/scripts/checar-projeto.mjs
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { gzipSync } from "node:zlib";

const root = process.cwd();
const dataDir = join(root, "public", "data");
if (!existsSync(dataDir)) {
  console.error("public/data não encontrado. Rode na raiz do portal.");
  process.exit(2);
}

const LIMITE_GZIP_KB = 500;
const erros = [];
const avisos = [];
const rel = (p) => relative(root, p).replaceAll("\\", "/");

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]
  );

function coordenadaInvalida(c) {
  if (!Array.isArray(c)) return true;
  if (typeof c[0] === "number") {
    return !(Math.abs(c[0]) <= 180 && Math.abs(c[1]) <= 90);
  }
  return c.some(coordenadaInvalida);
}

const geometriaInvalida = (g) =>
  g.type === "GeometryCollection"
    ? (g.geometries ?? []).some(geometriaInvalida)
    : coordenadaInvalida(g.coordinates);

console.log("DADOS                                                      feições  sem geom.  bruto KB  gzip KB");
for (const file of walk(dataDir).filter((f) => /\.(geo)?json$/.test(f))) {
  const buf = readFileSync(file);
  const gz = Math.round(gzipSync(buf, { level: 6 }).length / 1024);
  let json;
  try {
    json = JSON.parse(buf.toString("utf8"));
  } catch (e) {
    erros.push(`${rel(file)}: JSON inválido (${e.message})`);
    continue;
  }
  const feats = Array.isArray(json.features) ? json.features : null;
  const nulas = feats ? feats.filter((f) => !f.geometry).length : 0;
  const foras = feats ? feats.filter((f) => f.geometry && geometriaInvalida(f.geometry)).length : 0;
  console.log(
    rel(file).padEnd(58),
    String(feats?.length ?? "-").padStart(7),
    String(feats ? nulas : "-").padStart(10),
    String(Math.round(buf.length / 1024)).padStart(9),
    String(gz).padStart(8)
  );
  if (foras) erros.push(`${rel(file)}: ${foras} feições com coordenada fora de faixa`);
  if (nulas) avisos.push(`${rel(file)}: ${nulas} feições sem geometria`);
  if (gz > LIMITE_GZIP_KB) avisos.push(`${rel(file)}: ${gz} KB comprimidos (alvo: até ${LIMITE_GZIP_KB})`);
}

const htmls = ["public/mapa/sccp-principal.html", "public/as-brabas.html"].filter((f) =>
  existsSync(join(root, f))
);
const versoes = new Map();
for (const f of htmls) {
  const html = readFileSync(join(root, f), "utf8");

  for (const [tag, href] of html.matchAll(/<a\b[^>]*\bhref="(\/[^"]*)"[^>]*>/g)) {
    if (!/target="_(top|blank)"/.test(tag)) {
      avisos.push(`${f}: link para ${href} sem target="_top" (fica preso no iframe)`);
    }
  }

  for (const [, , url] of html.matchAll(/<(script|link)\b[^>]*\b(?:src|href)="([^"]+\.(?:js|css)[^"]*)"/g)) {
    if (/^(https?:)?\/\//.test(url)) continue;
    const [caminho, query = ""] = url.split("?");
    const nome = caminho.replace(/^\/+/, "");
    const v = new URLSearchParams(query.replaceAll("&amp;", "&")).get("v");
    if (!v) avisos.push(`${f}: ${nome} sem ?v= (cache de um ano)`);
    versoes.set(nome, [...(versoes.get(nome) ?? []), { f, v }]);
  }
}
for (const [nome, usos] of versoes) {
  if (new Set(usos.map((u) => u.v)).size > 1) {
    avisos.push(`${nome}: versões diferentes: ${usos.map((u) => `${u.f}=${u.v}`).join(", ")}`);
  }
}

console.log(`\nERROS (${erros.length})`);
erros.forEach((e) => console.log("  -", e));
console.log(`AVISOS (${avisos.length})`);
avisos.forEach((a) => console.log("  -", a));
process.exit(erros.length ? 1 : 0);

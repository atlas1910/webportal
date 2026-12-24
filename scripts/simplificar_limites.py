"""Gera paises_limites_web.geojson, versão leve dos limites de países.

Rode só quando paises_limites_wof.geojson mudar (requer shapely >= 2.1):
    python scripts/simplificar_limites.py

A simplificação é feita em conjunto, para fronteiras comuns continuarem iguais.
América do Sul e países pequenos mantêm mais detalhe; o resto é mais simples.
"""
import json
from pathlib import Path

import shapely
from shapely.geometry import shape

BASE = Path(__file__).resolve().parent / "data" / "basemap"
AMERICA_DO_SUL = set("BRA ARG URY PRY BOL PER CHL ECU COL VEN GUY SUR GUF".split())
AREA_PAIS_PEQUENO = 2.0  # graus quadrados
DETALHADO = {"tolerancia": 0.004, "ilha_minima": 1e-4, "precisao": 1e-4}
SIMPLES = {"tolerancia": 0.05, "ilha_minima": 5e-3, "precisao": 1e-3}


def poligonos(geometria):
    partes = []
    for parte in shapely.get_parts(shapely.make_valid(geometria)):
        if parte.geom_type == "Polygon":
            partes.append(parte)
        elif parte.geom_type == "MultiPolygon":
            partes.extend(parte.geoms)
    return shapely.multipolygons(partes)


def main():
    origem = json.loads((BASE / "paises_limites_wof.geojson").read_text(encoding="utf8"))
    originais = [poligonos(shape(f["geometry"])) for f in origem["features"]]
    versoes = {
        p["tolerancia"]: shapely.coverage_simplify(originais, p["tolerancia"])
        for p in (DETALHADO, SIMPLES)
    }

    features = []
    for i, feature in enumerate(origem["features"]):
        codigo = feature["properties"]["ADM0_A3"]
        detalhar = codigo in AMERICA_DO_SUL or originais[i].area < AREA_PAIS_PEQUENO
        perfil = DETALHADO if detalhar else SIMPLES
        partes = list(shapely.get_parts(versoes[perfil["tolerancia"]][i]))
        maior = max(partes, key=lambda p: p.area)
        partes = [p for p in partes if p is maior or p.area >= perfil["ilha_minima"]]
        geometria = shapely.set_precision(
            shapely.multipolygons(partes), perfil["precisao"], mode="pointwise"
        )
        if geometria.is_empty:
            raise ValueError(f"{codigo} ficou sem geometria")
        features.append({**feature, "geometry": json.loads(shapely.to_geojson(geometria))})

    destino = BASE / "paises_limites_web.geojson"
    texto = json.dumps({**origem, "features": features}, ensure_ascii=False, separators=(",", ":"))
    destino.write_text(texto + "\n", encoding="utf8", newline="\n")
    print(f"{destino.name}: {len(features)} países, {len(texto) // 1024} KB")


if __name__ == "__main__":
    main()

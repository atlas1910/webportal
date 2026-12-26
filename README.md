# ATLAS1910

Mapas, personagens, estádios e jogos do Corinthians.

https://atlas1910.vercel.app

## Uso

Requer Node.js 20.9 ou superior.

```powershell
npm install
npm run dev
npm run build
```

`SITE_URL` troca o domínio usado nos endereços canônicos e no sitemap.

## Pastas

- `app`: páginas do portal, sitemap e robots
- `public/mapa` e `public/as-brabas.html`: mapas
- `public/data`: dados servidos pelo site
- `scripts`: preparação de dados e prévias, executada antes de `dev` e `build`
- `legacy/data` e `legacy/scripts`: dados de origem e atualização diária do acervo

## Fontes

- Jogos: Meu Timão
- Estádios: Wikidata (CC0), Wikipédia e © colaboradores do OpenStreetMap (ODbL)
- Limites de países: Who's On First
- Escudos: `public/assets/icones/escudos-clubes/SOURCES.md`

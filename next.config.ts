import type { NextConfig } from "next";
import enderecosAntigos from "./app/enciclopedia/enderecos-antigos.json";

const enderecosCorrigidos = Object.entries(enderecosAntigos).flatMap(([pasta, trocas]) =>
  Object.entries(trocas).map(([antigo, novo]) => ({
    source: `/enciclopedia/${pasta}/${antigo}/`,
    destination: `/enciclopedia/${pasta}/${novo}/`,
    permanent: true
  }))
);

// Seções fora do ar por enquanto. Para voltar a mostrar, tire da lista e devolva os links do menu.
const secoesOcultas = ["enciclopedia", "estadios", "acervo"].map((secao) => ({
  source: `/${secao}/:resto*`,
  destination: "/",
  permanent: false
}));

const nextConfig: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  trailingSlash: true,
  async redirects() {
    return [
      ...secoesOcultas,
      ...enderecosCorrigidos,
      {
        source: "/index.html",
        destination: "/sccp-principal/",
        permanent: true
      },
      {
        source: "/camadas/:shareId",
        destination: "/?camada=:shareId",
        permanent: false
      },
      {
        source: "/as-brabas.html",
        destination: "/as-brabas/",
        permanent: true
      },
      {
        source: "/as-brabas/camadas/:shareId",
        destination: "/as-brabas/?camada=:shareId",
        permanent: false
      }
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/as-brabas/",
          destination: "/as-brabas.html"
        },
        {
          source: "/quiz/temporada2026/",
          destination: "https://atlas1910-temporada.pages.dev/"
        }
      ]
    };
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }
        ]
      },
      {
        source: "/data/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, stale-while-revalidate=86400"
          }
        ]
      },
      {
        source: "/css/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" }
        ]
      },
      {
        source: "/js/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" }
        ]
      },
      {
        source: "/previews/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }
        ]
      },
      {
        source: "/assets/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400" }
        ]
      }
    ];
  }
};

export default nextConfig;

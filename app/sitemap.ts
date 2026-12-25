import type { MetadataRoute } from "next";
import encyclopedia from "./enciclopedia/personagens-data.json";
import { getOccurrences, occurrencePath } from "./enciclopedia/events";
import {
  isOccurrenceIndexable,
  isProfileIndexable
} from "./enciclopedia/seo";
import { estadioPath, getEstadios } from "./estadios/dados";
import { siteUrl } from "./site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: new URL("/", siteUrl).toString(),
      changeFrequency: "monthly",
      priority: 1
    },
    {
      url: new URL("/acervo/", siteUrl).toString(),
      changeFrequency: "monthly",
      priority: 0.8
    },
    {
      url: new URL("/sccp-principal/", siteUrl).toString(),
      changeFrequency: "monthly",
      priority: 0.9
    },
    {
      url: new URL("/as-brabas/", siteUrl).toString(),
      changeFrequency: "monthly",
      priority: 0.9
    },
    {
      url: new URL("/enciclopedia/", siteUrl).toString(),
      changeFrequency: "weekly",
      priority: 0.9
    },
    {
      url: new URL("/enciclopedia/ocorrencias/", siteUrl).toString(),
      changeFrequency: "monthly",
      priority: 0.8
    },
    {
      url: new URL("/estadios/", siteUrl).toString(),
      changeFrequency: "weekly",
      priority: 0.9
    },
    ...getEstadios().map((estadio) => ({
      url: new URL(estadioPath(estadio), siteUrl).toString(),
      changeFrequency: "monthly" as const,
      priority: 0.8
    })),
    ...encyclopedia.people.filter(isProfileIndexable).map((person) => ({
      url: new URL(
        `/enciclopedia/personagens/${person.slug}/`,
        siteUrl
      ).toString(),
      changeFrequency: "monthly" as const,
      priority: 0.8
    })),
    ...getOccurrences()
      .filter(isOccurrenceIndexable)
      .map((occurrence) => ({
        url: new URL(occurrencePath(occurrence), siteUrl).toString(),
        changeFrequency: "yearly" as const,
        priority: 0.6
      }))
  ];
}

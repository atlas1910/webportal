"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type LeafletLayer = {
  addTo(map: LeafletMap): LeafletLayer;
};

type LeafletLayerGroup = LeafletLayer & {
  addLayer(layer: LeafletMarker): LeafletLayerGroup;
};

type LeafletMarker = LeafletLayer & {
  bindPopup(content: string): LeafletMarker;
};

type LeafletIcon = object;

type LeafletMap = {
  addLayer(layer: LeafletLayer): LeafletMap;
  fitBounds(
    bounds: [[number, number], [number, number]],
    options: { padding: [number, number]; maxZoom: number }
  ): LeafletMap;
  invalidateSize(): LeafletMap;
  remove(): void;
  removeLayer(layer: LeafletLayer): LeafletMap;
  setView(center: [number, number], zoom: number): LeafletMap;
};

type LeafletNamespace = {
  divIcon(options: {
    className: string;
    html: string;
    iconAnchor: [number, number];
    iconSize: [number, number];
  }): LeafletIcon;
  layerGroup(): LeafletLayerGroup;
  map(
    element: HTMLElement,
    options: {
      attributionControl: boolean;
      scrollWheelZoom: boolean;
      zoomControl: boolean;
    }
  ): LeafletMap;
  marker(
    position: [number, number],
    options: { icon: LeafletIcon; title: string }
  ): LeafletMarker;
  tileLayer(
    url: string,
    options: { attribution: string; maxZoom: number }
  ): LeafletLayer;
};

declare global {
  interface Window {
    L?: LeafletNamespace;
  }
}

const LEAFLET_CSS_URL =
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
const LEAFLET_JS_URL =
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
const MAP_CENTER: [number, number] = [-23.5505, -46.6333];
const BASEMAPS = {
  dark: {
    label: "Escuro (Esri)",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    attribution: "&copy; Esri, DeLorme, NAVTEQ"
  },
  light: {
    label: "Claro (Esri)",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    attribution: "&copy; Esri, DeLorme, NAVTEQ"
  },
  satellite: {
    label: "Satélite (Esri)",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "&copy; Esri, Maxar, Earthstar Geographics"
  },
  streets: {
    label: "Ruas (OpenStreetMap)",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }
} as const;

type BasemapId = keyof typeof BASEMAPS;

let leafletLoadPromise: Promise<LeafletNamespace> | null = null;

function loadLeaflet(): Promise<LeafletNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Leaflet maps can only load in a browser"));
  }
  if (window.L) return Promise.resolve(window.L);
  if (leafletLoadPromise) return leafletLoadPromise;

  if (!document.querySelector(`link[href="${LEAFLET_CSS_URL}"]`)) {
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = LEAFLET_CSS_URL;
    document.head.appendChild(stylesheet);
  }

  leafletLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = LEAFLET_JS_URL;
    script.async = true;
    script.onload = () => {
      if (window.L) {
        resolve(window.L);
      } else {
        leafletLoadPromise = null;
        reject(new Error("Leaflet script loaded without its map API"));
      }
    };
    script.onerror = () => {
      leafletLoadPromise = null;
      reject(new Error("Could not load Leaflet for the profile map"));
    };
    document.head.appendChild(script);
  });
  return leafletLoadPromise;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return entities[character];
  });
}

type FootballData = {
  record: {
    matches: number | null;
    wins: number | null;
    draws: number | null;
    losses: number | null;
  };
  results: {
    sourceMatchId: string;
    personName: string;
    personType: "player" | "coach";
    participation: "starter" | "coach";
    outcome: "win" | "draw" | "loss" | null;
    date: string;
    score: string | null;
    competition: string | null;
    stadium: string | null;
    city: string | null;
    latitude: number | null;
    longitude: number | null;
    coordinatePrecision: string | null;
    sourceUrl: string;
  }[];
  statistics: {
    period: string;
    recordType: "season" | "career";
    goals: number | null;
    yellowCards: number | null;
    redCards: number | null;
    sourceLocator: string;
    source: Source;
  }[];
  incidents: {
    type: "goal" | "yellow_card" | "red_card";
    quantity: number;
    minute: string | null;
    description: string | null;
    date: string;
    score: string | null;
    competition: string | null;
    stadium: string | null;
    city: string | null;
    latitude: number | null;
    longitude: number | null;
    sourceLocator: string | null;
    source: Source;
  }[];
  titles: {
    competition: string;
    season: string;
    sourceLocator: string | null;
    decisiveMatch: {
      date: string;
      stadium: string | null;
      city: string | null;
      latitude: number | null;
      longitude: number | null;
      coordinatePrecision: string | null;
    } | null;
    source: Source;
  }[];
};

type Source = {
  id?: string;
  title: string | null;
  author: string | null;
  edition: string | null;
  url: string | null;
  type: string | null;
};

type MapOccurrence = {
  id: string;
  kind: "goal" | "yellow_card" | "red_card" | "win" | "draw" | "loss" | "title";
  quantity?: number;
  date: string;
  minute?: string | null;
  description?: string | null;
  competition?: string | null;
  stadium?: string | null;
  city?: string | null;
  score?: string | null;
  sourceLocator: string | null;
  source: Source;
  latitude: number;
  longitude: number;
};

const occurrenceLabels: Record<MapOccurrence["kind"], string> = {
  goal: "Gol",
  yellow_card: "Cartão amarelo",
  red_card: "Cartão vermelho",
  win: "Vitória",
  draw: "Empate",
  loss: "Derrota",
  title: "Título — jogo decisivo"
};

const occurrenceColors: Record<MapOccurrence["kind"], string> = {
  goal: "#f4f4f5",
  yellow_card: "#facc15",
  red_card: "#ef4444",
  win: "#22c55e",
  draw: "#a78bfa",
  loss: "#fb7185",
  title: "#60a5fa"
};

const categoryOrder: MapOccurrence["kind"][] = [
  "goal",
  "yellow_card",
  "red_card",
  "win",
  "draw",
  "loss",
  "title"
];

function hasCoordinates<T extends { latitude: number | null; longitude: number | null }>(
  value: T
): value is T & { latitude: number; longitude: number } {
  return (
    typeof value.latitude === "number" &&
    typeof value.longitude === "number" &&
    Number.isFinite(value.latitude) &&
    Number.isFinite(value.longitude) &&
    value.latitude >= -90 &&
    value.latitude <= 90 &&
    value.longitude >= -180 &&
    value.longitude <= 180
  );
}

function formatSource(source: Source, locator: string | null) {
  return [
    source.title,
    source.author,
    source.edition,
    locator ? `referência: ${locator}` : null
  ]
    .filter(Boolean)
    .join(" — ");
}

function SourceCitation({
  source,
  locator
}: {
  source: Source;
  locator: string | null;
}) {
  const directReference = locator?.startsWith("https://") ? locator : null;
  const label =
    formatSource(source, directReference ? null : locator) || "Fonte não informada";
  const href = directReference ?? source.url;
  return (
    <small>
      Fonte:{" "}
      {href ? (
        <a href={href} target="_blank" rel="noreferrer">
          {label}
        </a>
      ) : (
        label
      )}
    </small>
  );
}

function occurrenceTitle(occurrence: MapOccurrence) {
  return [
    occurrence.quantity && occurrence.quantity > 1
      ? `${occurrenceLabels[occurrence.kind]} (${occurrence.quantity})`
      : occurrenceLabels[occurrence.kind],
    occurrence.date,
    occurrence.minute ? `${occurrence.minute}'` : null,
    occurrence.stadium,
    occurrence.city
  ]
    .filter(Boolean)
    .join(" · ");
}

function occurrencePopup(occurrences: MapOccurrence[]) {
  return occurrences
    .map((occurrence) => {
      const sourceLabel = formatSource(occurrence.source, occurrence.sourceLocator);
      const sourceUrl = occurrence.source.url?.startsWith("https://")
        ? occurrence.source.url
        : null;
      const details = [
        occurrence.quantity && occurrence.quantity > 1
          ? `${occurrence.quantity} ocorrências deste tipo nesta partida`
          : null,
        occurrence.description,
        occurrence.score ? `Placar: ${occurrence.score}` : null,
        occurrence.competition
      ]
        .filter(Boolean)
        .map((detail) => `<p>${escapeHtml(detail!)}</p>`)
        .join("");
      const source = sourceUrl
        ? `<a href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(sourceLabel || "Fonte")}</a>`
        : escapeHtml(sourceLabel || "Fonte não informada");
      return `<article class="football-leaflet-popup"><strong>${escapeHtml(occurrenceTitle(occurrence))}</strong>${details}<small>Fonte: ${source}</small></article>`;
    })
    .join('<hr class="football-leaflet-popup-divider">');
}

function FootballOccurrenceMap({
  occurrences,
  enabled
}: {
  occurrences: MapOccurrence[];
  enabled: Record<MapOccurrence["kind"], boolean>;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const baselayerRef = useRef<LeafletLayer | null>(null);
  const layerGroupsRef = useRef<
    Partial<Record<MapOccurrence["kind"], LeafletLayerGroup>>
  >({});
  const enabledRef = useRef(enabled);
  const [basemap, setBasemap] = useState<BasemapId>("dark");
  const basemapRef = useRef(basemap);
  const [mapError, setMapError] = useState(false);
  enabledRef.current = enabled;
  basemapRef.current = basemap;

  useEffect(() => {
    let cancelled = false;
    let resizeFrame: number | null = null;
    const container = containerRef.current;
    if (!container) return;

    void loadLeaflet()
      .then((leaflet) => {
        if (cancelled) return;
        const map = leaflet.map(container, {
          attributionControl: true,
          scrollWheelZoom: false,
          zoomControl: true
        });
        mapRef.current = map;

        const selectedBasemap = BASEMAPS[basemapRef.current];
        baselayerRef.current = leaflet
          .tileLayer(selectedBasemap.url, {
            attribution: selectedBasemap.attribution,
            maxZoom: 19
          })
          .addTo(map);
        map.setView(MAP_CENTER, 9);

        const layers: Partial<
          Record<MapOccurrence["kind"], LeafletLayerGroup>
        > = {};
        for (const kind of categoryOrder) {
          layers[kind] = leaflet.layerGroup();
          if (enabledRef.current[kind]) layers[kind]?.addTo(map);
        }
        layerGroupsRef.current = layers;

        const coordinateGroups = new Map<string, MapOccurrence[]>();
        for (const occurrence of occurrences) {
          const key = `${occurrence.latitude.toFixed(5)}:${occurrence.longitude.toFixed(5)}`;
          const group = coordinateGroups.get(key) ?? [];
          group.push(occurrence);
          coordinateGroups.set(key, group);
        }

        for (const [coordinateKey, locationOccurrences] of coordinateGroups) {
          const [latitude, longitude] = coordinateKey.split(":").map(Number);
          const groupedByKind = new Map<
            MapOccurrence["kind"],
            MapOccurrence[]
          >();
          for (const occurrence of locationOccurrences) {
            const group = groupedByKind.get(occurrence.kind) ?? [];
            group.push(occurrence);
            groupedByKind.set(occurrence.kind, group);
          }
          const kindsAtLocation = categoryOrder.filter((kind) =>
            groupedByKind.has(kind)
          );
          for (const [kindIndex, kind] of kindsAtLocation.entries()) {
            const events = groupedByKind.get(kind);
            const layer = layers[kind];
            if (!events || !layer) continue;

            const count = events.reduce(
              (total, occurrence) => total + (occurrence.quantity ?? 1),
              0
            );
            const angle =
              (2 * Math.PI * kindIndex) / kindsAtLocation.length - Math.PI / 2;
            const offset = kindsAtLocation.length > 1 ? 6 : 0;
            const icon = leaflet.divIcon({
              className: "football-leaflet-div-icon",
              html: `<span class="football-leaflet-dot" style="--marker-color:${occurrenceColors[kind]}">${count > 1 ? count : ""}</span>`,
              iconSize: [22, 22],
              iconAnchor: [
                11 - Math.cos(angle) * offset,
                11 - Math.sin(angle) * offset
              ]
            });
            const locationLabel =
              [events[0].stadium, events[0].city].filter(Boolean).join(" · ") ||
              occurrenceLabels[kind];
            layer.addLayer(
              leaflet
                .marker([latitude, longitude], {
                  icon,
                  title: `${locationLabel}: ${count} ocorrência(s)`
                })
                .bindPopup(occurrencePopup(events))
            );
          }
        }

        const coordinates = occurrences.map(
          (occurrence) =>
            [occurrence.latitude, occurrence.longitude] as [number, number]
        );
        if (coordinates.length > 1) {
          const latitudes = coordinates.map(([latitude]) => latitude);
          const longitudes = coordinates.map(([, longitude]) => longitude);
          map.fitBounds(
            [
              [Math.min(...latitudes), Math.min(...longitudes)],
              [Math.max(...latitudes), Math.max(...longitudes)]
            ],
            { padding: [28, 28], maxZoom: 12 }
          );
        } else if (coordinates.length === 1) {
          map.setView(coordinates[0], 12);
        }
        resizeFrame = window.requestAnimationFrame(() => {
          if (!cancelled) map.invalidateSize();
        });
      })
      .catch(() => {
        if (!cancelled) setMapError(true);
      });

    return () => {
      cancelled = true;
      if (resizeFrame !== null) window.cancelAnimationFrame(resizeFrame);
      mapRef.current?.remove();
      mapRef.current = null;
      baselayerRef.current = null;
      layerGroupsRef.current = {};
    };
  }, [occurrences]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    for (const kind of categoryOrder) {
      const layer = layerGroupsRef.current[kind];
      if (!layer) continue;
      if (enabled[kind]) map.addLayer(layer);
      else map.removeLayer(layer);
    }
  }, [enabled]);

  useEffect(() => {
    const map = mapRef.current;
    const oldLayer = baselayerRef.current;
    if (!map || !oldLayer) return;
    map.removeLayer(oldLayer);
    const leaflet = window.L;
    if (!leaflet) {
      setMapError(true);
      return;
    }
    const selectedBasemap = BASEMAPS[basemap];
    baselayerRef.current = leaflet
      .tileLayer(selectedBasemap.url, {
        attribution: selectedBasemap.attribution,
        maxZoom: 19
      })
      .addTo(map);
    setMapError(false);
  }, [basemap]);

  return (
    <>
      <div className="football-map-toolbar">
        <label htmlFor="football-map-basemap">Mapa base</label>
        <select
          id="football-map-basemap"
          onChange={(event) => setBasemap(event.target.value as BasemapId)}
          value={basemap}
        >
          {Object.entries(BASEMAPS).map(([id, option]) => (
            <option key={id} value={id}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <div
        aria-label="Mapa interativo das ocorrências do personagem"
        className="football-map-frame football-map-real"
        ref={containerRef}
        role="application"
      />
      {mapError && (
        <p className="football-map-load-error" role="alert">
          Não foi possível carregar o mapa base. Verifique a conexão e tente
          novamente.
        </p>
      )}
    </>
  );
}

export function FootballStats({ data }: { data: FootballData }) {
  const [enabled, setEnabled] = useState<Record<MapOccurrence["kind"], boolean>>({
    goal: true,
    yellow_card: true,
    red_card: true,
    win: true,
    draw: true,
    loss: true,
    title: true
  });

  const occurrences = useMemo<MapOccurrence[]>(() => {
    const incidents = data.incidents
      .filter(hasCoordinates)
      .map((incident, index) => ({
        ...incident,
        kind: incident.type,
        id: `incident-${index}`
      }));
    const results = data.results.flatMap((result) => {
      if (!result.outcome || !hasCoordinates(result)) return [];
      return [{
        id: `result-${result.sourceMatchId}`,
        kind: result.outcome,
        date: result.date,
        competition: result.competition,
        stadium: result.stadium,
        city: result.city,
        score: result.score,
        sourceLocator: null,
        source: {
          title: "Ficha da partida",
          author: null,
          edition: null,
          url: result.sourceUrl,
          type: "website"
        },
        latitude: result.latitude,
        longitude: result.longitude
      }];
    });
    const titles = data.titles.flatMap((title, index) => {
      const match = title.decisiveMatch;
      if (!match || !hasCoordinates(match)) return [];
      return [
        {
          id: `title-${index}`,
          kind: "title" as const,
          date: match.date,
          competition: title.competition,
          stadium: match.stadium,
          city: match.city,
          sourceLocator: title.sourceLocator,
          source: title.source,
          latitude: match.latitude,
          longitude: match.longitude
        }
      ];
    });
    return [...incidents, ...results, ...titles];
  }, [data]);

  const eventCounts = useMemo(
    () =>
      data.incidents.reduce(
        (counts, incident) => {
          counts[incident.type] += incident.quantity;
          return counts;
        },
        { goal: 0, yellow_card: 0, red_card: 0 }
      ),
    [data.incidents]
  );

  const statsBySource = useMemo(() => {
    const groups = new Map<
      string,
      { title: string; records: FootballData["statistics"] }
    >();
    for (const record of data.statistics) {
      const sourceKey =
        record.source.id ?? record.source.title ?? "Fonte não identificada";
      const group = groups.get(sourceKey) ?? {
        title: [record.source.title, record.source.edition].filter(Boolean).join(" · "),
        records: []
      };
      group.records.push(record);
      groups.set(sourceKey, group);
    }
    return [...groups.entries()];
  }, [data.statistics]);

  const mapableIncidentCount = data.incidents.filter((item) =>
    hasCoordinates(item)
  ).length;
  const mapableEventCounts = data.incidents
    .filter(hasCoordinates)
    .reduce(
      (counts, incident) => {
        counts[incident.type] += incident.quantity;
        return counts;
      },
      { goal: 0, yellow_card: 0, red_card: 0 }
    );
  const mapableResultCounts = data.results.reduce(
    (counts, result) => {
      if (result.outcome && hasCoordinates(result)) {
        counts[result.outcome] += 1;
      }
      return counts;
    },
    { win: 0, draw: 0, loss: 0 }
  );
  const mapableTitleCount = data.titles.filter(
    (item) => item.decisiveMatch && hasCoordinates(item.decisiveMatch)
  ).length;
  const mapableResultCount = data.results.filter(
    (item) => item.outcome && hasCoordinates(item)
  ).length;
  const documentedIncidentCount = (kind: "goal" | "yellow_card" | "red_card") =>
    data.incidents.some((incident) => incident.type === kind)
      ? eventCounts[kind]
      : "—";
  const unlocatedCount =
    data.incidents.length - mapableIncidentCount +
    data.results.filter((item) => item.outcome).length - mapableResultCount +
    data.titles.length - mapableTitleCount;

  return (
    <div className="football-stats">
      <div className="football-stat-counts" aria-label="Ocorrências documentadas">
        <div><strong>{data.record.matches ?? "—"}</strong><span>jogos como titular ou técnico</span></div>
        <div><strong>{data.record.wins ?? "—"}</strong><span>vitórias nesses jogos</span></div>
        <div><strong>{data.record.draws ?? "—"}</strong><span>empates nesses jogos</span></div>
        <div><strong>{data.record.losses ?? "—"}</strong><span>derrotas nesses jogos</span></div>
        <div><strong>{documentedIncidentCount("goal")}</strong><span>gols documentados</span></div>
        <div><strong>{documentedIncidentCount("yellow_card")}</strong><span>amarelos documentados</span></div>
        <div><strong>{documentedIncidentCount("red_card")}</strong><span>vermelhos documentados</span></div>
        <div><strong>{data.titles.length || "—"}</strong><span>títulos registrados</span></div>
      </div>
      <p className="encyclopedia-source-method">
        Os números abaixo contam registros importados e revisados, não presumem
        cobertura completa da carreira. Resultados contam partidas em que a fonte
        registra a pessoa como titular ou técnico; reservas sem confirmação de
        entrada ficam de fora. Totais e ocorrências por partida são
        apresentados separadamente para não somar fontes ou períodos diferentes.
      </p>
      <p className="football-data-pending" role="status">
        Cobertura parcial: gols, cartões e títulos só aparecem quando há
        referência individual conferida. A ausência de um registro ou o traço
        não significa zero; totais de carreira e temporadas ainda não apurados
        permanecem em branco.
      </p>
      {data.statistics.length + data.incidents.length + data.titles.length + data.results.length === 0 && (
        <p className="football-data-pending" role="status">
          Ainda não há dados individuais conferidos para este perfil. Os traços
          e a ausência de registros significam que os dados ainda não foram
          importados, não que não existam gols, cartões ou títulos na carreira.
        </p>
      )}

      {statsBySource.length > 0 && (
        <div className="football-source-stat-groups">
          {statsBySource.map(([sourceId, group]) => {
            const { records } = group;
            const careerRecords = records.filter((record) => record.recordType === "career");
            const displayedRecords = careerRecords.length
              ? careerRecords
              : records.filter((record) => record.recordType === "season");
            const totals = careerRecords.length
              ? null
              : displayedRecords.reduce(
                  (sum, record) => ({
                    goals:
                      record.goals === null
                        ? sum.goals
                        : (sum.goals ?? 0) + record.goals,
                    yellowCards:
                      record.yellowCards === null
                        ? sum.yellowCards
                        : (sum.yellowCards ?? 0) + record.yellowCards,
                    redCards:
                      record.redCards === null
                        ? sum.redCards
                        : (sum.redCards ?? 0) + record.redCards
                  }),
                  { goals: null as number | null, yellowCards: null as number | null, redCards: null as number | null }
                );
            return (
              <article className="football-source-stats" key={sourceId}>
                <h3>{group.title || "Fonte não identificada"}</h3>
                {totals && (
                  <p className="football-source-total">
                    Subtotal dos períodos informados: {totals.goals ?? "—"} gols,{" "}
                    {totals.yellowCards ?? "—"} amarelos e {totals.redCards ?? "—"} vermelhos.
                  </p>
                )}
                <ul>
                  {displayedRecords.map((record, index) => (
                    <li key={`${record.period}-${record.sourceLocator}-${index}`}>
                      <span>
                        {record.period}: {record.goals ?? "—"} gols ·{" "}
                        {record.yellowCards ?? "—"} amarelos ·{" "}
                        {record.redCards ?? "—"} vermelhos
                      </span>
                      <SourceCitation source={record.source} locator={record.sourceLocator} />
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      )}

      {data.titles.length > 0 && (
        <div className="football-titles">
          <h3>Títulos registrados</h3>
          <ul>
            {data.titles.map((title, index) => (
              <li key={`${title.season}-${title.competition}-${index}`}>
                <span>
                  {title.competition} · {title.season}
                  {title.decisiveMatch?.stadium
                    ? ` — jogo decisivo: ${title.decisiveMatch.stadium}`
                    : ""}
                </span>
                <SourceCitation source={title.source} locator={title.sourceLocator} />
              </li>
            ))}
          </ul>
        </div>
      )}

      <section className="football-occurrence-map" aria-labelledby="football-map-title">
        <h3 id="football-map-title">Mapa das ocorrências</h3>
        <p>
          Gols, cartões e resultados são posicionados no estádio da partida;
          títulos só aparecem quando a fonte permite identificar o jogo decisivo
          e há coordenadas para o local.
        </p>
        <div className="football-map-controls" aria-label="Camadas do mapa">
          {categoryOrder.map((kind) => {
            const count =
              kind === "title"
                ? mapableTitleCount
                : kind === "win"
                  ? mapableResultCounts.win
                  : kind === "draw"
                    ? mapableResultCounts.draw
                    : kind === "loss"
                      ? mapableResultCounts.loss
                      : mapableEventCounts[kind];
            return (
              <button
                aria-pressed={enabled[kind]}
                className="football-map-filter"
                key={kind}
                onClick={() => {
                  setEnabled((current) => ({ ...current, [kind]: !current[kind] }));
                }}
                type="button"
              >
                <span style={{ backgroundColor: occurrenceColors[kind] }} />
                {occurrenceLabels[kind]} ({count})
              </button>
            );
          })}
        </div>
        <FootballOccurrenceMap enabled={enabled} occurrences={occurrences} />
        <p className="football-map-attribution">
          Basemaps: Esri ou OpenStreetMap, conforme a opção selecionada. Os
          marcadores usam coordenadas da partida e não representam endereço ou
          setor exato do estádio.
        </p>
        {unlocatedCount > 0 && (
          <p className="football-map-unlocated">
            {unlocatedCount} registro(s) sem coordenadas verificáveis ou sem jogo
            decisivo identificado não foram plotados.
          </p>
        )}
        {occurrences.length === 0 && (
          <div className="football-map-empty">
            <strong>Nenhuma ocorrência individual localizada</strong>
            <span>
              O basemap real está disponível para consulta, mas ainda não há gols,
              cartões, resultados ou títulos com localização verificada para este
              perfil. Totais de carreira não são convertidos em pontos.
            </span>
          </div>
        )}
      </section>
    </div>
  );
}

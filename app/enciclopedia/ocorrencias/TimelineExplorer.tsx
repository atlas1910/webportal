"use client";

import { useState } from "react";
import Link from "next/link";

export type TimelineYear = {
  year: string;
  entries: {
    id: string;
    title: string;
    href: string;
    date: string;
    type: string | null;
    pages: string | null;
  }[];
};

export function TimelineExplorer({ years }: { years: TimelineYear[] }) {
  const [activeYear, setActiveYear] = useState(
    years.some(({ year }) => year === "1910")
      ? "1910"
      : years[0]?.year ?? ""
  );
  const activeTimeline = years.find(({ year }) => year === activeYear);

  if (!years.length) return null;

  return (
    <section className="encyclopedia-timeline" aria-labelledby="timeline-title">
      <div className="encyclopedia-timeline-heading">
        <div>
          <span className="eyebrow">Escala histórica · anos clicáveis</span>
          <h2 id="timeline-title">Linha do tempo do clube</h2>
        </div>
        <span>Selecione um ano para abrir os registros</span>
      </div>
      <div className="encyclopedia-timeline-ruler" aria-label="Anos disponíveis">
        {years.map(({ year, entries }) => (
          <button
            aria-pressed={year === activeYear}
            className="encyclopedia-timeline-year"
            key={year}
            onClick={() => setActiveYear(year)}
            type="button"
          >
            <span>{year}</span>
            <small>{entries.length}</small>
          </button>
        ))}
      </div>
      {activeTimeline && (
        <div
          aria-live="polite"
          className="encyclopedia-timeline-results"
          key={activeTimeline.year}
        >
          <div className="encyclopedia-timeline-selected-year">
            <strong>{activeTimeline.year}</strong>
            <span>
              {activeTimeline.entries.length}{" "}
              {activeTimeline.entries.length === 1
                ? "registro documentado"
                : "registros documentados"}
            </span>
          </div>
          <ol>
            {activeTimeline.entries.map((entry) => (
              <li key={entry.id}>
                <Link href={entry.href}>
                  <span>{entry.date}</span>
                  <strong>{entry.title}</strong>
                  <small>
                    {[
                      entry.type,
                      entry.pages
                        ? entry.pages.startsWith("PDF p. ")
                          ? entry.pages
                          : `p. ${entry.pages}`
                        : null
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </small>
                  <span aria-hidden="true">↗</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}

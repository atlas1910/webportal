import encyclopedia from "./personagens-data.json";
import occurrenceData from "./occurrences-data.json";
import titulosCurtosData from "./titulos-curtos.json";

type Person = (typeof encyclopedia.people)[number];
export type RelatedEvent = Person["relatedEvents"][number];
type SupplementalOccurrence = (typeof occurrenceData.occurrences)[number];

const titulosCurtos: Record<string, string | undefined> = titulosCurtosData;

export function tituloCurto(event: { id: string; title: string }) {
  return titulosCurtos[event.id] ?? event.title;
}

export type OccurrenceRecord = RelatedEvent &
  Partial<
    Pick<SupplementalOccurrence, "sourceEvidence" | "mentionedEntities">
  > & {
  people: Pick<Person, "slug" | "name" | "categories">[];
  tituloCompleto?: string;
};

function eventSignature(event: RelatedEvent) {
  return JSON.stringify([
    event.date,
    event.title,
    event.type,
    event.summary
  ]);
}

export function occurrenceSlug(event: { id: string }) {
  return event.id;
}

const occurrenceRecords = new Map<string, OccurrenceRecord>();
const personOccurrences = new Map<string, OccurrenceRecord[]>();

for (const person of encyclopedia.people) {
  for (const event of person.relatedEvents) {
    const signature = eventSignature(event);
    const existing = occurrenceRecords.get(event.id);
    if (existing && eventSignature(existing) !== signature) {
      throw new Error(`Conflicting catalog data for occurrence ${event.id}`);
    }

    if (existing) {
      if (!existing.people.some((related) => related.slug === person.slug)) {
        const relatedPerson = {
          slug: person.slug,
          name: person.name,
          categories: person.categories
        };
        existing.people.push(relatedPerson);
        const linkedOccurrences = personOccurrences.get(person.slug) ?? [];
        linkedOccurrences.push(existing);
        personOccurrences.set(person.slug, linkedOccurrences);
      }
      continue;
    }

    const record: OccurrenceRecord = {
      ...event,
      people: [
        {
          slug: person.slug,
          name: person.name,
          categories: person.categories
        }
      ]
    };
    occurrenceRecords.set(event.id, record);
    personOccurrences.set(person.slug, [
      ...(personOccurrences.get(person.slug) ?? []),
      record
    ]);
  }
}

for (const event of occurrenceData.occurrences) {
  const existing = occurrenceRecords.get(event.id);
  if (existing && eventSignature(existing) !== eventSignature(event)) {
    throw new Error(`Conflicting catalog data for occurrence ${event.id}`);
  }

  if (existing) {
    Object.assign(existing, event, { people: existing.people });
    for (const person of event.people) {
      if (existing.people.some((related) => related.slug === person.slug)) continue;
      existing.people.push(person);
      const linkedOccurrences = personOccurrences.get(person.slug) ?? [];
      linkedOccurrences.push(existing);
      personOccurrences.set(person.slug, linkedOccurrences);
    }
    continue;
  }

  const record: OccurrenceRecord = { ...event };
  occurrenceRecords.set(event.id, record);
  for (const person of record.people) {
    const linkedOccurrences = personOccurrences.get(person.slug) ?? [];
    if (!linkedOccurrences.some((related) => related.id === record.id)) {
      linkedOccurrences.push(record);
      personOccurrences.set(person.slug, linkedOccurrences);
    }
  }
}

const allOccurrences = [...occurrenceRecords.values()];
for (const occurrence of allOccurrences) {
  occurrence.tituloCompleto = occurrence.title;
  occurrence.title = tituloCurto(occurrence);
}
const relatedOccurrences = new Map<
  string,
  {
    occurrence: OccurrenceRecord;
    sharedPeople: OccurrenceRecord["people"];
  }[]
>();

for (const occurrence of allOccurrences) {
  const sharedByOccurrence = new Map<
    string,
    {
      occurrence: OccurrenceRecord;
      sharedPeople: OccurrenceRecord["people"];
    }
  >();

  for (const person of occurrence.people) {
    for (const candidate of personOccurrences.get(person.slug) ?? []) {
      if (candidate.id === occurrence.id) continue;

      const related = sharedByOccurrence.get(candidate.id) ?? {
        occurrence: candidate,
        sharedPeople: []
      };
      if (!related.sharedPeople.some((shared) => shared.slug === person.slug)) {
        related.sharedPeople.push(person);
      }
      sharedByOccurrence.set(candidate.id, related);
    }
  }

  relatedOccurrences.set(
    occurrence.id,
    [...sharedByOccurrence.values()]
      .sort(
        (a, b) =>
          b.sharedPeople.length - a.sharedPeople.length ||
          (a.occurrence.date || "9999").localeCompare(
            b.occurrence.date || "9999",
            "pt-BR"
          ) ||
          a.occurrence.id.localeCompare(b.occurrence.id)
      )
      .slice(0, 6)
  );
}

export function getOccurrences() {
  return allOccurrences;
}

export function getOccurrenceBySlug(slug: string) {
  return occurrenceRecords.get(slug);
}

export function occurrencePath(event: { id: string }) {
  return `/enciclopedia/ocorrencias/${occurrenceSlug(event)}/`;
}

export function getRelatedOccurrences(occurrenceId: string) {
  return relatedOccurrences.get(occurrenceId) ?? [];
}

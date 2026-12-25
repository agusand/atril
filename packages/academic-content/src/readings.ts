import type { LoadedFile } from "./ledger.ts";
import type { Activity } from "./schema/activity.ts";
import type { Resource } from "./schema/resource.ts";
import type { Part } from "./schema/work.ts";

/** What is read of the editions of the catalogue. References are typed: `edition:<work>/<edition>`, `part:<work>/<edition>/<part>`. */
export class Readings {
  readonly #inside = new Map<string, readonly string[]>();
  readonly #owner = new Map<string, string>();

  constructor(files: readonly LoadedFile[]) {
    for (const { document } of files) {
      if (document.kind !== "work") continue;
      for (const { id, contents } of document.editions) this.#add(`edition:${document.id}/${id}`, `${document.id}/${id}`, contents);
    }
  }

  #add(owner: string, edition: string, parts: readonly Part[] = []): void {
    this.#inside.set(owner, parts.map(({ id }) => `part:${edition}/${id}`));
    for (const part of parts) {
      this.#owner.set(`part:${edition}/${part.id}`, owner);
      this.#add(`part:${edition}/${part.id}`, edition, part.parts);
    }
  }

  /** The chapters or sections directly inside, as far as the catalogue names them. */
  inside(reference: string): readonly string[] {
    return this.#inside.get(reference) ?? [];
  }

  /** The edition or the part that has this one. */
  ownerOf(reference: string): string | undefined {
    return this.#owner.get(reference);
  }

  /** Something and all that is inside it. */
  whole(reference: string): string[] {
    return [reference, ...this.inside(reference).flatMap((each) => this.whole(each))];
  }

  /** What the content says that one knows already: each target with the relation "review", and all that is inside it. */
  saidToBeKnown(prerequisites: Activity["prerequisites"] = []): string[] {
    return prerequisites.filter(({ relation }) => relation === "review").flatMap(({ target }) => this.whole(target));
  }

  /** All that someone who follows a resource reads. Nothing if it is only to consult, or can take the place of another. */
  of(resource: Resource): string[] {
    return studiedParts(resource).flatMap((reference) => this.whole(reference));
  }
}

/** What a resource names to be read: its parts or, without them, the whole edition. */
export function studiedParts({ edition, parts, role = "core" }: Resource): string[] {
  if (role !== "core" && role !== "supplementary") return [];
  return parts === undefined ? [`edition:${edition}`] : parts.map((part) => `part:${edition}/${part}`);
}

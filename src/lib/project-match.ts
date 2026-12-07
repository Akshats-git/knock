import type { Fact, UserProfile } from "./types";

export interface ProjectProductMatch {
  projectIndex: number;
  projectName: string;
  detail: string;
  factId: string;
  terms: string[];
}

function words(text: string) {
  return ` ${text.toLowerCase().replace(/[^a-z0-9+#]+/g, " ").trim()} `;
}

/** Pair an actual project detail with a capability from a selected, sourced product fact. */
export function matchProjectToProduct(
  projects: UserProfile["projects"],
  products: Pick<Fact, "id" | "productTerms">[],
  selectedProjects?: ReadonlySet<number>,
): ProjectProductMatch | null {
  let best: ProjectProductMatch | null = null;
  let bestScore = 0;
  for (const [projectIndex, project] of projects.entries()) {
    if (!project.name.trim() || !project.summary.trim() || (selectedProjects && !selectedProjects.has(projectIndex))) continue;
    for (const line of project.summary.split(/\r?\n/)) {
      const detail = line.trim();
      if (!detail) continue;
      const text = words(detail);
      for (const fact of products) {
        const terms = (fact.productTerms ?? []).filter(term => term.trim() && text.includes(words(term)));
        const score = terms.reduce((longest, term) => Math.max(longest, term.length), 0);
        if (score <= bestScore) continue;
        bestScore = score;
        best = { projectIndex, projectName: project.name, detail, factId: fact.id, terms };
      }
    }
  }
  return best;
}

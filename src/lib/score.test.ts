import { describe, expect, it } from "vitest";
import { canonCollege, canonCompany, stateOf } from "./normalize";
import { rankFounders, rankForDiscovery, commonGround, companyFit, groupFounders, monthsSince } from "./score";
import { buildPack, draftEvidence, templateDraft } from "./draft";
import { companies, facts, people } from "@/data/seed";
import { contacts, sampleContacts } from "./data";
import review from "@/data/contact-review.json";
import audit from "@/data/contact-audit.json";
import hiringLeads from "@/data/hiring-leads.json";
import snapshot from "@/data/contacts.json";
import { SAMPLE_PROFILES } from "@/data/sample-profiles";
import type { ContactStatus } from "./types";

const C = contacts as ContactStatus[];

it("uses the same sourced project detail for a recommendation and its draft", () => {
  const profile = {
    ...SAMPLE_PROFILES.ayaan,
    projects: [
      { name: "Dashboard", summary: "A TypeScript dashboard for a college club." },
      { name: "TraceCheck", summary: "I wrote the tool in TypeScript.\nCompares browser test runs." },
    ],
  };
  const rows = rankForDiscovery(rankFounders(profile, people, companies, facts, C, new Set(), new Date("2026-12-07")));
  const row = groupFounders(rows).slice(0, 5).map(([first]) => first).find(first => first.company.id === "testmu")!;
  const { person, company, projectMatch } = row;
  expect(projectMatch).toMatchObject({ projectName: "TraceCheck", detail: "Compares browser test runs." });
  const pack = buildPack(profile, person, company, facts);
  const evidence = draftEvidence(profile, company, pack);
  expect(evidence.product?.id).toBe(projectMatch?.factId);
  expect(evidence.detail).toBe(projectMatch?.detail);
  const opts = { user: profile, person, company, hook: null, ask: "internship", kind: "first" } as const;
  expect(templateDraft({ ...opts, pack }).body.split("\n\n")[1]).toMatch(/^Recently I built TraceCheck: Compares browser test runs\./);
  const filtered = pack.filter(fact => fact.id !== "u:project:1" && fact.id !== projectMatch?.factId);
  expect(templateDraft({ ...opts, pack: filtered }).body).not.toMatch(/TraceCheck|Playwright/);
});

it("adds named publication evidence while preserving the raw contact sample", () => {
  for (const entry of audit.entries) {
    const original = snapshot.find(row => row.personId === entry.personId);
    const result = sampleContacts.find(row => row.personId === entry.personId);
    expect(original?.status).toBe(entry.priorStatus);
    if (entry.outcome === "published") {
      expect(result).toMatchObject({
        status: "source-confirmed", sourceUrl: entry.sourceUrl,
        sourceCheckedAt: audit.checkedAt, checkedAt: original?.checkedAt,
        pattern: entry.publishedPattern,
      });
    } else {
      expect(result?.status).toBe(entry.priorStatus);
    }
  }
});

describe("normalise", () => {
  it("merges college spellings", () => {
    for (const s of ["IITM", "IIT-M", "Indian Institute of Technology Madras", "iit madras"]) expect(canonCollege(s)).toBe("IIT Madras");
    expect(canonCollege("Birla Institute of Technology and Science, Pilani")).toBe("BITS Pilani");
  });
  it("merges company spellings", () => {
    expect(canonCompany("Flipkart Internet Pvt Ltd")).toBe("Flipkart");
    expect(canonCompany("Robert Bosch")).toBe("Bosch");
  });
  it("maps cities to states", () => {
    expect(stateOf("Kochi")).toBe("Kerala");
    expect(stateOf("Kerala")).toBe("Kerala");
  });
});

describe("ranking", () => {
  it("only sourced facts create connections", () => {
    const riya = SAMPLE_PROFILES.riya;
    const pranay = people.find((p) => p.id === "pranay-prateek")!;
    const cg = commonGround(riya, pranay, companies.find((c) => c.id === "signoz")!, facts);
    expect(cg.signals[0].kind).toBe("college");
    expect(cg.signals[0].factIds.length).toBeGreaterThan(0);
    for (const s of cg.signals.filter((s) => s.kind !== "city"))
      for (const id of s.factIds) expect(facts.find((f) => f.id === id)).toBeTruthy();
  });

  it("finds hometown at state level and ex-employer", () => {
    const riya = SAMPLE_PROFILES.riya;
    // Prajwal's YC bio says he is a Bangalorean; a student from Mysuru shares Karnataka with him.
    const prajwal = people.find((p) => p.id === "prajwal-prakash")!;
    const fromMysuru = { ...riya, hometown: "Mysuru" };
    const hometown = commonGround(fromMysuru, prajwal, companies.find((c) => c.id === "clueso")!, facts).signals.find((s) => s.kind === "hometown");
    expect(hometown?.label).toBe("From Karnataka");
    const prateek = people.find((p) => p.id === "prateek-sachan")!;
    expect(commonGround(riya, prateek, companies.find((c) => c.id === "bolna")!, facts).signals[0].label).toBe("Ex-BrowserStack");
  });

  it("two profiles rank visibly differently", () => {
    const a = rankFounders(SAMPLE_PROFILES.riya, people, companies, facts, C).slice(0, 5).map((r) => r.person.id);
    const b = rankFounders(SAMPLE_PROFILES.arjun, people, companies, facts, C).slice(0, 5).map((r) => r.person.id);
    expect(a).not.toEqual(b);
    expect(b.slice(0, 3)).toEqual(expect.arrayContaining(["abhishek-nayak"]));
  });

  it("does not turn a team's combined history into one founder's", () => {
    // Coverage of Profound lists Flipkart among the founders' combined experience, not for Anuj Rathi himself.
    const arjun = SAMPLE_PROFILES.arjun; // ex-Flipkart
    const anuj = people.find((p) => p.id === "anuj-rathi")!;
    expect(commonGround(arjun, anuj, companies.find((c) => c.id === "profound")!, facts).signals.filter((s) => s.kind === "employer")).toEqual([]);
    // Liyas's sources say Hoppscotch was built in Kerala, not that he is from there.
    const liyas = people.find((p) => p.id === "liyas-thomas")!;
    expect(commonGround(SAMPLE_PROFILES.riya, liyas, companies.find((c) => c.id === "hoppscotch")!, facts).signals.some((s) => s.kind === "hometown")).toBe(false);
  });

  it("every fact has a source URL, an excerpt and a check date", () => {
    for (const f of facts) {
      expect(f.sourceUrl).toMatch(/^https:\/\//);
      expect(f.excerpt.length).toBeGreaterThan(10);
      expect(f.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("dismissing a company removes its founders", () => {
    const r = rankFounders(SAMPLE_PROFILES.riya, people, companies, facts, C, new Set(["company:clueso"]));
    expect(r.some((x) => x.company.id === "clueso")).toBe(false);
  });

  it("keeps the highest-ranked founder first in each distinct company", () => {
    const ranked = rankFounders(SAMPLE_PROFILES.riya, people, companies, facts, C);
    const groups = groupFounders(ranked);
    expect(groups).toHaveLength(companies.length);
    for (const [first, ...others] of groups) {
      expect(first).toBe(ranked.find(row => row.company.id === first.company.id));
      expect(others.every(row => row.company.id === first.company.id && row.total <= first.total)).toBe(true);
    }
  });

  it("uses recent employer listings and retires them after 30 days", () => {
    const on = (date: string) => rankFounders(SAMPLE_PROFILES.riya, people, companies, facts, C, new Set(), new Date(date));
    const current = on("2026-12-07T12:00:00Z");
    expect(current.find(row => row.company.id === "spyne")?.hiring).toMatchObject({ jobListing: true, checkedAt: "2026-12-07" });
    expect(current.find(row => row.company.id === "signoz")?.hiring).toBeUndefined();
    const old = on("2027-01-07T12:00:00Z").find(row => row.company.id === "spyne");
    expect(old?.hiring).toBeUndefined();
    expect(old?.fit.parts.find(part => part.label === "Why now")?.got).toBe(0);
  });
});


it("keeps the source review traceable without promoting role inboxes", () => {
  for (const entry of review.entries) {
    const founder = people.find(p => p.id === entry.personId)!;
    expect(companies.find(c => c.id === founder.companyId)?.domain).toBe(entry.domain);
    const contact = contacts.find(c => c.personId === founder.id)!;
    if (entry.outcome === "published") {
      expect(contact.status).toBe("source-confirmed");
      expect(contact.sourceUrl).toBe(entry.sourceUrl);
    } else {
      expect(contact.sourceUrl).not.toBe(entry.sourceUrl);
    }
  }
});

it("ranks founders discovered through hiring leads and preserves the measured contact sample", () => {
  expect(sampleContacts.map(c => c.personId)).toEqual(snapshot.map(c => c.personId));
  expect(new Set(contacts.map(c => c.personId)).size).toBe(contacts.length);
  const ranked = rankFounders(SAMPLE_PROFILES.riya, people, companies, facts, contacts);
  for (const lead of hiringLeads) {
    const match = ranked.find(row => row.person.id === lead.personId)!;
    expect(match.contact).toMatchObject({ status: "source-confirmed", sourceUrl: lead.sourceUrl });
    expect(facts.some(f => f.entity === `company:${match.company.id}` && f.type === "hiring" && f.sourceUrl === lead.hiringSourceUrl)).toBe(true);
  }
});

it("uses the ranking date, full place names and exact technology matches", () => {
  const user = { ...SAMPLE_PROFILES.riya, skills: ["C", "PostgreSQL"], preferences: { stages: [], cities: ["Del"], remoteOk: false } };
  const org = { ...companies[0], city: "Singapore / Delhi", stackTags: ["c++", "postgres"], lastFunding: { date: "2026-10", round: "Seed", amount: "" } };
  const parts = (date: Date) => Object.fromEntries(companyFit(user, org, date).parts.map(part => [part.label, part.got]));
  expect(parts(new Date("2026-11-01"))).toMatchObject({ Location: 0, Stack: 8, "Why now": 10 });
  expect(parts(new Date("2027-11-01"))["Why now"]).toBe(0);
  expect(parts(new Date("2026-09-01"))["Why now"]).toBe(0);
  expect(monthsSince("2026")).toBeNull();
});

it("does not infer a shared community from a fragment of its name", () => {
  const person = people.find(p => p.id === "pratyush-kumar")!;
  const user = { ...SAMPLE_PROFILES.riya, communities: ["AI"] };
  expect(commonGround(user, person, companies.find(c => c.id === person.companyId)!, facts).signals.some(s => s.kind === "community")).toBe(false);
});

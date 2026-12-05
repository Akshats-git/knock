import { describe, expect, it } from "vitest";
import { canonCollege, canonCompany, stateOf } from "./normalize";
import { rankFounders, commonGround } from "./score";
import { companies, facts, people } from "@/data/seed";
import contacts from "@/data/contacts.json";
import { SAMPLE_PROFILES } from "@/data/sample-profiles";
import type { ContactStatus } from "./types";

const C = contacts as ContactStatus[];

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
    const liyas = people.find((p) => p.id === "liyas-thomas")!;
    expect(commonGround(riya, liyas, companies.find((c) => c.id === "hoppscotch")!, facts).signals.map((s) => s.kind)).toContain("hometown");
    const prateek = people.find((p) => p.id === "prateek-sachan")!;
    expect(commonGround(riya, prateek, companies.find((c) => c.id === "bolna")!, facts).signals[0].label).toBe("Ex-BrowserStack");
  });

  it("two profiles rank visibly differently", () => {
    const a = rankFounders(SAMPLE_PROFILES.riya, people, companies, facts, C).slice(0, 5).map((r) => r.person.id);
    const b = rankFounders(SAMPLE_PROFILES.arjun, people, companies, facts, C).slice(0, 5).map((r) => r.person.id);
    expect(a).not.toEqual(b);
    expect(b.slice(0, 3)).toEqual(expect.arrayContaining(["nikhil-nandagopal"]));
  });

  it("dismissing a company removes its founders", () => {
    const r = rankFounders(SAMPLE_PROFILES.riya, people, companies, facts, C, new Set(["company:clueso"]));
    expect(r.some((x) => x.company.id === "clueso")).toBe(false);
  });
});

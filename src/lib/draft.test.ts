import { describe, expect, it } from "vitest";
import { buildPack, checkBody, coach, relevantProject, slotProblem, templateDraft, templateSubject } from "./draft";
import { commonGround } from "./score";
import { companies, facts, people } from "@/data/seed";
import { SAMPLE_PROFILES } from "@/data/sample-profiles";

const riya = SAMPLE_PROFILES.riya;
const pranay = people.find((p) => p.id === "pranay-prateek")!;
const signoz = companies.find((c) => c.id === "signoz")!;
const pack = buildPack(riya, pranay, signoz, facts);
const names = [riya.name, pranay.name, "Pranay", "Riya"];
const uncited = (body: string) => checkBody(body, pack, names).filter((s) => s.needsCitation && s.factIds.length === 0).map((s) => s.text);

describe("claim checks", () => {
  it("cites the student's own one-liner, with or without the college", () => {
    expect(uncited("Like you, I studied at IIT Madras. I'm a final-year CS student who builds voice and agent tooling.")).toEqual([]);
  });
  it("does not treat 'from' as a claim on its own", () => {
    expect(uncited("Following up on my note from last week in case it got buried.")).toEqual([]);
  });
  it("requires evidence for the person and the complete assertion", () => {
    for (const claim of [
      "I founded Microsoft.", "I can build a tool and I am the dean of IIT Madras.", "I worked at Microsoft.", "I was the dean of IIT Madras.",
      "I studied at IIT Madras and won a Nobel Prize.", "I studied at IIT Madras; I founded Microsoft.",
      "Like you, I worked at BrowserStack.", "Since I founded Microsoft, could we talk?",
    ]) expect(uncited(claim), claim).toEqual([claim]);
    expect(checkBody("You worked at Microsoft.", pack, names)[0].factIds).toEqual(["f2"]);
    expect(checkBody("Like you, I studied at IIT Madras.", pack, names)[0].factIds.sort()).toEqual(["f1", "u:college:0"]);
    expect(checkBody("I studied at IIT Madras.", pack, names, new Set(["f1"]))[0].factIds).toEqual([]);
  });
  it("still flags an unsourced claim", () => {
    expect(uncited("I won the Smart India Hackathon.")).toHaveLength(1);
  });
});

describe("model slots", () => {
  const ctx = { pack, names, company: "SigNoz", hookTerm: "IIT Madras", founder: pranay.name };
  it("rejects a skills sentence that names a skill the student does not list", () => {
    expect(slotProblem("extra", "My work is mostly in Python, Go, and OpenTelemetry.", ctx)).toMatch(/OpenTelemetry/);
    expect(slotProblem("extra", "My work is mostly in Python, Go and TypeScript.", ctx)).toBeNull();
  });
  it("does not read the verb 'go' as the Go language", () => {
    const noGo = buildPack({ ...riya, skills: ["python", "react"] }, pranay, signoz, facts);
    expect(slotProblem("extra", "My work is mostly in Python and React, where I go deep.", { ...ctx, pack: noGo })).toBeNull();
  });
});

describe("templates", () => {
  const hook = commonGround(riya, pranay, signoz, facts).signals[0];
  it("matches the project to the company and respects excluded projects in body and subject", () => {
    const bolna = companies.find(c => c.id === "bolna")!;
    expect(relevantProject(riya, signoz, pack)?.name).toBe("tracelite");
    expect(relevantProject(riya, bolna, pack)?.name).toBe("Sruthi");
    const opts = { user: riya, person: pranay, company: signoz, hook: null, ask: "internship" as const };
    for (const kind of ["first", "followup1"] as const) {
      expect(templateDraft({ ...opts, pack, kind }).body).toContain("tracelite");
      const filtered = pack.filter(f => f.id !== "u:project:1");
      expect(templateDraft({ ...opts, pack: filtered, kind }).body).toContain("Sruthi");
      const empty = templateDraft({ ...opts, pack: [], kind });
      expect(empty.subject + empty.body).not.toMatch(/tracelite|Sruthi/);
    }
  });
  it("uses one project detail in the template and can cite any imported detail", () => {
    const user = { ...riya, projects: [{ name: "Trace Lens", summary: "Built a dashboard for inspecting traces.\nReduced query time by 32%." }] };
    const pack = buildPack(user, pranay, signoz, facts);
    const { body } = templateDraft({ user, person: pranay, company: signoz, hook: null, ask: "internship", pack, kind: "first" });
    expect(body).toContain("Recently I built Trace Lens: Built a dashboard for inspecting traces.");
    expect(body).not.toContain("Reduced query time");
    expect(checkBody(body, pack, names).find(s => s.text.startsWith("Recently I built"))?.factIds).toEqual(["u:project:0"]);
    expect(checkBody("I built Trace Lens: Reduced query time by 32%.", pack, names)[0]).toMatchObject({ factIds: ["u:project:0"], badNumbers: [] });
  });
  it("follow-ups pass every coach check for every ask", () => {
    for (const ask of ["internship", "chat", "contribution"] as const)
      for (const kind of ["followup1", "followup2"] as const) {
        const d = templateDraft({ user: riya, person: pranay, company: signoz, hook, ask, pack, kind });
        const c = coach(d.subject, d.body, checkBody(d.body, pack, names), [], kind);
        expect(c.checks.filter((x) => !x.pass).map((x) => x.id), `${ask}/${kind}`).toEqual([]);
      }
  });
  it("the day-9 note follows the chosen ask and has no spam words", () => {
    const d = templateDraft({ user: riya, person: pranay, company: signoz, hook, ask: "chat", pack, kind: "followup2" });
    expect(d.body).not.toMatch(/internship|free/i);
  });
  it("subjects stay under seven words", () => {
    for (const company of companies)
      for (const h of [hook, null]) expect(templateSubject(h, riya, company).split(/\s+/).length).toBeLessThan(7);
  });
});

describe("name casing", () => {
  it("restores a project name's casing without re-casing fact sentences", async () => {
    const { fixNameCase } = await import("./draft");
    const atlan = companies.find((c) => c.id === "atlan")!;
    const prukalpa = people.find((p) => p.id === "prukalpa-sankar")!;
    const p2 = buildPack({ ...riya, projects: [{ name: "TraceLite", summary: "a tiny exporter" }] }, prukalpa, atlan, facts);
    expect(fixNameCase("I built tracelite. I read that Atlan grew out of internal tools the founders built for their own teams.", p2))
      .toBe("I built TraceLite. I read that Atlan grew out of internal tools the founders built for their own teams.");
  });
});

describe("offers", () => {
  it("an offer to build something needs no source, but a claim dressed as one still does", () => {
    expect(uncited("I can also build something small for SigNoz if that would help.")).toEqual([]);
    expect(uncited("I could put together a quick demo for you next week.")).toEqual([]);
    expect(uncited("I can build anything because I led engineers at Google.")).not.toEqual([]);
    expect(uncited("I can build something small since I worked at Razorpay.")).not.toEqual([]);
    expect(uncited("I can offer to build a small tool to help with your voice or agent tooling.")).not.toEqual([]);
    expect(uncited("I can build something small for your team if that would help.")).toEqual([]);
  });
});

describe("key matching", () => {
  it("a short skill key does not cite a sentence that only contains it inside a word", () => {
    expect(uncited("I led engineers at Google a while ago.")).not.toEqual([]);
  });
});

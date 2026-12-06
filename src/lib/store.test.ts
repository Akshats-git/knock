import { expect, it } from "vitest";
import { SAMPLE_PROFILES } from "@/data/sample-profiles";
import { recordDraft, type Draft, type KnockState } from "./store";

const state: KnockState = {
  profile: SAMPLE_PROFILES.riya, confirmed: true, profileRevision: "riya", profileSource: "manual",
  cvId: null, cvName: null, drafts: {}, pipeline: {}, dismissed: [],
};
const draft: Draft = {
  kind: "first", subject: "Subject", body: "Riya", generatedBody: "Riya", claims: [], factIds: [],
  askMode: "internship", hook: null, source: "template", updatedAt: "2026-12-06T10:00:00Z",
};

it("stores the originating background and one tracking event together", () => {
  const saved = recordDraft(state, "founder", "founder", draft, "riya");
  expect(saved.drafts.founder.profileRevision).toBe("riya");
  expect(saved.pipeline.founder.stage).toBe("drafted");
  expect(recordDraft(saved, "founder", "founder", draft, "riya").pipeline.founder.events).toHaveLength(1);
});

it("discards a late response after a profile change or while reconfirming", () => {
  expect(recordDraft(state, "founder", "founder", draft, "arjun")).toBe(state);
  const editing = { ...state, confirmed: false };
  expect(recordDraft(editing, "founder", "founder", draft, "riya")).toBe(editing);
});

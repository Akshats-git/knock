import { expect, it, vi } from "vitest";
import { SAMPLE_PROFILES } from "@/data/sample-profiles";
import { POST } from "@/app/api/draft/route";

vi.mock("./llm", () => ({ llmJSON: async () => null }));

it("uses a manually entered college alias in a sourced first draft", async () => {
  const request = new Request("http://localhost/api/draft", { method: "POST", body: JSON.stringify({
    profile: { ...SAMPLE_PROFILES.riya, colleges: ["IITM"] }, personId: "pranay-prateek", ask: "internship", hook: "IIT Madras",
  }) });
  const response = await POST(request);
  expect(response.status).toBe(200);
  const draft = await response.json();
  expect(draft.hook).toBe("IIT Madras");
  expect(draft.body).toContain("Like you, I studied at IIT Madras");
  expect(draft.claims.find((claim: { sentence: string }) => claim.sentence.startsWith("Like you")).factIds).toContain("u:college:0");
});

it("returns a form error for an incomplete profile", async () => {
  const request = new Request("http://localhost/api/draft", { method: "POST", body: JSON.stringify({
    profile: { name: "Student" }, personId: "pranay-prateek", ask: "internship", hook: null,
  }) });
  expect((await POST(request)).status).toBe(400);
});

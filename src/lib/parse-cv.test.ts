import { expect, it, vi } from "vitest";
import { POST } from "@/app/api/parse-cv/route";
import { llmJSON } from "./llm";

const projects = [
  { name: "Trace Lens", details: ["Built an OpenTelemetry dashboard for inspecting traces.", "Reduced query time by 32%.", "Processed 4,200 events per minute."] },
  { name: "Notes Sync", details: ["Added support for offline editing."] },
  { name: "Campus Map", details: ["Mapped accessible entrances."] },
  { name: "Receipt Reader", details: ["Extracted due dates from receipts."] },
  { name: "Bus Watch", details: ["Added route alerts."] },
];

vi.mock("unpdf", () => ({
  extractTextItems: async () => ({ items: [[
    { str: "Asha Rao", x: 50, hasEOL: true },
    { str: "IIT Madras", x: 50, hasEOL: true },
    { str: "Interests: Robotics", x: 50, hasEOL: true },
    { str: "Projects", x: 50, hasEOL: true },
    ...projects.flatMap(({ name, details }) => [
      { str: name, x: 50, hasEOL: true },
      ...details.map(str => ({ str: `• ${str}`, x: 60, hasEOL: true })),
    ]),
    { str: "• Published a timetable", x: 60, hasEOL: true },
    { str: "covering all routes.", x: 72, hasEOL: true },
    { str: "Awards", x: 50, hasEOL: true },
    { str: "Climate Hackathon", x: 50, hasEOL: true },
    { str: "• Won best demo.", x: 60, hasEOL: true },
  ]] }),
}));
vi.mock("./llm", () => ({ extractModel: () => "test-model", llmJSON: vi.fn() }));

function uploadCv() {
  const form = new FormData();
  form.append("cv", new File(["%PDF"], "CV.pdf", { type: "application/pdf" }));
  return POST(new Request("http://localhost/api/parse-cv", { method: "POST", body: form }));
}

it("preserves separate project lines, their order and projects beyond the first four", async () => {
  const modelProjects = [{ name: "trace lens", details: ["A dashboard for inspecting traces"] }, ...projects.slice(1)];
  vi.mocked(llmJSON).mockResolvedValueOnce({ model: "test-model", data: { projects: modelProjects } });
  const response = await uploadCv();
  expect(response.status).toBe(200);
  const { profile } = await response.json();
  expect(profile.projects).toHaveLength(5);
  expect(profile.projects[0]).toEqual({ name: "Trace Lens", summary: projects[0].details.join("\n") });
  expect(profile.projects[4].name).toBe("Bus Watch");
});

it("keeps project bullets and joins wrapped text when Ollama is unavailable", async () => {
  vi.mocked(llmJSON).mockResolvedValueOnce(null);
  const { profile, via } = await (await uploadCv()).json();
  expect(via).toBe("rules");
  expect(profile.interests).toEqual(["observability", "hardware"]);
  expect(profile.projects.map((p: { name: string }) => p.name)).toEqual(projects.map(p => p.name));
  expect(profile.projects[0].summary).toBe(projects[0].details.join("\n"));
  expect(profile.projects[4].summary).toBe("Added route alerts.\nPublished a timetable covering all routes.");
});

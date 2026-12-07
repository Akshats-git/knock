import type { UserProfile } from "@/lib/types";

/** Fictional demo students. Their shared ground with founders is real only where a founder fact exists. */
export const SAMPLE_PROFILES: Record<string, UserProfile> = {
  riya: {
    name: "Riya Menon",
    email: "",
    headline: "Final-year CS student at IIT Madras who builds voice and agent tooling",
    colleges: ["IIT Madras"],
    pastCompanies: ["BrowserStack"],
    skills: ["python", "typescript", "react", "go", "llms", "websockets"],
    interests: ["ai-agents", "voice-ai", "devtools", "observability"],
    communities: ["open-source", "Shaastra hackathon"],
    hometown: "Kochi",
    currentCity: "Chennai",
    projects: [
      { name: "Sruthi", summary: "a Malayalam speech-to-text demo that runs a fine-tuned Whisper model under 300 ms on a laptop GPU" },
      { name: "tracelite", summary: "a tiny OpenTelemetry exporter for Python scripts, 140 stars on GitHub" },
    ],
    preferences: { stages: ["seed", "series-a"], cities: ["Bengaluru", "Chennai"], remoteOk: true },
  },
  arjun: {
    name: "Arjun Rao",
    email: "",
    headline: "Third-year student at BITS Pilani working on payments and backend systems",
    colleges: ["BITS Pilani"],
    pastCompanies: ["Flipkart"],
    skills: ["java", "rust", "postgres", "typescript", "react"],
    interests: ["payments", "fintech-infra", "low-code", "b2b-saas"],
    communities: ["Physics Olympiad"],
    hometown: "Pune",
    currentCity: "Bengaluru",
    projects: [
      { name: "ledgerline", summary: "a double-entry ledger service in Rust that reconciles 1 million test transactions in 40 seconds" },
    ],
    preferences: { stages: ["pre-seed", "seed", "series-a", "series-b"], cities: ["Bengaluru", "Pune"], remoteOk: true },
  },
  ayaan: {
    name: "Ayaan Shah",
    email: "",
    headline: "Software engineering student working on web testing and API tooling",
    colleges: ["Institute of Engineering and Technology Lucknow"],
    pastCompanies: [],
    skills: ["typescript", "react", "nodejs", "go"],
    interests: ["devtools", "api", "open-source"],
    communities: [],
    hometown: "",
    currentCity: "Lucknow",
    projects: [{ name: "TraceCheck", summary: "a TypeScript tool for replaying API requests and comparing browser test runs" }],
    preferences: { stages: [], cities: ["Noida", "Delhi"], remoteOk: true },
  },
};

export const EMPTY_PROFILE: UserProfile = {
  name: "", email: "", headline: "", colleges: [], pastCompanies: [], skills: [], interests: [], communities: [],
  hometown: "", currentCity: "", projects: [], preferences: { stages: [], cities: [], remoteOk: true },
};

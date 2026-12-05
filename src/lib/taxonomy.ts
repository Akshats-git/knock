/** One shared tag taxonomy for companies and users. */
export const DOMAIN_TAGS = [
  "ai-agents", "llms", "voice-ai", "generative-ai", "ai-video", "research", "devtools", "open-source", "observability", "infra",
  "cloud", "data", "api", "low-code", "productivity", "b2b-saas", "payments", "fintech-infra", "consumer", "media",
  "networking", "climate", "ev", "hardware", "security", "healthtech", "edtech", "ecommerce", "logistics", "gaming",
] as const;

export const SKILL_TAGS = [
  "python", "typescript", "javascript", "react", "nextjs", "vue", "nodejs", "go", "rust", "java", "kotlin", "swift", "c", "c++",
  "django", "fastapi", "postgres", "mongodb", "clickhouse", "redis", "graphql", "kubernetes", "docker", "aws", "gcp",
  "pytorch", "llms", "cuda", "speech", "diffusion", "opentelemetry", "websockets", "embedded", "iot", "ffmpeg", "gpus",
] as const;

const SKILL_SYNONYMS: Record<string, string> = {
  "next.js": "nextjs", "node.js": "nodejs", node: "nodejs", golang: "go", ts: "typescript", js: "javascript", "c/c++": "c++",
  cpp: "c++", postgresql: "postgres", k8s: "kubernetes", "machine learning": "pytorch", "deep learning": "pytorch",
  "large language models": "llms", llm: "llms", "gen ai": "llms", genai: "llms", "react.js": "react", reactjs: "react",
};

export function toSkillTag(raw: string): string | null {
  const s = raw.toLowerCase().trim();
  if ((SKILL_TAGS as readonly string[]).includes(s)) return s;
  return SKILL_SYNONYMS[s] ?? null;
}

export function tagLabel(tag: string): string {
  const special: Record<string, string> = { "ai-agents": "AI agents", llms: "LLMs", "voice-ai": "Voice AI", "generative-ai": "Generative AI", "ai-video": "AI video", "b2b-saas": "B2B SaaS", "fintech-infra": "Fintech infra", ev: "EV", api: "APIs", devtools: "Devtools" };
  return special[tag] ?? tag.replace(/-/g, " ").replace(/^./, (m) => m.toUpperCase());
}

const SKILL_DISPLAY: Record<string, string> = {
  python: "Python", typescript: "TypeScript", javascript: "JavaScript", react: "React", nextjs: "Next.js", vue: "Vue", nodejs: "Node.js",
  go: "Go", rust: "Rust", java: "Java", kotlin: "Kotlin", swift: "Swift", c: "C", "c++": "C++", django: "Django", fastapi: "FastAPI",
  postgres: "Postgres", mongodb: "MongoDB", clickhouse: "ClickHouse", redis: "Redis", graphql: "GraphQL", kubernetes: "Kubernetes",
  docker: "Docker", aws: "AWS", gcp: "GCP", pytorch: "PyTorch", llms: "LLMs", cuda: "CUDA", speech: "speech models",
  diffusion: "diffusion models", opentelemetry: "OpenTelemetry", websockets: "WebSockets", embedded: "embedded systems", iot: "IoT", ffmpeg: "FFmpeg", gpus: "GPUs",
};
export function skillLabel(tag: string): string {
  return SKILL_DISPLAY[tag] ?? tag;
}

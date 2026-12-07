import "server-only";

/**
 * Local open-source models through Ollama. No hosted API, no key, no cost.
 * Returns null on any failure (Ollama not running, model not pulled, timeout,
 * bad JSON) so callers fall back to the deterministic template.
 */
const BASE = () => (process.env.OLLAMA_URL || "http://localhost:11434").replace(/\/$/, "");
export const draftModel = () => process.env.OLLAMA_MODEL || "qwen2.5:7b";
export const extractModel = () => process.env.OLLAMA_EXTRACT_MODEL || draftModel();

let cache: { at: number; models: string[]; up: boolean } | null = null;

/** Which models the local Ollama has pulled. Cached for 30 s. */
async function pulledModels(): Promise<string[]> {
  if (cache && Date.now() - cache.at < 30_000) return cache.models;
  try {
    const res = await fetch(`${BASE()}/api/tags`, { signal: AbortSignal.timeout(1500) });
    if (!res.ok) throw new Error("Model list unavailable");
    const json = (await res.json()) as { models?: { name: string }[] };
    cache = { at: Date.now(), models: (json.models ?? []).map((m) => m.name), up: true };
  } catch {
    cache = { at: Date.now(), models: [], up: false };
  }
  return cache.models;
}

const hasModel = (models: string[], m: string) => models.some((x) => x === m || x === `${m}:latest`);

export async function llmStatus() {
  const models = await pulledModels();
  const model = draftModel();
  return { running: cache?.up ?? false, ready: hasModel(models, model), model };
}

export async function llmJSON<T>(opts: {
  system: string;
  user: string;
  schema: object; // JSON schema; Ollama constrains the output to it
  model?: string;
  temperature?: number;
  contextSize?: number;
  signal?: AbortSignal;
}): Promise<{ data: T; model: string } | null> {
  const model = opts.model ?? draftModel();
  if (!hasModel(await pulledModels(), model)) return null;
  try {
    const timeout = AbortSignal.timeout(Number(process.env.OLLAMA_TIMEOUT_MS || 120_000));
    const res = await fetch(`${BASE()}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        stream: false,
        format: opts.schema,
        keep_alive: "15m",
        options: { temperature: opts.temperature ?? 0.4, num_ctx: opts.contextSize ?? 4096 },
        messages: [
          { role: "system", content: opts.system },
          { role: "user", content: opts.user },
        ],
      }),
      // Small models on a CPU can take a while; the template is the fallback.
      signal: opts.signal ? AbortSignal.any([timeout, opts.signal]) : timeout,
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { message?: { content?: string } };
    return { data: JSON.parse(json.message?.content ?? "") as T, model };
  } catch {
    return null;
  }
}

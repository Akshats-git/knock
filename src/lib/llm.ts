import "server-only";

/** Groq (OpenAI-compatible) with JSON output. Returns null on any failure so callers fall back to templates. */
export async function groqJSON<T>(opts: { system: string; user: string; model?: string; temperature?: number; maxTokens?: number }): Promise<{ data: T; model: string } | null> {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;
  const models = opts.model ? [opts.model] : [process.env.GROQ_DRAFT_MODEL || "llama-3.3-70b-versatile", "openai/gpt-oss-120b"];
  for (const model of models) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          temperature: opts.temperature ?? 0.4,
          max_tokens: opts.maxTokens ?? 1200,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: opts.system },
            { role: "user", content: opts.user },
          ],
        }),
        signal: AbortSignal.timeout(25_000),
      });
      if (!res.ok) continue; // 429 or model error: try next model, then fall back
      const json = await res.json();
      const text: string = json.choices?.[0]?.message?.content ?? "";
      return { data: JSON.parse(text) as T, model };
    } catch {
      continue;
    }
  }
  return null;
}

export const llmEnabled = () => Boolean(process.env.GROQ_API_KEY);

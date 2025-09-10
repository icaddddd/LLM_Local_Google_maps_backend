import fetch from "node-fetch";

export async function callLocalLLM(prompt: string): Promise<any> {
  const system = `\nYou are an assistant that extracts location search intents from user prompts.\nOutput only valid JSON with this schema:\n{ "queries": [ { "query": "<search text>", "type": "<optional type>" } ] }\nDo not include extra text, explanation, or markdown.`;
  const userMsg = `User prompt: "${prompt}"\nReturn JSON.`;
  const model = process.env.LLM_MODEL || "gemma:2b";
  const resp = await fetch(process.env.LLM_HOST + "/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      prompt: system + "\n" + userMsg,
      stream: false,
    }),
  });
  if (!resp.ok) {
    throw new Error(`LLM call failed: ${await resp.text()}`);
  }
  const data: any = await resp.json();
  const text = typeof data.response === "string" ? data.response : "";
  try {
    return JSON.parse(text);
  } catch {
    const m = text.match(/\{[\s\S]*\}/);
    if (m) return JSON.parse(m[0]);
    throw new Error("LLM returned invalid JSON: " + text);
  }
}

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type GitHubModelsResponse = {
  choices?: Array<{
    message?: {
      content?: string | Array<{ text?: string }>;
    };
  }>;
  error?: {
    message?: string;
  };
  message?: string;
};

const DEFAULT_ENDPOINT = "https://models.github.ai/inference/chat/completions";
const DEFAULT_MODEL = process.env.GITHUB_MODELS_MODEL ?? "openai/gpt-4.1";
const API_VERSION = process.env.GITHUB_MODELS_API_VERSION ?? "2026-03-10";

const SYSTEM_PROMPT = `Voce e um assistente tecnico claro e objetivo.
Responda em portugues do Brasil, com foco em desenvolvimento web, arquitetura e produtividade.
Quando a pergunta pedir codigo, devolva uma solucao pratica e segura.`;

function getToken() {
  const token = process.env.GITHUB_TOKEN ?? process.env.GITHUB_MODELS_TOKEN;

  if (!token) {
    throw new Error("Defina GITHUB_TOKEN ou GITHUB_MODELS_TOKEN no arquivo .env.local.");
  }

  return token;
}

function extractMessageContent(payload: GitHubModelsResponse) {
  const content = payload.choices?.[0]?.message?.content;

  if (typeof content === "string") {
    return content.trim();
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => part.text?.trim())
      .filter((part): part is string => Boolean(part))
      .join("\n")
      .trim();
  }

  return "";
}

export async function inferWithGitHubModels(messages: ChatMessage[], model?: string) {
  const response = await fetch(process.env.GITHUB_MODELS_ENDPOINT ?? DEFAULT_ENDPOINT, {
    method: "POST",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": API_VERSION,
    },
    body: JSON.stringify({
      model: model?.trim() || DEFAULT_MODEL,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      max_tokens: 900,
      temperature: 0.7,
    }),
  });

  let payload: GitHubModelsResponse;

  try {
    payload = (await response.json()) as GitHubModelsResponse;
  } catch {
    throw new Error("O GitHub Models retornou uma resposta que nao pode ser interpretada.");
  }

  if (!response.ok) {
    const errorMessage =
      payload.error?.message ??
      payload.message ??
      `O GitHub Models respondeu com status ${response.status}.`;

    throw new Error(errorMessage);
  }

  const message = extractMessageContent(payload);

  if (!message) {
    throw new Error("A resposta da API veio sem conteudo utilizavel.");
  }

  return message;
}

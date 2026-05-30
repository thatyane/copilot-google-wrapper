import { NextResponse } from "next/server";
import { ChatMessage, inferWithGitHubModels } from "@/lib/github-models";

type RequestBody = {
  model?: string;
  messages?: ChatMessage[];
};

function isValidMessage(message: unknown): message is ChatMessage {
  if (!message || typeof message !== "object") {
    return false;
  }

  const candidate = message as Partial<ChatMessage>;

  return (
    (candidate.role === "system" ||
      candidate.role === "user" ||
      candidate.role === "assistant") &&
    typeof candidate.content === "string" &&
    candidate.content.trim().length > 0
  );
}

export async function POST(request: Request) {
  let body: RequestBody;

  try {
    body = (await request.json()) as RequestBody;
  } catch {
    return NextResponse.json({ error: "Envie um JSON valido no corpo da requisicao." }, { status: 400 });
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return NextResponse.json(
      { error: "Envie pelo menos uma mensagem para a conversa." },
      { status: 400 },
    );
  }

  if (!body.messages.every(isValidMessage)) {
    return NextResponse.json(
      { error: "Todas as mensagens precisam ter role valido e content preenchido." },
      { status: 400 },
    );
  }

  try {
    const message = await inferWithGitHubModels(body.messages, body.model);

    return NextResponse.json({ message });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Falha inesperada ao consultar o GitHub Models.",
      },
      { status: 500 },
    );
  }
}

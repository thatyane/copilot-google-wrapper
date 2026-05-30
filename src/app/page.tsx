"use client";

import { FormEvent, useState } from "react";
import styles from "./page.module.css";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const DEFAULT_MODEL = "openai/gpt-4.1";
const SUGGESTIONS = [
  "Explique arquitetura hexagonal de forma simples.",
  "Gere ideias para meu trabalho final de pós.",
  "Revise uma mensagem de commit em inglês.",
];

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const hasMessages = messages.length > 0;

  async function submitPrompt(event?: FormEvent<HTMLFormElement>, suggestedPrompt?: string) {
    event?.preventDefault();

    const content = (suggestedPrompt ?? prompt).trim();

    if (!content || isLoading) {
      return;
    }

    const previousMessages = messages;
    const nextMessages: ChatMessage[] = [...previousMessages, { role: "user", content }];

    setPrompt("");
    setError(null);
    setMessages(nextMessages);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: DEFAULT_MODEL,
          messages: nextMessages,
        }),
      });

      const data: { message?: string; error?: string } = await response.json();

      if (!response.ok || !data.message) {
        throw new Error(data.error ?? "Nao foi possivel obter a resposta do Copilot.");
      }

      setMessages([...nextMessages, { role: "assistant", content: data.message }]);
    } catch (submissionError) {
      const message =
        submissionError instanceof Error
          ? submissionError.message
          : "Ocorreu um erro inesperado ao consultar o modelo.";

      setMessages(previousMessages);
      setPrompt(content);
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <section className={styles.hero}>
          <p className={styles.badge}>Intelligent Web Architectures</p>
          <h1 className={styles.logo} aria-label="Copilot Search">
            <span className={styles.blue}>C</span>
            <span className={styles.red}>o</span>
            <span className={styles.yellow}>p</span>
            <span className={styles.blue}>i</span>
            <span className={styles.green}>l</span>
            <span className={styles.red}>o</span>
            <span className={styles.yellow}>t</span>
          </h1>
          <p className={styles.subtitle}>
            Uma interface inspirada no Google que funciona como wrapper seguro para a API de
            inferencia do GitHub Models.
          </p>

          <form className={styles.searchForm} onSubmit={submitPrompt}>
            <label className={styles.visuallyHidden} htmlFor="copilot-prompt">
              Pergunta para o Copilot
            </label>
            <div className={styles.searchBox}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className={styles.searchIcon}>
                <path
                  d="M10.5 4a6.5 6.5 0 1 1 0 13a6.5 6.5 0 0 1 0-13Zm0 1.8a4.7 4.7 0 1 0 0 9.4a4.7 4.7 0 0 0 0-9.4Zm7.97 10.7l2.86 2.86l-1.27 1.27l-2.86-2.86l1.27-1.27Z"
                  fill="currentColor"
                />
              </svg>
              <input
                id="copilot-prompt"
                name="prompt"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="Pergunte qualquer coisa ao Copilot..."
                autoComplete="off"
              />
            </div>
            <div className={styles.actions}>
              <button className={styles.primaryButton} type="submit" disabled={isLoading}>
                {isLoading ? "Consultando..." : "Perguntar ao Copilot"}
              </button>
              <button
                className={styles.secondaryButton}
                type="button"
                disabled={isLoading || !hasMessages}
                onClick={() => {
                  setMessages([]);
                  setError(null);
                }}
              >
                Limpar conversa
              </button>
            </div>
          </form>

          {!hasMessages ? (
            <div className={styles.suggestions}>
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className={styles.suggestionChip}
                  onClick={() => void submitPrompt(undefined, suggestion)}
                  disabled={isLoading}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          ) : null}

          <p className={styles.helperText}>
            Modelo padrao: <strong>{DEFAULT_MODEL}</strong>. Configure o token apenas no
            servidor, via <code>.env.local</code>.
          </p>
        </section>

        {error ? <p className={styles.errorBanner}>{error}</p> : null}

        <section className={styles.chatSection}>
          {!hasMessages && !isLoading ? (
            <div className={styles.emptyState}>
              <h2>Pronto para demonstrar o trabalho</h2>
              <p>
                A chave fica protegida no backend, a experiencia lembra um buscador e a resposta
                vem de um modelo acessado via GitHub.
              </p>
            </div>
          ) : (
            <div className={styles.messageList}>
              {messages.map((message, index) => (
                <article
                  key={`${message.role}-${index}`}
                  className={
                    message.role === "user" ? styles.userMessage : styles.assistantMessage
                  }
                >
                  <p className={styles.messageRole}>
                    {message.role === "user" ? "Voce" : "Copilot"}
                  </p>
                  <p className={styles.messageContent}>{message.content}</p>
                </article>
              ))}
              {isLoading ? (
                <article className={styles.assistantMessage}>
                  <p className={styles.messageRole}>Copilot</p>
                  <p className={styles.messageContent}>Pensando na melhor resposta...</p>
                </article>
              ) : null}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

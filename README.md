# Copilot Search

Aplicativo web em **Next.js + TypeScript** com visual inspirado no Google, funcionando como um **wrapper server-side para a API de inferencia do GitHub Models/Copilot**. O token fica no backend e nunca vai para o navegador.

## O que o projeto entrega

- homepage com identidade de buscador
- campo central de busca/pergunta
- fluxo de conversa com historico
- rota `/api/chat` protegendo o token no servidor
- integracao com `https://models.github.ai/inference/chat/completions`
- configuracao simples por `.env.local`

## Configuracao

1. Crie o arquivo `.env.local` com base no `.env.example`.
2. Preencha seu token do GitHub.

```bash
cp .env.example .env.local
```

Edite o `.env.local` e configure pelo menos:

```bash
GITHUB_TOKEN=seu_token_aqui
```

> **Importante:** nao publique o projeto com a chave real. O token pode consumir muitos tokens/model requests, entao use com cuidado.

## Rodando localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Como funciona

1. O frontend envia o historico da conversa para `/api/chat`.
2. A rota do Next.js adiciona o prompt de sistema e chama o endpoint do GitHub Models.
3. O backend devolve apenas a resposta textual para a interface.
4. O token fica restrito ao ambiente do servidor.

## Estrutura principal

- `src/app/page.tsx`: interface inspirada no Google e fluxo de chat
- `src/app/api/chat/route.ts`: endpoint interno do app
- `src/lib/github-models.ts`: cliente server-side para GitHub Models
- `.env.example`: variaveis de ambiente necessarias

## Sugestao para apresentacao

- mostre a tela inicial parecida com buscador
- explique que o token nao sai do servidor
- faca uma pergunta tecnica e mostre a resposta do modelo
- destaque o cuidado com custo e seguranca do `.env.local`

## Referencias

- [Next.js](https://nextjs.org/docs)
- [GitHub Models REST API](https://docs.github.com/en/rest/models/inference?apiVersion=2022-11-28)

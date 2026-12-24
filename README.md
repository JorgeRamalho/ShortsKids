# ShortsKids

Curadoria de YouTube Shorts para crianças. O feed infantil só mostra vídeos aprovados. A criança não navega em [youtube.com/shorts](https://www.youtube.com/shorts).

## Por que este desenho

Raspar o feed aberto do YouTube viola as políticas da plataforma e ainda mistura conteúdo inadequado. O caminho viável é:

1. Descobrir Shorts em canais confiáveis (RSS público de Shorts ou YouTube Data API).
2. Classificar título e descrição com regras de exclusão e de valor educativo.
3. Mandar dúvida para o responsável.
4. Reproduzir só pelo player oficial, em modo de privacidade reforçada.

Colorido, engraçado ou marcado como Made for Kids **não** aprova um vídeo sozinho.

## Como rodar

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

A `index.html` na raiz é só porta de entrada para o Live Server (`Abrir o app` → `localhost:3000`). Na Vercel o app Next.js responde em `/`; não use `index.html` como deploy principal.

PIN inicial da área adulta: `2468`.

### Deploy na Vercel

- `data/store.json` é local e não vai no Git; em produção o app usa `data/store.default.json` (seed curado) e grava mudanças em `/tmp` quando possível.
- Depois de alterar a curadoria local, regenere o seed de produção se quiser espelhar: `npx tsx scripts/gen-default-store.mjs` e faça deploy de novo.

Opcional: copie `.env.example` para `.env.local` e preencha `YOUTUBE_API_KEY` para ler duração e o selo Made for Kids.

## O que já funciona

- Feed infantil por tema
- Player vertical com lista própria de próximos Shorts
- Favoritos e limite diário no aparelho
- Painel do responsável com PIN
- Varredura dos canais da lista de confiança
- Análise de link colado
- Fila de revisão
- Laboratório do classificador

## Documentação do projeto (Playwright)

A pasta `tools/docgen` é a aplicação que **lê o repositório** e gera documentação seguindo a **conduta Playwright** (planejar → isolar → localizar → interagir → verificar → registrar).

```bash
npm run docs:build    # inventário + Markdown + docs/index.html (sem servidor)
npm run docs:capture  # screenshots das rotas (sobe next start automaticamente)
npm run docs          # capturas + rebuild completo
```

Após `npm install`, o `postinstall` baixa o Chromium do Playwright. Se `docs:capture` falhar com “Executable doesn't exist”, rode `npx playwright install chromium`.

Artefatos em `docs/`; conduta detalhada em `docs/conduta-playwright.md`.

## Limite honesto desta versão

A triagem atual lê metadados, não o vídeo quadro a quadro. Um título inocente ainda pode esconder conteúdo ruim. A próxima etapa é legenda, áudio e visão computacional, sempre com revisão humana.

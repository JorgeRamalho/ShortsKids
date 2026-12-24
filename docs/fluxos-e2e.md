# Fluxos E2E

## Agent UX audit

Arquivo: `e2e/agent-ux-audit.spec.ts`

**Cenários:**
- regras em / e /explorar

**Navegação coberta:** _rotas dinâmicas (ver spec)_



## Página de entrada estática (index.html)

Arquivo: `e2e/entry-static.spec.ts`

**Cenários:**
- estrutura, botão e script de health-check
- tokens visuais alinhados (altura mínima do CTA)

**Navegação coberta:** _rotas dinâmicas (ver spec)_

**getByRole (amostra):** link(/abrir o app/i)

## Área dos pais

Arquivo: `e2e/parent-gate.spec.ts`

**Cenários:**
- bloqueia painel sem PIN e abre com PIN padrão

**Navegação coberta:** `/pais`

**getByRole (amostra):** heading(/área do responsável/i); button(/entrar com pin/i); heading(/painel do responsável/i)

## Reel /assistir — navegação vertical

Arquivo: `e2e/shorts-reel-navigation.spec.ts`

**Cenários:**
- playlist alinhada ao feed e Short anterior acima do atual
- seta para baixo e para cima troca o Short ativo
- roda para baixo e para cima como no YouTube Shorts
- pode subir vários Shorts após descer na mesma sessão

**Navegação coberta:** `/assistir/${videoId}`



## Shell UX — navegação e layout

Arquivo: `e2e/ux-shell.spec.ts`

**Cenários:**
- skip link e conteúdo principal acessível
- menu inferior no mobile e roteamento
- navegação superior em tablet e desktop
- cards de vídeo com nome acessível

**Navegação coberta:** `/`

**getByRole (amostra):** link(/ir para o conteúdo/i); navigation(/menu principal/i); link(/explorar/i); navigation(/filtrar shorts por tema/i); navigation(/menu principal/i); link(/explorar/i)

## Regressão visual

Arquivo: `e2e/visual-regression.spec.ts`

**Cenários:**
- feed da home
- shell do reel /assistir
- estado vazio de favoritos

**Navegação coberta:** `/`, `/assistir/${videoId}`, `/guardados`

**getByRole (amostra):** link(/voltar ao início/i)

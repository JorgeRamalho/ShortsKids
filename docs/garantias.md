# Garantias documentadas (E2E)

Cada linha reflete um `test()` na suíte Playwright — contrato mínimo de comportamento.

| Suíte | Teste | Spec |
| --- | --- | --- |
| Agent UX audit | regras em / e /explorar | `e2e/agent-ux-audit.spec.ts` |
| Página de entrada estática (index.html) | estrutura, botão e script de health-check | `e2e/entry-static.spec.ts` |
| Página de entrada estática (index.html) | tokens visuais alinhados (altura mínima do CTA) | `e2e/entry-static.spec.ts` |
| Área dos pais | bloqueia painel sem PIN e abre com PIN padrão | `e2e/parent-gate.spec.ts` |
| Reel /assistir — navegação vertical | playlist alinhada ao feed e Short anterior acima do atual | `e2e/shorts-reel-navigation.spec.ts` |
| Reel /assistir — navegação vertical | seta para baixo e para cima troca o Short ativo | `e2e/shorts-reel-navigation.spec.ts` |
| Reel /assistir — navegação vertical | roda para baixo e para cima como no YouTube Shorts | `e2e/shorts-reel-navigation.spec.ts` |
| Reel /assistir — navegação vertical | pode subir vários Shorts após descer na mesma sessão | `e2e/shorts-reel-navigation.spec.ts` |
| Shell UX — navegação e layout | skip link e conteúdo principal acessível | `e2e/ux-shell.spec.ts` |
| Shell UX — navegação e layout | menu inferior no mobile e roteamento | `e2e/ux-shell.spec.ts` |
| Shell UX — navegação e layout | navegação superior em tablet e desktop | `e2e/ux-shell.spec.ts` |
| Shell UX — navegação e layout | cards de vídeo com nome acessível | `e2e/ux-shell.spec.ts` |
| Regressão visual | feed da home | `e2e/visual-regression.spec.ts` |
| Regressão visual | shell do reel /assistir | `e2e/visual-regression.spec.ts` |
| Regressão visual | estado vazio de favoritos | `e2e/visual-regression.spec.ts` |

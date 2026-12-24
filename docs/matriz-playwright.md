# Matriz Playwright

Mapeamento arquivo de teste → rotas e tipos de asserção.

| Spec | Rotas | Asserções |
| --- | --- | --- |
| `agent-ux-audit.spec.ts` | — | — |
| `entry-static.spec.ts` | — | — |
| `parent-gate.spec.ts` | /pais | — |
| `shorts-reel-navigation.spec.ts` | /assistir/${videoId} | toBeVisible, toHaveURL |
| `ux-shell.spec.ts` | / | toBeVisible, toHaveURL |
| `visual-regression.spec.ts` | /, /assistir/${videoId}, /guardados | toBeVisible |

## Comandos

```bash
npm run test:e2e          # suíte completa
npm run test:e2e:ui       # modo UI
npm run docs:capture      # capturas para documentação
npm run docs              # capturas + rebuild
```

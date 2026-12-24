# Conduta Playwright — documentação do ShortsKids

Este projeto trata a documentação como extensão da suíte E2E: o mesmo rigor de planejamento,
isolamento, localizadores semânticos, passos explícitos, asserções e relatório.

| Etapa | Paralelo Playwright | Comando |
|-------|---------------------|---------|
| 1. Planejar (inventário) | Test planning & user scenarios | `npm run docs:scan` |
| 2. Isolar (escopo por página) | Test isolation | `npm run docs:build` |
| 3. Localizar (acessibilidade e papéis) | Locators (getByRole, getByLabel) | `npm run docs:build` |
| 4. Interagir (jornadas documentadas) | Actions & test.step | `npm run docs:capture` |
| 5. Verificar (garantias do produto) | Assertions & expect | `npm run docs:build` |
| 6. Registrar (relatório navegável) | HTML reporter & trace | `npm run docs` |

## Detalhe por etapa

### 1. Planejar (inventário)

Mapear rotas, APIs, componentes e cenários E2E existentes antes de escrever qualquer página de doc.

**Artefatos:**

- `docs/generated/scan.json`
- `docs/arquitetura.md`

### 2. Isolar (escopo por página)

Cada seção da documentação cobre um fluxo ou módulo independente, como um teste sem estado compartilhado.

**Artefatos:**

- `docs/rotas.md`
- `docs/api.md`
- `docs/componentes.md`

### 3. Localizar (acessibilidade e papéis)

Extrair dos testes E2E os seletores semânticos usados — referência viva de como a UI se apresenta.

**Artefatos:**

- `docs/fluxos-e2e.md`
- `docs/matriz-playwright.md`

### 4. Interagir (jornadas documentadas)

Capturas Playwright com test.step por rota; cada passo vira evidência na documentação visual.

**Artefatos:**

- `docs/assets/screenshots/*.png`
- `docs/.doc-manifest.json`

### 5. Verificar (garantias do produto)

Listar o que os testes garantem (URLs, visibilidade, regras de UX) como contrato documentado.

**Artefatos:**

- `docs/garantias.md`

### 6. Registrar (relatório navegável)

Gerar bundle JSON + visualizador estático e Markdown para revisão humana e CI.

**Artefatos:**

- `docs/generated/docs.json`
- `docs/index.html`

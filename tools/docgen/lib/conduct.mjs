/**
 * Conduta de documentação alinhada ao ciclo de qualidade do Playwright.
 * Cada etapa espelha práticas oficiais: planejar → isolar → localizar → agir → verificar → registrar.
 * @see https://playwright.dev/docs/writing-tests
 * @see https://playwright.dev/docs/best-practices
 */

export const CONDUCT_VERSION = "playwright-doc-1.0";

export const STAGES = [
  {
    id: "plan",
    order: 1,
    title: "Planejar (inventário)",
    playwrightParallel: "Test planning & user scenarios",
    description:
      "Mapear rotas, APIs, componentes e cenários E2E existentes antes de escrever qualquer página de doc.",
    artifacts: ["docs/generated/scan.json", "docs/arquitetura.md"],
    command: "npm run docs:scan",
  },
  {
    id: "isolate",
    order: 2,
    title: "Isolar (escopo por página)",
    playwrightParallel: "Test isolation",
    description:
      "Cada seção da documentação cobre um fluxo ou módulo independente, como um teste sem estado compartilhado.",
    artifacts: ["docs/rotas.md", "docs/api.md", "docs/componentes.md"],
    command: "npm run docs:build",
  },
  {
    id: "locate",
    order: 3,
    title: "Localizar (acessibilidade e papéis)",
    playwrightParallel: "Locators (getByRole, getByLabel)",
    description:
      "Extrair dos testes E2E os seletores semânticos usados — referência viva de como a UI se apresenta.",
    artifacts: ["docs/fluxos-e2e.md", "docs/matriz-playwright.md"],
    command: "npm run docs:build",
  },
  {
    id: "act",
    order: 4,
    title: "Interagir (jornadas documentadas)",
    playwrightParallel: "Actions & test.step",
    description:
      "Capturas Playwright com test.step por rota; cada passo vira evidência na documentação visual.",
    artifacts: ["docs/assets/screenshots/*.png", "docs/.doc-manifest.json"],
    command: "npm run docs:capture",
  },
  {
    id: "assert",
    order: 5,
    title: "Verificar (garantias do produto)",
    playwrightParallel: "Assertions & expect",
    description:
      "Listar o que os testes garantem (URLs, visibilidade, regras de UX) como contrato documentado.",
    artifacts: ["docs/garantias.md"],
    command: "npm run docs:build",
  },
  {
    id: "report",
    order: 6,
    title: "Registrar (relatório navegável)",
    playwrightParallel: "HTML reporter & trace",
    description:
      "Gerar bundle JSON + visualizador estático e Markdown para revisão humana e CI.",
    artifacts: ["docs/generated/docs.json", "docs/index.html"],
    command: "npm run docs",
  },
];

export function conductMarkdown() {
  const lines = [
    "# Conduta Playwright — documentação do ShortsKids",
    "",
    "Este projeto trata a documentação como extensão da suíte E2E: o mesmo rigor de planejamento,",
    "isolamento, localizadores semânticos, passos explícitos, asserções e relatório.",
    "",
    "| Etapa | Paralelo Playwright | Comando |",
    "|-------|---------------------|---------|",
  ];
  for (const s of STAGES) {
    lines.push(`| ${s.order}. ${s.title} | ${s.playwrightParallel} | \`${s.command}\` |`);
  }
  lines.push("", "## Detalhe por etapa", "");
  for (const s of STAGES) {
    lines.push(`### ${s.order}. ${s.title}`, "", s.description, "", "**Artefatos:**", "");
    for (const a of s.artifacts) lines.push(`- \`${a}\``);
    lines.push("");
  }
  return lines.join("\n");
}
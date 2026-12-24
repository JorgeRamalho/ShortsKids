function table(headers, rows) {
  const head = `| ${headers.join(" | ")} |`;
  const sep = `| ${headers.map(() => "---").join(" | ")} |`;
  const body = rows.map((r) => `| ${r.join(" | ")} |`).join("\n");
  return [head, sep, body].filter(Boolean).join("\n");
}

export function renderMarkdownBundle({ scan, e2e, manifest, conduct }) {
  const docs = {};

  docs["README.md"] = [
    "# Documentação gerada — ShortsKids",
    "",
    `_Gerado em ${scan.scannedAt}. Siga a [conduta Playwright](./conduta-playwright.md) para atualizar._`,
    "",
    "## Índice",
    "",
    "- [Conduta Playwright](./conduta-playwright.md)",
    "- [Arquitetura](./arquitetura.md)",
    "- [Rotas](./rotas.md)",
    "- [API](./api.md)",
    "- [Componentes](./componentes.md)",
    "- [Fluxos E2E](./fluxos-e2e.md)",
    "- [Matriz Playwright](./matriz-playwright.md)",
    "- [Garantias (asserções)](./garantias.md)",
    manifest?.routes?.length ? "- [Capturas visuais](./capturas.md)" : "",
    "",
    "## Visualizador",
    "",
    "Abra [`index.html`](./index.html) no navegador para a versão interativa (bundle `generated/docs.json`).",
    "",
  ]
    .filter((l) => l !== "")
    .join("\n");

  docs["conduta-playwright.md"] = conduct;

  docs["arquitetura.md"] = [
    "# Arquitetura",
    "",
    "**Stack:** Next.js App Router, React, SQLite (Drizzle), Tailwind.",
    "",
    "## Módulos em `src/lib`",
    "",
    table(
      ["Módulo", "Arquivo"],
      scan.lib.map((l) => [l.name, `\`${l.file}\``]),
    ),
    "",
    "## Páginas e APIs",
    "",
    `- ${scan.routes.length} rotas de UI`,
    `- ${scan.api.length} handlers de API`,
    `- ${scan.components.length} componentes React`,
    `- ${e2e.totals.tests} testes E2E mapeados`,
    "",
  ].join("\n");

  docs["rotas.md"] = [
    "# Rotas (UI)",
    "",
    table(
      ["Rota", "Arquivo", "Notas"],
      scan.routes.map((r) => [`\`${r.path}\``, `\`${r.file}\``, r.summary || "—"]),
    ),
    "",
  ].join("\n");

  docs["api.md"] = [
    "# API HTTP",
    "",
    table(
      ["Métodos", "Rota", "Arquivo"],
      scan.api.map((a) => [a.methods.join(", ") || "—", `\`${a.path}\``, `\`${a.file}\``]),
    ),
    "",
  ].join("\n");

  docs["componentes.md"] = [
    "# Componentes",
    "",
    table(
      ["Componente", "Arquivo"],
      scan.components.map((c) => [c.name, `\`${c.file}\``]),
    ),
    "",
  ].join("\n");

  const flowSections = e2e.files.map((f) => {
    const nav =
      f.navigationTargets.length > 0
        ? f.navigationTargets.map((t) => `\`${t}\``).join(", ")
        : "_rotas dinâmicas (ver spec)_";
    return [
      `## ${f.describes.join(" › ") || f.file}`,
      "",
      `Arquivo: \`e2e/${f.file}\``,
      "",
      "**Cenários:**",
      ...f.tests.map((t) => `- ${t}`),
      "",
      `**Navegação coberta:** ${nav}`,
      "",
      f.locators.roles.length
        ? `**getByRole (amostra):** ${f.locators.roles
            .slice(0, 8)
            .map((r) => `${r.role}(${r.name})`)
            .join("; ")}`
        : "",
      "",
    ].join("\n");
  });

  docs["fluxos-e2e.md"] = ["# Fluxos E2E", "", ...flowSections].join("\n");

  docs["matriz-playwright.md"] = [
    "# Matriz Playwright",
    "",
    "Mapeamento arquivo de teste → rotas e tipos de asserção.",
    "",
    table(
      ["Spec", "Rotas", "Asserções"],
      e2e.files.map((f) => [
        `\`${f.file}\``,
        f.navigationTargets.join(", ") || "—",
        f.assertionKinds.join(", ") || "—",
      ]),
    ),
    "",
    "## Comandos",
    "",
    "```bash",
    "npm run test:e2e          # suíte completa",
    "npm run test:e2e:ui       # modo UI",
    "npm run docs:capture      # capturas para documentação",
    "npm run docs              # capturas + rebuild",
    "```",
    "",
  ].join("\n");

  const guarantees = e2e.files.flatMap((f) =>
    f.tests.map((t) => ({ suite: f.describes.join(" › ") || f.file, test: t, file: f.file })),
  );
  docs["garantias.md"] = [
    "# Garantias documentadas (E2E)",
    "",
    "Cada linha reflete um `test()` na suíte Playwright — contrato mínimo de comportamento.",
    "",
    table(
      ["Suíte", "Teste", "Spec"],
      guarantees.map((g) => [g.suite, g.test, `\`e2e/${g.file}\``]),
    ),
    "",
  ].join("\n");

  if (manifest?.routes?.length) {
    docs["capturas.md"] = [
      "# Capturas visuais",
      "",
      `_Capturadas em ${manifest.capturedAt} (Playwright, projeto desktop-chrome)._`,
      "",
      ...manifest.routes.map((r) => {
        const rel = r.screenshot.replace(/^docs\//, "");
        return [`## ${r.title} (\`${r.path}\`)`, "", `![${r.title}](./${rel})`, ""].join("\n");
      }),
    ].join("\n");
  }

  return docs;
}
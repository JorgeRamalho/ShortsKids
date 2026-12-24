export function renderDocsHtml() {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>ShortsKids — Documentação</title>
  <style>
    :root {
      --ink: #243047;
      --muted: #4d5a73;
      --paper: #fff8ec;
      --card: #fff;
      --accent: #4ea8ff;
      --leaf: #5fbf6b;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Segoe UI", system-ui, sans-serif;
      color: var(--ink);
      background: var(--paper);
      line-height: 1.5;
    }
    header {
      padding: 1.25rem 1.5rem;
      background: linear-gradient(120deg, #ff6b6b, #ffbf3c, #3ecfbf);
      color: #1a2030;
    }
    header h1 { margin: 0; font-size: 1.5rem; }
    header p { margin: 0.35rem 0 0; opacity: 0.85; }
    .layout {
      display: grid;
      grid-template-columns: 240px 1fr;
      gap: 0;
      min-height: calc(100vh - 5rem);
    }
    @media (max-width: 800px) {
      .layout { grid-template-columns: 1fr; }
      nav { border-right: none; border-bottom: 1px solid #24304722; }
    }
    nav {
      padding: 1rem;
      background: var(--card);
      border-right: 1px solid #24304718;
    }
    nav button {
      display: block;
      width: 100%;
      text-align: left;
      border: none;
      background: transparent;
      padding: 0.5rem 0.65rem;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.95rem;
      color: var(--ink);
    }
    nav button:hover, nav button[aria-current="page"] {
      background: #4ea8ff22;
    }
    main {
      padding: 1.25rem 1.5rem 2rem;
      max-width: 52rem;
    }
  .card {
      background: var(--card);
      border-radius: 16px;
      padding: 1.25rem 1.35rem;
      box-shadow: 0 4px 0 #24304710;
      margin-bottom: 1rem;
    }
  table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.9rem;
    }
    th, td {
      border-bottom: 1px solid #24304715;
      padding: 0.45rem 0.35rem;
      text-align: left;
      vertical-align: top;
    }
    th { color: var(--muted); font-weight: 600; }
    code { font-size: 0.85em; background: #2430470d; padding: 0.1em 0.35em; border-radius: 4px; }
    .stage { border-left: 4px solid var(--accent); padding-left: 0.75rem; margin: 0.75rem 0; }
    .shot { max-width: 100%; border-radius: 12px; border: 2px solid #24304715; }
    .meta { color: var(--muted); font-size: 0.9rem; }
    #load-err { color: #c0392b; }
  </style>
</head>
<body>
  <header>
    <h1>ShortsKids — Documentação do projeto</h1>
    <p id="subtitle">Carregando bundle…</p>
  </header>
  <div class="layout">
    <nav id="nav" aria-label="Seções"></nav>
    <main id="main">
      <p class="meta" id="load-err" hidden></p>
    </main>
  </div>
  <script>
    const SECTIONS = [
      { id: "conduct", label: "Conduta Playwright" },
      { id: "overview", label: "Visão geral" },
      { id: "routes", label: "Rotas" },
      { id: "api", label: "API" },
      { id: "components", label: "Componentes" },
      { id: "e2e", label: "Fluxos E2E" },
      { id: "guarantees", label: "Garantias" },
      { id: "captures", label: "Capturas" },
    ];

    function el(tag, props, ...children) {
      const n = document.createElement(tag);
      if (props) Object.assign(n, props);
      for (const c of children.flat()) {
        if (c == null) continue;
        n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      }
      return n;
    }

    function table(headers, rows) {
      const t = el("table");
      const thead = el("thead");
      const trh = el("tr", null, ...headers.map((h) => el("th", null, h)));
      thead.appendChild(trh);
      t.appendChild(thead);
      const tb = el("tbody");
      for (const row of rows) {
        tb.appendChild(el("tr", null, ...row.map((cell) => el("td", null, cell))));
      }
      t.appendChild(tb);
      return t;
    }

    function renderConduct(data) {
      const wrap = el("div", { className: "card" });
      wrap.appendChild(el("h2", null, "Conduta (espelho Playwright)"));
      for (const s of data.conduct.stages) {
        const block = el("div", { className: "stage" });
        block.appendChild(el("h3", null, s.order + ". " + s.title));
        block.appendChild(el("p", null, s.description));
        block.appendChild(el("p", { className: "meta" }, "Paralelo: " + s.playwrightParallel + " · " + s.command));
        wrap.appendChild(block);
      }
      return wrap;
    }

    function renderOverview(data) {
      const c = el("div", { className: "card" });
      c.appendChild(el("h2", null, "Visão geral"));
      c.appendChild(el("p", null, "Projeto: " + data.project.name + " v" + data.project.version));
      c.appendChild(
        el(
          "p",
          null,
          data.scan.routes.length + " rotas · " +
            data.scan.api.length + " APIs · " +
            data.scan.components.length + " componentes · " +
            data.e2e.totals.tests + " testes E2E",
        ),
      );
      return c;
    }

    const renderers = {
      conduct: (d) => renderConduct(d),
      overview: (d) => renderOverview(d),
      routes: (d) => {
        const c = el("div", { className: "card" });
        c.appendChild(el("h2", null, "Rotas"));
        c.appendChild(
          table(
            ["Rota", "Arquivo"],
            d.scan.routes.map((r) => [r.path, r.file]),
          ),
        );
        return c;
      },
      api: (d) => {
        const c = el("div", { className: "card" });
        c.appendChild(el("h2", null, "API"));
        c.appendChild(
          table(
            ["Métodos", "Rota", "Arquivo"],
            d.scan.api.map((a) => [(a.methods || []).join(", "), a.path, a.file]),
          ),
        );
        return c;
      },
      components: (d) => {
        const c = el("div", { className: "card" });
        c.appendChild(el("h2", null, "Componentes"));
        c.appendChild(
          table(
            ["Nome", "Arquivo"],
            d.scan.components.map((x) => [x.name, x.file]),
          ),
        );
        return c;
      },
      e2e: (d) => {
        const c = el("div", { className: "card" });
        c.appendChild(el("h2", null, "Fluxos E2E"));
        for (const f of d.e2e.files) {
          c.appendChild(el("h3", null, f.describes[0] || f.file));
          c.appendChild(el("p", { className: "meta" }, "e2e/" + f.file));
          const ul = el("ul");
          for (const t of f.tests) ul.appendChild(el("li", null, t));
          c.appendChild(ul);
        }
        return c;
      },
      guarantees: (d) => {
        const c = el("div", { className: "card" });
        c.appendChild(el("h2", null, "Garantias"));
        const rows = [];
        for (const f of d.e2e.files) {
          for (const t of f.tests) rows.push([f.describes[0] || f.file, t, "e2e/" + f.file]);
        }
        c.appendChild(table(["Suíte", "Teste", "Spec"], rows));
        return c;
      },
      captures: (d) => {
        const c = el("div", { className: "card" });
        c.appendChild(el("h2", null, "Capturas"));
        const routes = d.manifest?.routes || [];
        if (!routes.length) {
          c.appendChild(el("p", null, "Execute npm run docs:capture para gerar screenshots."));
          return c;
        }
        for (const r of routes) {
          c.appendChild(el("h3", null, r.title + " (" + r.path + ")"));
          const img = el("img", {
            className: "shot",
            src: "./" + r.screenshot.replace(/^docs\\//, ""),
            alt: r.title,
          });
          c.appendChild(img);
        }
        return c;
      },
    };

    let current = "conduct";
    let bundle = null;

    function show(id) {
      current = id;
      const main = document.getElementById("main");
      main.innerHTML = "";
      main.appendChild(renderers[id](bundle));
      document.querySelectorAll("#nav button").forEach((btn) => {
        btn.setAttribute("aria-current", btn.dataset.id === id ? "page" : "false");
      });
    }

    async function init() {
      const nav = document.getElementById("nav");
      for (const s of SECTIONS) {
        const btn = el("button", { type: "button", dataset: { id: s.id } }, s.label);
        btn.addEventListener("click", () => show(s.id));
        nav.appendChild(btn);
      }
      try {
        const res = await fetch("./generated/docs.json");
        if (!res.ok) throw new Error(res.status + " " + res.statusText);
        bundle = await res.json();
        document.getElementById("subtitle").textContent =
          "Gerado em " + new Date(bundle.meta.generatedAt).toLocaleString("pt-BR");
        show(current);
      } catch (e) {
        const err = document.getElementById("load-err");
        err.hidden = false;
        err.textContent =
          "Não foi possível carregar generated/docs.json. Rode npm run docs:build (e docs:capture para imagens). " + e.message;
      }
    }
    init();
  </script>
</body>
</html>`;
}
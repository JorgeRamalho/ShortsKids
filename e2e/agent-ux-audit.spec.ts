import { expect, test } from "@playwright/test";

/**
 * Auditoria reutilizável por agentes de IA / CI: regras objetivas de UX e a11y.
 */
test.describe("Agent UX audit", () => {
  test("regras em / e /explorar", async ({ page }) => {
    for (const route of ["/", "/explorar", "/curtidos", "/guardados"]) {
      await page.goto(route);
      const report = await page.evaluate(() => {
        const fails: string[] = [];
        const main = document.querySelector("#main-content");
        if (!main) fails.push("sem #main-content");

        document.querySelectorAll("button").forEach((btn) => {
          const rect = btn.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0 && rect.height < 40) {
            fails.push(`botão pequeno: ${btn.textContent?.trim() || btn.outerHTML.slice(0, 40)}`);
          }
        });

        document.querySelectorAll("img").forEach((img) => {
          const alt = img.getAttribute("alt");
          const hidden = img.getAttribute("aria-hidden") === "true";
          if (!hidden && alt === null) {
            fails.push("img sem alt e sem aria-hidden");
          }
        });

        return { fails, route: location.pathname };
      });
      expect(report.fails, `falhas em ${route}: ${report.fails.join("; ")}`).toEqual([]);
    }
  });
});
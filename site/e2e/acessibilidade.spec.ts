import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { allPaths } from "./util";

// WCAG 2.1 A e AA com o axe, nas duas páginas e nos três idiomas. Com «reduzir movimento»: o axe
// mede a cor no instante da chamada, e um texto a meio da animação de entrada daria um falso erro de
// contraste; assim tudo está no estado final. Densidade 1×: bem mais leve e a disposição é a mesma.
test.use({ reducedMotion: "reduce", deviceScaleFactor: 1 });
test.describe.configure({ timeout: 120_000 });

for (const path of [...allPaths, "/pt-br/nao-existe/"]) {
  test(`sem violações WCAG A/AA: ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const found = result.violations.map(
      (v) => `${v.id} (${v.nodes.length}): ${v.nodes[0]?.target.join(" ")}`,
    );
    expect(found).toEqual([]);
  });
}

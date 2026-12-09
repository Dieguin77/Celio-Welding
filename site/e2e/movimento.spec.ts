import { expect, test } from "@playwright/test";
import { PAGES } from "./util";

// «Reduzir movimento»: nenhuma animação roda, a linha de solda aparece completa e sem o ponto de arco,
// a rolagem suave (Lenis) não liga e o trilho de Projetos vira uma lista normal.
test.describe("com movimento reduzido", () => {
  test.use({ reducedMotion: "reduce" });

  test("início: nenhuma animação, linha pronta, sem Lenis", async ({ page, isMobile }) => {
    await page.goto(PAGES["pt-br"].home);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    const running = await page.evaluate(() =>
      document
        .getAnimations()
        .filter(
          (a) => a.playState === "running" && (a.effect as KeyframeEffect)?.target?.isConnected,
        )
        .map((a) => (a as CSSAnimation).animationName ?? "transição"),
    );
    expect(running).toEqual([]);
    await expect(page.locator(".weld")).toHaveAttribute("data-state", "done");
    await expect(page.locator(".weld path")).toHaveCount(1);
    await expect(page.locator(".weld__arc")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.classList.contains("lenis"))).toBe(
      false,
    );
    // o título está inteiro, sem máscara a escondê-lo
    const h1 = await page.locator("h1").boundingBox();
    expect(h1!.height).toBeGreaterThan(40);
    void isMobile;
  });

  test("projetos: o trilho vira lista, sem transformação", async ({ page, isMobile }) => {
    test.skip(isMobile, "no celular já é lista");
    await page.goto(PAGES["pt-br"].projects);
    const info = await page.evaluate(() => ({
      transform: getComputedStyle(document.querySelector(".rail__track")!).transform,
      sticky: getComputedStyle(document.querySelector(".rail__sticky")!).position,
    }));
    expect(info.transform).toBe("none");
    expect(info.sticky).not.toBe("sticky");
  });
});

test.describe("com movimento normal", () => {
  test("a solda se desenha uma vez por visita: na segunda página já aparece pronta", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "a verificação é a mesma nos dois");
    await page.goto(PAGES["pt-br"].home);
    await expect(page.locator(".weld")).toHaveAttribute("data-state", "draw");
    await expect(page.locator(".weld")).toHaveAttribute("data-state", "done", { timeout: 6000 });
    await expect(page.locator(".weld__arc")).toHaveCount(0);
    expect(await page.evaluate(() => sessionStorage.getItem("crwelding-weld-played"))).toBe("1");
    await page.reload();
    await expect(page.locator(".weld")).toHaveAttribute("data-state", "done");
  });

  test("a linha termina no botão de orçamento do topo", async ({ page }) => {
    await page.goto(PAGES["pt-br"].home);
    await expect(page.locator(".weld")).toHaveAttribute("data-state", "done", { timeout: 6000 });
    const end = await page.evaluate(() => {
      const d = document.querySelector(".weld path")!.getAttribute("d")!;
      const m = d.match(/H ([\d.]+)$/);
      const btn = document.querySelector("[data-weld-end]")!.getBoundingClientRect();
      return { x: Number(m![1]), btnLeft: btn.left };
    });
    expect(Math.abs(end.x - end.btnLeft)).toBeLessThan(1);
  });
});

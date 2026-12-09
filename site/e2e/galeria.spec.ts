import { expect, test } from "@playwright/test";
import { PAGES } from "./util";

// Lightbox de Projetos (<dialog> modal): abre ao clicar numa foto, setas e deslizar trocam de foto,
// Esc fecha e devolve o foco ao botão da foto, a página não rola por baixo.
const path = PAGES["pt-br"].projects;
const total = 12; // 10 no trilho + 2 detalhes

test("abre, navega com o teclado e fecha com Esc devolvendo o foco", async ({ page }) => {
  await page.goto(path);
  const dialog = page.locator("dialog.lb");
  await expect(dialog).toHaveCount(0);
  const first = page.locator(".rail__card button").first();
  await first.scrollIntoViewIfNeeded();
  await first.click();
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".lb__bar span")).toHaveText(`1 / ${total}`);
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");

  await page.keyboard.press("ArrowRight");
  await expect(dialog.locator(".lb__bar span")).toHaveText(`2 / ${total}`);
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft"); // dá a volta: da primeira para a última
  await expect(dialog.locator(".lb__bar span")).toHaveText(`${total} / ${total}`);

  // a legenda e o texto alternativo acompanham a foto
  await expect(dialog.locator(".lb__cap")).not.toBeEmpty();
  await expect(dialog.locator("img")).toHaveAttribute("alt", /.{20,}/);

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  await expect(first).toBeFocused();
});

test("o Tab não sai do diálogo", async ({ page }) => {
  await page.goto(path);
  const first = page.locator(".rail__card button").first();
  await first.scrollIntoViewIfNeeded();
  await first.click();
  await expect(page.locator("dialog.lb")).toBeVisible();
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest("dialog.lb"))).toBe(true);
  }
});

test("clicar fora da foto fecha", async ({ page }) => {
  await page.goto(path);
  const first = page.locator(".rail__card button").first();
  await first.scrollIntoViewIfNeeded();
  await first.click();
  await page.locator(".lb__stage").click({ position: { x: 3, y: 3 } });
  await expect(page.locator("dialog.lb")).toHaveCount(0);
});

test("os detalhes verticais também abrem o lightbox, na posição certa", async ({ page }) => {
  await page.goto(path);
  const detail = page.locator(".details button").first();
  await detail.scrollIntoViewIfNeeded();
  await detail.click();
  await expect(page.locator(".lb__bar span")).toHaveText(`11 / ${total}`);
});

test("deslizar troca de foto (toque)", async ({ page, isMobile }) => {
  test.skip(!isMobile, "gesto de toque");
  await page.goto(path);
  const first = page.locator(".rail__card button").first();
  await first.scrollIntoViewIfNeeded();
  await first.click();
  const box = (await page.locator("dialog.lb").boundingBox())!;
  const y = box.y + box.height / 2;
  await page.evaluate(
    ({ x1, x2, y }) => {
      const el = document.querySelector("dialog.lb")!;
      const t = (type: string, x: number) =>
        el.dispatchEvent(
          new TouchEvent(type, {
            bubbles: true,
            touches:
              type === "touchend"
                ? []
                : [new Touch({ identifier: 1, target: el, clientX: x, clientY: y })],
            changedTouches: [new Touch({ identifier: 1, target: el, clientX: x, clientY: y })],
          }),
        );
      t("touchstart", x1);
      t("touchend", x2);
    },
    { x1: box.x + 300, x2: box.x + 100, y },
  );
  await expect(page.locator(".lb__bar span")).toHaveText(`2 / ${total}`);
});

import { expect, test } from "@playwright/test";
import { PAGES } from "./util";

test("o seletor de idioma mantém a página (Projetos → Projects → Projecten)", async ({
  page,
  isMobile,
}) => {
  await page.goto(PAGES["pt-br"].projects);
  if (isMobile) await page.getByRole("button", { name: "Abrir o menu" }).click();
  const list = page.getByRole("list", { name: "Idioma" }).first();
  await list.getByRole("link", { name: /EN/ }).click();
  await expect(page).toHaveURL(/\/en\/projects\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  if (isMobile) await page.getByRole("button", { name: "Open the menu" }).click();
  await page
    .getByRole("list", { name: "Language" })
    .first()
    .getByRole("link", { name: /NL/ })
    .click();
  await expect(page).toHaveURL(/\/nl\/projecten\/$/);
  // a escolha fica guardada para a próxima entrada por "/"
  expect(await page.evaluate(() => localStorage.getItem("crwelding-lang"))).toBe("nl");
});

test("«Pedir orçamento» leva ao contato do rodapé", async ({ page, isMobile }) => {
  await page.goto(PAGES["pt-br"].home);
  await page.locator("[data-weld-end]").click();
  await expect(page.locator("#contato")).toBeInViewport({ timeout: 5000 });
  void isMobile;
});

test("o menu do celular abre, prende o foco, fecha com Esc e devolve o foco", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "só celular");
  await page.goto(PAGES["pt-br"].home);
  const burger = page.getByRole("button", { name: "Abrir o menu" });
  await burger.click();
  const menu = page.locator("#menu-mobile");
  await expect(menu).toBeVisible();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
  // o resto da página fica inerte
  await expect(page.locator("main")).toHaveAttribute("inert", "");
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest("header"))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Abrir o menu" })).toBeFocused();
  await expect(page.locator("main")).not.toHaveAttribute("inert", "");
});

test("no computador não há botão de menu; no celular não há o menu de links", async ({
  page,
  isMobile,
}) => {
  await page.goto(PAGES["pt-br"].home);
  await expect(page.locator(".burger")).toBeVisible({ visible: isMobile });
  await expect(page.locator(".nav-desktop")).toBeVisible({ visible: !isMobile });
});

test("o cabeçalho fica sólido depois de rolar", async ({ page }) => {
  await page.goto(PAGES["pt-br"].home);
  await expect(page.locator("header.site-header")).toHaveAttribute("data-solid", "false");
  await page.evaluate(() => scrollTo(0, 400));
  await expect(page.locator("header.site-header")).toHaveAttribute("data-solid", "true");
});

test("o link «pular para o conteúdo» é o primeiro foco", async ({ page }) => {
  await page.goto(PAGES["en"].home);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
});

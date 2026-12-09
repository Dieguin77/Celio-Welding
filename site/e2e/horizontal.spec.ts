import { expect, test } from "@playwright/test";
import { PAGES } from "./util";

// Trilho de Projetos: no computador (com mouse) a seção fica fixa e as fotos deslizam na horizontal
// enquanto a página rola; no celular é uma lista normal, em coluna, sem transformação.
const path = PAGES["pt-br"].projects;

test("computador: o trilho anda na horizontal com a rolagem e termina com a última foto inteira", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "só computador");
  await page.goto(path);
  const g = await page.evaluate(() => {
    const r = document.querySelector<HTMLElement>(".rail")!;
    const t = document.querySelector<HTMLElement>(".rail__track")!;
    return {
      top: r.getBoundingClientRect().top + scrollY,
      h: r.offsetHeight,
      ih: innerHeight,
      travel: t.offsetWidth - document.documentElement.clientWidth,
    };
  });
  // a altura da seção é calculada no CSS: o curso do trilho tem de caber nela
  expect(Math.abs(g.h - g.ih - g.travel)).toBeLessThanOrEqual(1);

  const tx = () =>
    page.evaluate(() => {
      const m = new DOMMatrixReadOnly(
        getComputedStyle(document.querySelector(".rail__track")!).transform,
      );
      return m.m41;
    });
  await page.evaluate((y) => scrollTo(0, y), g.top);
  await page.waitForTimeout(300);
  expect(await tx()).toBeCloseTo(0, 0);
  await page.evaluate((y) => scrollTo(0, y), g.top + g.travel / 2);
  await page.waitForTimeout(300);
  expect(await tx()).toBeLessThan(-g.travel / 2 + 5);
  expect(await tx()).toBeGreaterThan(-g.travel / 2 - 5);
  await page.evaluate((y) => scrollTo(0, y), g.top + g.travel);
  await page.waitForTimeout(300);
  expect(await tx()).toBeCloseTo(-g.travel, 0);
  // última foto inteira dentro da tela
  const last = await page.locator(".rail__card").last().boundingBox();
  expect(last!.x).toBeGreaterThanOrEqual(0);
  expect(last!.x + last!.width).toBeLessThanOrEqual(1440);
});

test("celular: lista em coluna, sem transformação nem seção fixa", async ({ page, isMobile }) => {
  test.skip(!isMobile, "só celular");
  await page.goto(path);
  const info = await page.evaluate(() => {
    const t = document.querySelector<HTMLElement>(".rail__track")!;
    const cards = [...t.children].map((c) => c.getBoundingClientRect());
    return {
      transform: getComputedStyle(t).transform,
      sticky: getComputedStyle(document.querySelector(".rail__sticky")!).position,
      sameColumn: cards.every((c) => Math.abs(c.left - cards[0].left) < 1),
      fits: cards.every((c) => c.right <= innerWidth + 0.5),
    };
  });
  expect(info.transform).toBe("none");
  expect(info.sticky).not.toBe("sticky");
  expect(info.sameColumn).toBe(true);
  expect(info.fits).toBe(true);
});

test("teclado: dar foco a uma foto fora da tela rola a página até ela", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "só computador");
  await page.goto(path);
  const fifth = page.locator(".rail__card button").nth(4);
  await page.evaluate(() => {
    const r = document.querySelector(".rail")!.getBoundingClientRect().top + scrollY;
    scrollTo(0, r);
  });
  await page.waitForTimeout(300);
  await fifth.focus();
  await page.waitForTimeout(1500); // a rolagem suave termina
  const box = await fifth.boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(-1);
  expect(box!.x + box!.width).toBeLessThanOrEqual(1441);
});

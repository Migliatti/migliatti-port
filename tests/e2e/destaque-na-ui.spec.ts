import { expect, test } from "@playwright/test";

// ADR 0012: o âmbar da sonda é o destaque da UI (ação primária, foco, hover de
// link e item ativo da barra); texto corrido segue neutro.
const AMBAR = "rgb(255, 176, 46)";
const SOBRE_AMBAR = "rgb(13, 16, 22)";

for (const path of ["/pt", "/en"]) {
  test.describe(`destaque na UI ${path}`, () => {
    test("o sublinhado dos links vira âmbar no hover", async ({ page }) => {
      await page.goto(path);
      const link = page
        .locator('[data-projeto="relogio-do-lead"]')
        .getByRole("link", { name: /Reposit|Repository/ });
      await link.scrollIntoViewIfNeeded();
      await expect(link).not.toHaveCSS("text-decoration-color", AMBAR);
      await link.hover();
      await expect(link).toHaveCSS("text-decoration-color", AMBAR);
    });

    test("o foco por teclado é um contorno âmbar", async ({ page }) => {
      await page.goto(path);
      await page.keyboard.press("Tab");
      await page.keyboard.press("Tab");
      const foco = page.locator(":focus-visible");
      await expect(foco).toHaveCount(1);
      await expect(foco).toHaveCSS("outline-color", AMBAR);
    });

    test("a âncora da seção atual na barra é âmbar, com um traço", async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(path);
      const barra = page.locator("header.barra-fixa");
      await barra.locator('nav a[href="#destaques"]').click();
      const atual = barra.locator('a[aria-current="location"]');
      await expect(atual).toHaveCount(1);
      await expect(atual).toHaveCSS("color", AMBAR);
      await expect(atual).toHaveCSS("border-bottom-color", AMBAR);
    });

    test("o botão primário é âmbar e o secundário é neutro", async ({ page }) => {
      await page.goto(path);
      const primario = page.locator("a.botao-primario").first();
      await expect(primario).toHaveCSS("background-color", AMBAR);
      await expect(primario).toHaveCSS("color", SOBRE_AMBAR);
      const secundario = page.locator("a.botao-secundario").first();
      await expect(secundario).toHaveCSS("color", "rgb(226, 231, 234)");
      await expect(secundario).not.toHaveCSS("background-color", AMBAR);
    });
  });
}

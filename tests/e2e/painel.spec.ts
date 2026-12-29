import { expect, test } from "@playwright/test";

// Painel de bordo (ADR 0012): listas em linhas separadas por fio, sem cartão,
// canto arredondado, sombra nem degradê. Lido do estilo computado.
for (const path of ["/pt", "/en", "/pt/projetos/labreserve", "/pt/projetos/grimoire"]) {
  test(`${path}: nada arredondado, sombreado nem em degradê fora da Hero`, async ({ page }) => {
    await page.goto(path);
    const foraDaRegra = await page
      .locator("header.barra-fixa *, .secao, .secao *, .estudo-hero *, .estudo-proximos *, footer *")
      .evaluateAll((els) =>
        els
          .filter((el) => {
            const css = getComputedStyle(el);
            return (
              parseFloat(css.borderTopLeftRadius) > 0 ||
              css.boxShadow !== "none" ||
              css.backgroundImage.includes("gradient")
            );
          })
          .map((el) => `${el.tagName}.${el.getAttribute("class")}`),
      );
    expect(foraDaRegra).toEqual([]);
  });
}

for (const path of ["/pt", "/en"]) {
  test(`home ${path}: estudos de caso, cargo anterior e formação são linhas com dois lados`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path);
    const linhas = page.locator(".registro");
    // 3 destaques em linha (a triagem tem formato próprio), o cargo anterior e a formação (ADR 0013).
    await expect(linhas).toHaveCount(5);
    const medidas = await linhas.evaluateAll((els) =>
      els.map((el) => {
        const [a, b] = [...el.children].map((c) => c.getBoundingClientRect());
        const css = getComputedStyle(el);
        return {
          fio: css.borderBottomWidth,
          lateral: css.borderLeftWidth,
          fundo: css.backgroundColor,
          filhos: el.children.length,
          ladoALado: b.left >= a.right && Math.abs(a.top - b.top) < 1,
        };
      }),
    );
    for (const m of medidas) {
      expect(m).toEqual({
        fio: "1px",
        lateral: "0px",
        fundo: "rgba(0, 0, 0, 0)",
        filhos: 2,
        ladoALado: true,
      });
    }
  });
}

test("estudo de caso: os outros estudos são linhas inteiras clicáveis", async ({ page }) => {
  await page.goto("/pt/projetos/labreserve");
  const linhas = page.locator('[data-testid="outros-estudos"] .estudo-proximo');
  await expect(linhas).toHaveCount(4);
  const nome = linhas.first().locator(".estudo-proximo-titulo");
  await linhas.first().hover();
  await expect(nome).toHaveCSS("color", "rgb(255, 176, 46)");
});

import { expect, test, type Page } from "@playwright/test";

// Abertura em terminal (docs/adr/0011-abertura-em-terminal.md): a rolagem monta
// a sonda, e o texto nunca depende do desenho.
const MARCA = "sonda-terminal"; // components/hero/sonda.ts

const sonda = (page: Page) => page.getByTestId("hero-sonda");
const altura = (page: Page) => page.locator(".hero").evaluate((el) => el.getBoundingClientRect().height);
const rolar = (page: Page, telas: number) =>
  page.evaluate((t) => window.scrollTo({ top: t * window.innerHeight, behavior: "instant" }), telas);
const pecas = (page: Page) =>
  page
    .locator(".hero-pecas > li")
    .evaluateAll((els) => els.map((el) => Number(getComputedStyle(el).opacity)));
/** Fração de pontos claros do canvas: cresce quando o contorno é preenchido. */
const tinta = (page: Page) =>
  page.locator(".hero-tela").evaluate((el: HTMLCanvasElement) => {
    const d = el.getContext("2d")!.getImageData(0, 0, el.width, el.height).data;
    let claros = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i] > 60) claros++;
    return claros / (d.length / 4);
  });

for (const path of ["/pt", "/en"]) {
  test.describe(`sonda da Hero ${path}`, () => {
    test("o desenho fica atrás do texto e fora da leitura; os botões seguem clicáveis", async ({ page }) => {
      await page.goto(path);
      await expect(sonda(page)).toHaveAttribute("data-estado", "carregada");
      await expect(sonda(page)).toHaveAttribute("data-sonda", MARCA);
      await expect(page.locator(".hero-tela")).toHaveAttribute("aria-hidden", "true");
      const acerto = await page.evaluate(() =>
        [document.querySelector("h1")!, ...document.querySelectorAll(".hero a.botao")].map((el) => {
          const r = el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
        }),
      );
      expect(acerto).toEqual([true, true, true]);
    });

    test("a rolagem mostra as peças, preenche a sonda e volta ao mesmo ponto", async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(path);
      await expect(sonda(page)).toHaveAttribute("data-estado", "carregada");
      expect(await altura(page)).toBeCloseTo(3200, 0);
      expect(await pecas(page)).toEqual([0, 0, 0]);

      await rolar(page, 1.35);
      await expect.poll(() => pecas(page)).toEqual([1, 1, 1]);
      const contorno = await tinta(page);

      await rolar(page, 3);
      await expect.poll(() => pecas(page)).toEqual([0, 0, 0]);
      await expect(page.locator(".hero-missao")).toBeInViewport();
      await expect.poll(() => tinta(page)).toBeGreaterThan(contorno * 1.3);

      await rolar(page, 1.35);
      await expect.poll(() => pecas(page)).toEqual([1, 1, 1]);
      await expect.poll(async () => Math.abs((await tinta(page)) - contorno)).toBeLessThan(contorno * 0.02);
    });

    test("não cria rolagem horizontal nem corta o texto", async ({ page }) => {
      for (const [width, height] of [[1440, 900], [768, 1024], [390, 844], [320, 568]]) {
        await page.setViewportSize({ width, height });
        await page.goto(path);
        for (const telas of [0, 1.2, 2.7]) {
          await rolar(page, telas);
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
            `${width}x${height}`,
          ).toBeLessThanOrEqual(0);
        }
        // O quadro recorta o que passa dele: rótulo fora da tela sumiria em silêncio.
        await rolar(page, 1.2);
        await expect
          .poll(() =>
            page
              .locator(".hero-pecas > li")
              .evaluateAll((els) => els.every((el) => el.getBoundingClientRect().right <= window.innerWidth)),
          )
          .toBe(true);
      }
    });
  });
}

test.describe("sonda com movimento reduzido", () => {
  test.use({ reducedMotion: "reduce" });

  for (const [width, height] of [[1280, 800], [390, 844]]) {
    test(`pronta e parada, com os nomes à vista (${width}x${height})`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/pt");
      await page.locator(".hero-pecas").scrollIntoViewIfNeeded();
      await expect(sonda(page)).toHaveAttribute("data-estado", "carregada");
      expect(await altura(page)).toBeLessThan(height * 2.2);
      expect(await pecas(page)).toEqual([1, 1, 1]);
      const quadro = () => page.locator(".hero-tela").evaluate((el: HTMLCanvasElement) => el.toDataURL());
      const antes = await quadro();
      await rolar(page, 0.5);
      await page.waitForTimeout(400);
      expect(await quadro()).toBe(antes);
    });
  }
});

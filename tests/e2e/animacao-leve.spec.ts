import { expect, test, type Page } from "@playwright/test";

// Animação leve (issue #41): chunk da sonda da Hero.
// Regras em docs/adr/0003-editorial-espacial-animejs.md.
//
// Marcas gravadas pelos módulos animados; os nomes dos chunks têm hash, então
// cada chunk é achado pelo conteúdo.
const MARCA_DA_SONDA = "sonda-terminal"; // components/hero/sonda.ts

/** Guarda o corpo de todo chunk JS baixado pela página. */
function registrarChunks(page: Page) {
  const corpos: Promise<string>[] = [];
  page.on("response", (resposta) => {
    const url = resposta.url();
    if (url.includes("/_next/static/chunks/") && /\.js(\?|$)/.test(url)) {
      corpos.push(resposta.text().catch(() => ""));
    }
  });
  return {
    async baixado(marca: string) {
      const textos = await Promise.all(corpos);
      return textos.some((t) => t.includes(marca));
    },
  };
}

test("a home baixa a sonda num chunk próprio", async ({ page }) => {
  const chunks = registrarChunks(page);
  await page.goto("/pt");
  await expect(page.getByTestId("hero-sonda")).toHaveAttribute("data-estado", "carregada");
  await page.waitForLoadState("networkidle");
  expect(await chunks.baixado(MARCA_DA_SONDA)).toBe(true);
});

for (const id of ["grimoire", "labreserve"]) {
  test(`o estudo de caso ${id} não baixa a sonda`, async ({ page }) => {
    const chunks = registrarChunks(page);
    await page.goto(`/pt/projetos/${id}`);
    await page.waitForLoadState("networkidle");
    expect(await chunks.baixado(MARCA_DA_SONDA)).toBe(false);
  });
}

test.describe("ilustrações sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  for (const id of ["grimoire", "labreserve"]) {
    test(`${id}: desenho completo, com rótulo e texto alternativo`, async ({ page }) => {
      await page.goto(`/pt/projetos/${id}`);
      const figuras = page.getByTestId("evidencia-ilustracao");
      await expect(figuras).toHaveCount(2);
      for (const figura of await figuras.all()) {
        await expect(figura.getByTestId("rotulo-ilustracao")).toHaveText("Ilustração");
        const imagem = figura.getByRole("img");
        await expect(imagem).toBeVisible();
        await expect(imagem).not.toBeEmpty();
        expect((await imagem.getAttribute("aria-label"))?.trim()).toBeTruthy();
      }
    });
  }
});

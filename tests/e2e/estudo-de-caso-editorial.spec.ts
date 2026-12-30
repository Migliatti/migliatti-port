import { expect, test } from "@playwright/test";
import { abrirMenu, expectBarraFaixa, expectBarraSemTransbordo, LARGURAS } from "./barra-util";

// Estudo de caso no layout editorial (issue #37): mesma barra fixa da home,
// seções com o título em cima do conteúdo, sem rolagem horizontal em 320px e 390px.

const projetos = [
  "labreserve",
  "grimoire",
  "n8n-support-triage",
  "relogio-do-lead",
] as const;

const idiomas = [
  {
    lang: "pt",
    outro: "EN",
    outraLang: "en",
    barra: "Seções",
    idioma: "Idioma",
    voltar: "Voltar para a home",
    ilustracao: "Ilustração",
  },
  {
    lang: "en",
    outro: "PT",
    outraLang: "pt",
    barra: "Sections",
    idioma: "Language",
    voltar: "Back to home",
    ilustracao: "Illustration",
  },
] as const;

for (const idioma of idiomas) {
  for (const id of projetos) {
    const caminho = `/${idioma.lang}/projetos/${id}`;

    test.describe(`Estudo de caso editorial ${caminho}`, () => {
      for (const tema of ["light", "dark"] as const) {
        test(`barra fixa e seções empilhadas no tema ${tema}`, async ({ page }) => {
          await page.emulateMedia({ colorScheme: tema });
          await page.setViewportSize({ width: 1280, height: 800 });
          await page.goto(caminho);

          const barra = page.locator("header.barra-fixa");
          await expect(barra).toBeVisible();
          expect(
            await barra.evaluate((n) => getComputedStyle(n).position),
          ).toBe("fixed");
          await expect(
            barra.getByRole("navigation", { name: idioma.idioma }),
          ).toBeVisible();
          await expect(
            barra.getByRole("link", { name: idioma.voltar }),
          ).toHaveAttribute("href", `/${idioma.lang}`);
          await expect(
            barra.getByRole("link", { name: idioma.outro, exact: true }),
          ).toHaveAttribute("href", `/${idioma.outraLang}/projetos/${id}`);

          // ADR 0014: cada seção ocupa a largura toda, uma abaixo da outra,
          // com o título em cima e o conteúdo embaixo, como na home.
          const [problema, decisoes] = await page.locator("main section.secao")
            .evaluateAll((els) => els.slice(0, 2).map((el) => {
              const caixa = (s: string) => el.querySelector(s)!.getBoundingClientRect();
              const { top, bottom, left, right } = el.getBoundingClientRect();
              return {
                top, bottom, left, right,
                titulo: caixa(":scope > .secao-titulo"),
                conteudo: caixa(":scope > :not(.secao-titulo)"),
              };
            }));
          expect(decisoes.top).toBeGreaterThan(problema.bottom);
          expect(problema.left).toBeCloseTo(decisoes.left, 0);
          expect(problema.right).toBeCloseTo(decisoes.right, 0);
          expect(problema.conteudo.top).toBeGreaterThanOrEqual(problema.titulo.bottom);
          expect(problema.conteudo.left).toBeCloseTo(problema.titulo.left, 0);

          const nav = barra.getByRole("navigation", { name: idioma.barra });
          await expect(nav.getByRole("link")).toHaveCount(5);

          // O título não fica escondido sob a barra fixa.
          const topoDoTitulo = await page
            .locator("h1")
            .evaluate((n) => n.getBoundingClientRect().top);
          const alturaDaBarra = await barra.evaluate(
            (n) => n.getBoundingClientRect().bottom,
          );
          expect(topoDoTitulo).toBeGreaterThanOrEqual(alturaDaBarra);
          await expectBarraFaixa(page);

          // A barra continua no topo depois de rolar até o fim.
          await page.evaluate(() =>
            window.scrollTo(0, document.documentElement.scrollHeight),
          );
          await expectBarraFaixa(page);

          // De volta ao topo, nenhuma seção fica marcada.
          await expect(nav.locator('[aria-current="location"]')).toHaveCount(1);
          await page.evaluate(() => window.scrollTo(0, 0));
          await expect(nav.locator('[aria-current="location"]')).toHaveCount(0);
        });
      }

      for (const largura of LARGURAS) {
        test(`barra sem transbordo nem item cortado em ${largura}px`, async ({
          page,
        }) => {
          await page.setViewportSize({ width: largura, height: 800 });
          await page.goto(caminho);
          await page.evaluate(() => document.fonts.ready);
          await expectBarraSemTransbordo(page, 5);
          await expectBarraFaixa(page);
          const voltar = page.getByTestId("link-voltar");
          await expect(voltar).toBeVisible();
        });
      }

      test("em 320px e 390px não há rolagem horizontal, com a fonte pronta", async ({
        page,
      }) => {
        for (const width of [320, 390]) {
          await page.setViewportSize({ width, height: 700 });
          await page.goto(caminho);
          await page.evaluate(() => document.fonts.ready);
          const estoura = await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth,
          );
          expect(estoura).toBe(false);
        }
        await abrirMenu(page);
        await expect(
          page
            .locator("header.barra-fixa")
            .getByRole("navigation", { name: idioma.idioma }),
        ).toBeVisible();
      });
    });
  }

  test(`ilustrações do labreserve mantêm rótulo e texto alternativo /${idioma.lang}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(`/${idioma.lang}/projetos/labreserve`);
    const figuras = page.getByTestId("evidencia-ilustracao");
    await expect(figuras).toHaveCount(2);
    for (const figura of await figuras.all()) {
      await expect(figura.getByTestId("rotulo-ilustracao")).toHaveText(
        idioma.ilustracao,
      );
      const imagem = figura.getByRole("img");
      expect((await imagem.getAttribute("aria-label"))?.trim()).toBeTruthy();
      const larguras = await imagem.evaluate((img) => ({
        imagem: img.getBoundingClientRect().right,
        janela: window.innerWidth,
      }));
      expect(larguras.imagem).toBeLessThanOrEqual(larguras.janela);
    }
  });
}

test.describe("Estudo de caso sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("texto legível e barra com âncoras", async ({ page }) => {
    await page.goto("/pt/projetos/labreserve");
    await expect(page.locator("h1")).toBeVisible();
    const opacidade = await page
      .locator("h1")
      .evaluate((n) => Number(getComputedStyle(n).opacity));
    expect(opacidade).toBeGreaterThanOrEqual(0.7);
    await expect(
      page
        .locator("header.barra-fixa")
        .getByRole("navigation", { name: "Seções" })
        .getByRole("link"),
    ).not.toHaveCount(0);
  });
});

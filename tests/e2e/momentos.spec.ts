import { readdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

// Momentos da home (ADR 0008, docs/redesign/PLANO.md): counter-rolls em "Em
// números" e o índice dos Projetos em destaque (que substituiu os capítulos
// fixados). Os valores esperados são contados direto de content/, como o build faz.

type ProjetoJson = { tipo: string; repositorio?: string; stack: string[] };
const projetos: ProjetoJson[] = readdirSync("content/projetos", { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => JSON.parse(readFileSync(`content/projetos/${d.name}/projeto.json`, "utf8")));
const ESPERADO: Record<string, string> = {
  estudos: String(projetos.filter((p) => p.tipo === "destaque").length),
  tecnologias: String(new Set(projetos.flatMap((p) => p.stack)).size),
};

/** Lê o número como aparece na tela: o primeiro dígito de cada faixa (repouso). */
async function numeroNaTela(page: Page, chave: string) {
  return page.locator(`[data-numero="${chave}"] .contador`).evaluate((el) => {
    const faixas = [...el.querySelectorAll(".contador-faixa")];
    if (faixas.length === 0) return el.textContent!.trim();
    return faixas
      .map((f) => {
        const passo = f.getBoundingClientRect().top - f.parentElement!.getBoundingClientRect().top;
        const altura = (f.firstElementChild as HTMLElement).getBoundingClientRect().height;
        return f.children[Math.round(-passo / altura)].textContent;
      })
      .join("");
  });
}

for (const path of ["/pt", "/en"]) {
  test.describe(`índice dos Projetos em destaque ${path}`, () => {
    test("em tela larga o painel segue a linha sob hover e foco", async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(path);
      const painel = page.locator(".indice-painel");
      await expect(painel).toBeVisible();
      await expect(painel).toHaveCSS("position", "sticky");
      const opacidade = (id: string) =>
        page.getByTestId(`previa-${id}`).evaluate((n) => Number(getComputedStyle(n).opacity));

      // O primeiro projeto já vem selecionado.
      await expect(page.getByTestId("projeto-card-labreserve")).toHaveAttribute("data-selecionado", "");
      await expect.poll(() => opacidade("labreserve")).toBe(1);
      await expect.poll(() => opacidade("grimoire")).toBe(0);

      await page.getByTestId("projeto-card-grimoire").getByRole("link").hover();
      await expect(page.getByTestId("projeto-card-grimoire")).toHaveAttribute("data-selecionado", "");
      await expect.poll(() => opacidade("grimoire")).toBe(1);
      await expect.poll(() => opacidade("labreserve")).toBe(0);

      // Pelo teclado também: o foco seleciona a linha.
      await page.getByTestId("projeto-card-backend-challenge").getByRole("link").focus();
      await expect(page.getByTestId("projeto-card-backend-challenge")).toHaveAttribute(
        "data-selecionado",
        "",
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
      ).toBe(false);
    });

    test("no celular (390) não há painel: a Evidência vem sob cada linha, sem rolagem horizontal", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(path);
      await expect(page.locator(".indice-painel")).toBeHidden();
      await expect(
        page.getByTestId("projeto-card-labreserve").locator(".indice-inline figure"),
      ).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
      ).toBe(false);
    });
  });

  test.describe(`índice dos Projetos em destaque ${path} com movimento reduzido`, () => {
    test.use({ reducedMotion: "reduce" });

    test("nada se fixa nem se move: as linhas ficam em fila, uma abaixo da outra", async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(path);
      const caixas = await page
        .locator('[data-testid^="projeto-card-"]')
        .evaluateAll((els) =>
          els.map((el) => {
            const r = el.getBoundingClientRect();
            return { top: r.top, bottom: r.bottom, posicao: getComputedStyle(el).position };
          }),
        );
      expect(caixas).toHaveLength(3);
      for (const c of caixas) expect(c.posicao).not.toBe("sticky");
      expect(caixas[1].top).toBeGreaterThanOrEqual(caixas[0].bottom - 1);
      expect(caixas[2].top).toBeGreaterThanOrEqual(caixas[1].bottom - 1);
    });
  });

  test.describe(`índice dos Projetos em destaque ${path} sem JavaScript`, () => {
    test.use({ javaScriptEnabled: false });

    test("todas as linhas levam ao estudo e a Evidência do primeiro está no painel", async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(path);
      for (const id of ["labreserve", "grimoire", "backend-challenge"]) {
        const linha = page.getByTestId(`projeto-card-${id}`);
        await expect(linha).toBeVisible();
        await expect(linha.locator(`a[href$="/projetos/${id}"]`)).toBeVisible();
        // Sem Evidência visual própria, o painel do projeto fica vazio: o código fica no estudo.
        await expect(page.getByTestId(`previa-${id}`).locator("figure")).toHaveCount(
          id === "backend-challenge" ? 0 : 1,
        );
      }
      await expect(page.getByTestId("previa-labreserve").locator("figure")).toBeVisible();
    });
  });

  test.describe(`counter-rolls ${path}`, () => {
    test("os dígitos rolam uma vez e param no número contado do conteúdo", async ({ page }) => {
      await page.goto(path);
      const secao = page.getByTestId("numeros");
      await expect(secao).toHaveAttribute("data-moment", "counter-rolls");
      await expect(secao.locator("[data-numero]")).toHaveCount(2);
      const contador = secao.locator('[data-numero="tecnologias"] .contador');
      await expect(contador).toHaveAttribute("data-estado", "pronto");
      // Antes de entrar na tela já mostra o valor final, nunca zeros.
      expect(await numeroNaTela(page, "tecnologias")).toBe(ESPERADO.tecnologias);

      await secao.scrollIntoViewIfNeeded();
      for (const chave of Object.keys(ESPERADO)) {
        const c = secao.locator(`[data-numero="${chave}"] .contador`);
        await expect(c).toHaveAttribute("data-estado", "rolou", { timeout: 8000 });
        expect(await numeroNaTela(page, chave), chave).toBe(ESPERADO[chave]);
        // O leitor de tela lê o número final.
        await expect(c.locator(".sr-only")).toHaveText(ESPERADO[chave]);
        expect(await c.evaluate((n) => n.getAnimations({ subtree: true }).length)).toBe(0);
      }
    });
  });

  test.describe(`counter-rolls ${path} com movimento reduzido`, () => {
    test.use({ reducedMotion: "reduce" });

    test("o número final aparece direto, sem colunas nem animação", async ({ page }) => {
      await page.goto(path);
      const secao = page.getByTestId("numeros");
      await secao.scrollIntoViewIfNeeded();
      for (const [chave, valor] of Object.entries(ESPERADO)) {
        const c = secao.locator(`[data-numero="${chave}"] .contador`);
        await expect(c).toHaveAttribute("data-estado", "parado");
        await expect(c).toHaveText(valor);
        await expect(c.locator(".contador-faixa")).toHaveCount(0);
      }
    });
  });

  test.describe(`counter-rolls ${path} sem JavaScript`, () => {
    test.use({ javaScriptEnabled: false });

    test("os números estão no HTML com o valor final", async ({ page }) => {
      await page.goto(path);
      for (const [chave, valor] of Object.entries(ESPERADO)) {
        await expect(
          page.locator(`[data-numero="${chave}"] .contador`),
        ).toHaveText(valor);
      }
    });
  });
}

test.describe("Hero", () => {
  for (const path of ["/pt", "/en"]) {
    test(`entrada única e fato verificável ${path}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("section.hero")).toHaveAttribute("data-enter");
      const repositorios = projetos.filter((p) => p.repositorio).length;
      await expect(page.getByTestId("fato-da-hero")).toContainText(String(repositorios));
    });
  }
});

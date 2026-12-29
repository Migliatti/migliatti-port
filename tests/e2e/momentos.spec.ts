import { readdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

// Projetos em destaque e o momento da home (ADR 0008, docs/redesign/PLANO.md): counter-rolls em
// "Em números". Os valores esperados
// são contados direto de content/, como o build faz.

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
  test.describe(`projetos em destaque ${path} sem JavaScript`, () => {
    test.use({ javaScriptEnabled: false });

    test("todos aparecem, um abaixo do outro, com a evidência e as ações", async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(path);
      let fim = 0;
      for (const id of ["labreserve", "grimoire", "backend-challenge"]) {
        const projeto = page.getByTestId(`projeto-card-${id}`);
        await expect(projeto).toBeVisible();
        await expect(projeto.locator('[data-slot="evidencia"] figure')).toHaveCount(1);
        await expect(projeto.locator(`a[href$="/projetos/${id}"]`)).toBeVisible();
        const caixa = (await projeto.boundingBox())!;
        expect(caixa.y).toBeGreaterThanOrEqual(fim);
        fim = caixa.y + caixa.height;
      }
      // Sem Evidência visual própria, mostra um trecho real do repositório.
      await expect(
        page.getByTestId("projeto-card-backend-challenge").locator("pre"),
      ).toContainText("lockWallet");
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

import { expect, test } from "@playwright/test";

const homes = [
  {
    path: "/pt",
    htmlLang: "pt-BR",
    title:
      "Gabriel Migliatti | Automação de processos com IA, com base em suporte e implantação de TI",
    posicionamento:
      "Automação de processos com IA, com base em suporte e implantação de TI",
    busca: "Busco estágio ou vaga júnior em automação e operações com IA. Remoto ou híbrido em São Paulo.",
    missao: "A máquina repete. Eu confiro.",
    semIA: "Esta versão usa regras simples, sem IA.",
    selectorLabel: "Idioma",
    current: "PT",
    repositorio: "Repositório",
    emDesenvolvimento: "em desenvolvimento",
    other: { label: "EN", path: "/en" },
  },
  {
    path: "/en",
    htmlLang: "en",
    title:
      "Gabriel Migliatti | Process automation with AI, built on IT support and implementation work",
    posicionamento:
      "Process automation with AI, built on IT support and implementation work",
    busca: "Looking for an internship or junior role in automation and AI operations. Remote or hybrid in São Paulo.",
    missao: "The machine repeats. I check.",
    semIA: "This version uses simple rules, no AI.",
    selectorLabel: "Language",
    current: "EN",
    repositorio: "Repository",
    emDesenvolvimento: "in development",
    other: { label: "PT", path: "/pt" },
  },
] as const;

for (const home of homes) {
  test.describe(`home ${home.path}`, () => {
    test("mostra o Posicionamento no idioma certo", async ({ page }) => {
      await page.goto(home.path);

      await expect(page).toHaveTitle(home.title);
      await expect(page.locator("html")).toHaveAttribute("lang", home.htmlLang);
      await expect(page.getByTestId("posicionamento")).toHaveText(
        home.posicionamento,
      );
      await expect(page.getByTestId("busca-da-hero")).toHaveText(home.busca);
      await expect(page.locator(".hero-missao")).toHaveText(home.missao);
    });

    test("a triagem avisa que não usa IA e leva ao Estudo de caso", async ({ page }) => {
      await page.goto(home.path);
      const triagem = page.getByTestId("triagem");
      await expect(triagem).toContainText(home.semIA);
      await triagem.locator(`a[href="${home.path}/projetos/n8n-support-triage"]`).click();
      await expect(page).toHaveURL(`${home.path}/projetos/n8n-support-triage`);
      await expect(page.locator(".estudo-hero")).toContainText(home.semIA);
    });

    test("lista a triagem e os 3 Outros projetos com links, sem Demo", async ({ page }) => {
      await page.goto(home.path);

      const itens = page.getByTestId("outro-projeto");
      await expect(itens).toHaveCount(3);

      await expect(page.locator('[data-projeto="sciencily"]')).toHaveCount(0);
      await expect(page.getByTestId("em-desenvolvimento")).toHaveCount(0);

      for (const id of [
        "n8n-support-triage",
        "labreserve",
        "qa-playwright-demo",
        "atendimento-sp156-dados",
      ]) {
        const item = page.locator(`[data-projeto="${id}"]`);
        await expect(
          item.getByRole("link", { name: home.repositorio }),
        ).toHaveAttribute("href", `https://github.com/Migliatti/${id}`);
        await expect(item.getByRole("link", { name: "Demo" })).toHaveCount(0);
      }
    });

    test("a rota removida do Sciencily retorna 404", async ({ page }) => {
      const resposta = await page.goto(`${home.path}/projetos/sciencily`);
      expect(resposta?.status()).toBe(404);
    });

    test("Outro projeto sem Estudo de caso não tem página (404)", async ({ page }) => {
      const resposta = await page.goto(`${home.path}/projetos/qa-playwright-demo`);
      expect(resposta?.status()).toBe(404);
    });

    test(`seletor de idioma leva para ${home.other.path}`, async ({ page }) => {
      await page.goto(home.path);

      const selector = page.getByRole("navigation", {
        name: home.selectorLabel,
      });
      await expect(
        selector.getByRole("link", { name: home.current }),
      ).toHaveAttribute("aria-current", "page");

      await selector.getByRole("link", { name: home.other.label }).click();

      await expect(page).toHaveURL(home.other.path);
      const other = homes.find((h) => h.path === home.other.path)!;
      await expect(page.getByTestId("posicionamento")).toHaveText(
        other.posicionamento,
      );
      await expect(page.locator("html")).toHaveAttribute("lang", other.htmlLang);
    });
  });
}

test("o sitemap não inclui o Sciencily", async ({ request }) => {
  const resposta = await request.get("/sitemap.xml");
  expect(resposta.status()).toBe(200);
  expect(await resposta.text()).not.toContain("sciencily");
});

test("raiz redireciona para /pt", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL("/pt");
  await expect(page.getByTestId("posicionamento")).toHaveText(
    homes[0].posicionamento,
  );
});

import { expect, test } from "@playwright/test";

const REPOSITORIO = "https://github.com/Migliatti/backend-challenge";

const idiomas = [
  {
    lang: "pt",
    outraLang: "en",
    titulo: "Backend challenge",
    problema: "Problema",
    outro: "EN",
  },
  {
    lang: "en",
    outraLang: "pt",
    titulo: "Backend challenge",
    problema: "Problem",
    outro: "PT",
  },
] as const;

for (const { lang, outraLang, titulo, problema, outro } of idiomas) {
  test.describe(`backend-challenge /${lang}`, () => {
    test("card na home leva ao Estudo de caso, sem Demo", async ({ page }) => {
      await page.goto(`/${lang}`);
      const card = page.getByTestId("projeto-card-backend-challenge");
      await expect(card).toContainText(titulo);
      await expect(card.getByTestId("link-demo")).toHaveCount(0);
      await expect(card.locator(`a[href="/${lang}/projetos/backend-challenge"]`)).toBeVisible();

      await card.locator(`a[href="/${lang}/projetos/backend-challenge"]`).click();
      await expect(page).toHaveURL(`/${lang}/projetos/backend-challenge`);
    });

    test("Estudo de caso tem código real, testes, stack com ícones e repositório", async ({
      page,
    }) => {
      await page.goto(`/${lang}/projetos/backend-challenge`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(titulo);
      await expect(page.getByRole("heading", { name: problema })).toBeVisible();
      await expect(page.getByTestId("link-demo")).toHaveCount(0);
      await expect(page.getByTestId("link-repositorio")).toHaveAttribute("href", REPOSITORIO);
      await expect(page.getByTestId("stack").locator("img")).toHaveCount(4);

      // Sem Evidência visual: o código real e o link para os testes ficam em Evidências.
      await expect(page.getByTestId("evidencia-codigo")).toHaveCount(3);
      await expect(page.getByTestId("evidencia-codigo").first()).toContainText("lockWallet");
      await expect(page.getByTestId("evidencia-testes")).toContainText(
        lang === "pt" ? "Suíte de concorrência" : "Concurrency suite",
      );

      await page.getByRole("link", { name: outro, exact: true }).click();
      await expect(page).toHaveURL(`/${outraLang}/projetos/backend-challenge`);
    });
  });
}

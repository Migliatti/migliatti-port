import { expect, test } from "@playwright/test";

// Triagem de chamados que roda na home (ADR 0013). A regra em si é testada em
// lib/triagem.test.ts.
const homes = [
  { path: "/pt", inicial: ["Rede", "Crítica", "1 hora"], exemplo: "Conta bloqueada", depois: ["Acesso", "Alta", "4 horas"], livre: "Minha impressora não imprime", assunto: "Equipamento", curto: /pelo menos 10 caracteres/ },
  { path: "/en", inicial: ["Network", "Critical", "1 hour"], exemplo: "Locked account", depois: ["Access", "High", "4 hours"], livre: "My printer is not printing", assunto: "Hardware", curto: /at least 10 characters/ },
] as const;

for (const home of homes) {
  test(`${home.path}: exemplo e texto livre mudam a classificação`, async ({ page }) => {
    await page.goto(home.path);
    const triagem = page.getByTestId("triagem");
    const valores = triagem.locator(".triagem-valor");
    await expect(valores).toHaveText([...home.inicial]);

    const exemplo = triagem.getByRole("button", { name: home.exemplo });
    await exemplo.click();
    await expect(exemplo).toHaveAttribute("aria-pressed", "true");
    await expect(valores).toHaveText([...home.depois]);

    await triagem.getByRole("textbox").fill(home.livre);
    await expect(valores.first()).toHaveText(home.assunto);
    await triagem.getByRole("textbox").fill("oi");
    await expect(valores).toHaveCount(0);
    await expect(page.getByTestId("triagem-resultado")).toHaveText(home.curto);
  });

  test.describe(`${home.path} sem JavaScript`, () => {
    test.use({ javaScriptEnabled: false });

    test("mostra o primeiro exemplo já classificado, sem botões que não funcionam", async ({ page }) => {
      await page.goto(home.path);
      const triagem = page.getByTestId("triagem");
      await expect(triagem.locator(".triagem-valor")).toHaveText([...home.inicial]);
      await expect(triagem.locator(".triagem-exemplos")).toBeHidden();
    });
  });
}

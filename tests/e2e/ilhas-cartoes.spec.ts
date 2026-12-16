import { expect, test, type Locator } from "@playwright/test";

// Cartões de projeto e de cargo como ilhas elevadas (ADR 0004, issue #85):
// gradiente sutil, borda de luz, detalhe interno e sombra de borda, lidos do
// estilo computado. Seções ficam no fundo plano.
async function estilo(alvo: Locator) {
  return alvo.evaluate((n) => {
    const css = getComputedStyle(n);
    return {
      imagem: css.backgroundImage,
      fundo: css.backgroundColor,
      borda: css.borderTopColor,
      larguraBorda: css.borderTopWidth,
      raio: parseFloat(css.borderTopLeftRadius),
      sombra: css.boxShadow,
    };
  });
}

async function expectIlha(alvo: Locator) {
  await expect(alvo).toBeVisible();
  const e = await estilo(alvo);
  expect(e.imagem).toContain("linear-gradient");
  expect(e.borda).toBe("rgb(58, 58, 58)");
  expect(e.larguraBorda).toBe("1px");
  expect(e.raio).toBeGreaterThanOrEqual(12);
  expect(e.sombra).not.toBe("none");
  // Detalhe interno (inset) e sombra de borda (#111111) na mesma pilha.
  expect(e.sombra).toContain("inset");
  expect(e.sombra).toContain("rgb(17, 17, 17)");
}

for (const path of ["/pt", "/en"]) {
  test.describe(`cartões como ilhas ${path}`, () => {
    test("o painel de Evidência do índice é ilha elevada", async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(path);
      await expectIlha(page.locator(".indice-painel"));
    });

    test("cada cargo é ilha elevada", async ({ page }) => {
      await page.goto(path);
      const cargos = page.getByTestId("cargo");
      expect(await cargos.count()).toBeGreaterThan(0);
      for (let i = 0; i < (await cargos.count()); i++) {
        await expectIlha(cargos.nth(i));
      }
    });

    test("seções ficam no fundo plano e nada aninhado vira ilha", async ({
      page,
    }) => {
      await page.goto(path);
      const secoes = page.locator("main section.secao");
      expect(await secoes.count()).toBeGreaterThan(3);
      for (let i = 0; i < (await secoes.count()); i++) {
        const e = await estilo(secoes.nth(i));
        expect(e.imagem).toBe("none");
        expect(e.fundo).toBe("rgba(0, 0, 0, 0)");
        expect(e.larguraBorda).toBe("0px");
        expect(e.sombra).toBe("none");
      }
      // Sem caixa dentro de caixa: nenhum elemento interno ganha ilha.
      for (const alvo of [
        page.getByTestId("cargo").first().locator("ul").first(),
        page.getByTestId("cargo").first().locator("h3"),
      ]) {
        const e = await estilo(alvo);
        expect(e.imagem).toBe("none");
        expect(e.sombra).toBe("none");
      }
    });
  });
}

test("estudo de caso: seções no fundo plano e conteúdo em ilhas", async ({ page }) => {
  for (const path of ["/pt/projetos/labreserve", "/en/projetos/labreserve"]) {
    await page.goto(path);
    const secoes = page.locator("main section.secao");
    expect(await secoes.count()).toBeGreaterThan(3);
    for (let i = 0; i < (await secoes.count()); i++) {
      const e = await estilo(secoes.nth(i));
      expect(e.imagem).toBe("none");
      expect(e.larguraBorda).toBe("0px");
      expect(e.sombra).toBe("none");
    }
    // Redesign (fase 4): a narrativa fica no fundo plano, em tipografia
    // grande; os cartões dos outros estudos de caso são as ilhas da página.
    const cartoes = page.locator('[data-testid="outros-estudos"] .estudo-proximo');
    // Com três Projetos em destaque, o estudo mostra os outros dois.
    await expect(cartoes).toHaveCount(2);
    await expectIlha(cartoes.first());
    // Nada aninhado: nenhuma ilha dentro de outra.
    expect(await page.locator(".ilha .ilha").count()).toBe(0);
  }
});

for (const path of ["/pt", "/en"]) {
  test(`home ${path}: ilhas destacam listas; Formação e Contato ficam no fundo plano`, async ({
    page,
  }) => {
    await page.goto(path);
    for (const id of ["outros-projetos", "competencias"]) {
      const secao = page.locator(`main section[aria-labelledby="${id}"]`);
      const ilhas = secao.locator(".ilha");
      expect(await ilhas.count(), id).toBeGreaterThan(0);
      await expectIlha(ilhas.first());
    }
    for (const id of ["formacao", "contato-titulo"]) {
      const secao = page.locator(`main section[aria-labelledby="${id}"]`);
      await expect(secao.locator(".ilha")).toHaveCount(0);
    }
    expect(await page.locator(".ilha .ilha").count()).toBe(0);
  });

  test(`home ${path}: as linhas do índice são separadas por filetes e têm ar interno`, async ({ page }) => {
    await page.goto(path);
    const linhas = await page.locator(".indice-item").evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        const link = el.querySelector(".indice-linha")!;
        return {
          top: r.top,
          bottom: r.bottom,
          filete: getComputedStyle(el).borderTopWidth,
          ar: parseFloat(getComputedStyle(link).paddingTop),
        };
      }),
    );
    expect(linhas).toHaveLength(3);
    for (const l of linhas) {
      expect(l.filete).toBe("1px");
      expect(l.ar).toBeGreaterThanOrEqual(16);
    }
    expect(linhas[1].top).toBeGreaterThanOrEqual(linhas[0].bottom - 1);
  });
}

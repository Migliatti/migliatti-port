import { expect, type Page } from "@playwright/test";

export const LARGURAS = [320, 390, 768, 1280, 1440, 1920] as const;

/** Abaixo de 48rem (768px) as âncoras e o idioma ficam no menu hambúrguer. */
export function ehCelular(page: Page) {
  return page.viewportSize()!.width < 768;
}

/** Abre o menu hambúrguer (só no celular) e espera o painel aparecer. */
export async function abrirMenu(page: Page) {
  if (!ehCelular(page)) return;
  const botao = page.getByTestId("barra-hamburguer");
  await expect(botao).toBeVisible();
  if ((await botao.getAttribute("aria-expanded")) !== "true") await botao.click();
  await expect(botao).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#barra-painel")).toBeVisible();
}

/** Espera o painel terminar de fechar (só no celular). */
export async function esperarMenuFechado(page: Page) {
  if (!ehCelular(page)) return;
  await expect(page.getByTestId("barra-hamburguer")).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#barra-painel")).toBeHidden();
}

/**
 * A barra fixa tem o idioma e `ancoras` links, sem rolagem horizontal na
 * página, todos dentro da janela e, fechada, abaixo do limite de altura
 * reservado pelo conteúdo (`--altura-barra`). No celular as âncoras ficam no
 * menu: fechado só o botão aparece; aberto, as âncoras e o idioma cabem na tela.
 */
export async function expectBarraSemTransbordo(page: Page, ancoras: number) {
  const barra = page.locator("header.barra-fixa");
  await expect(barra).toBeVisible();

  const medir = () =>
    page.evaluate(() => {
      const largura = document.documentElement.clientWidth;
      const header = document.querySelector("header.barra-fixa")!;
      const itens = [...header.querySelectorAll("a, button")]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && getComputedStyle(el).visibility !== "hidden";
        })
        .map((a) => {
          const r = a.getBoundingClientRect();
          return { esquerda: r.left, direita: r.right, cortado: a.scrollWidth > a.clientWidth + 1 };
        });
      const alvo = document.createElement("div");
      alvo.style.height = "var(--altura-barra)";
      document.body.append(alvo);
      const altura = alvo.getBoundingClientRect().height;
      alvo.remove();
      return {
        estouraPagina: document.documentElement.scrollWidth > window.innerWidth,
        estouraBarra: header.scrollWidth > header.clientWidth,
        fundoDaBarra: header.getBoundingClientRect().bottom,
        altura,
        largura,
        itens,
      };
    });

  const conferir = (m: Awaited<ReturnType<typeof medir>>) => {
    expect(m.estouraPagina).toBe(false);
    expect(m.estouraBarra).toBe(false);
    for (const item of m.itens) {
      expect(item.esquerda).toBeGreaterThanOrEqual(0);
      expect(item.direita).toBeLessThanOrEqual(m.largura);
      expect(item.cortado).toBe(false);
    }
  };

  if (ehCelular(page)) {
    // Fechada: só o botão (e o link de volta, se houver) aparece; a faixa cabe
    // na altura reservada pelo conteúdo.
    await expect(page.getByTestId("barra-hamburguer")).toBeVisible();
    await expect(barra.locator("nav").last().getByRole("link")).toHaveCount(0);
    const fechada = await medir();
    conferir(fechada);
    expect(fechada.fundoDaBarra).toBeLessThanOrEqual(fechada.altura + 1);
    await abrirMenu(page);
    await expect(barra.locator("nav").last().getByRole("link")).toHaveCount(ancoras);
    // Espera a animação de abertura acabar antes de medir.
    await expect
      .poll(async () => (await medir()).fundoDaBarra)
      .toBeGreaterThan(fechada.fundoDaBarra + 100);
    await page.waitForTimeout(700);
    const aberta = await medir();
    conferir(aberta);
    expect(aberta.fundoDaBarra).toBeLessThanOrEqual(
      page.viewportSize()!.height,
    );
    return;
  }

  const links = barra.locator("nav").last().getByRole("link");
  await expect(links).toHaveCount(ancoras);
  const m = await medir();
  conferir(m);
  // O conteúdo reserva a altura da barra inteira: o fundo
  // dela nunca passa disso.
  expect(m.fundoDaBarra).toBeLessThanOrEqual(m.altura + 1);
}

/**
 * A barra é uma faixa reta: colada no topo, de ponta a ponta, fundo sólido e
 * só a linha de baixo (estilo computado, não classes).
 */
export async function expectBarraFaixa(page: Page) {
  const faixa = await page.locator("header.barra-fixa").evaluate((n) => {
    const css = getComputedStyle(n);
    const r = n.getBoundingClientRect();
    return {
      posicao: css.position,
      topo: r.top,
      esquerda: r.left,
      direita: document.documentElement.clientWidth - r.right,
      raio: css.borderTopLeftRadius,
      fundo: css.backgroundColor,
      bordas: [css.borderTopWidth, css.borderBottomWidth],
      sombra: css.boxShadow,
    };
  });
  expect(faixa).toEqual({
    posicao: "fixed",
    topo: 0,
    esquerda: 0,
    direita: 0,
    raio: "0px",
    fundo: "rgb(6, 8, 12)",
    bordas: ["0px", "1px"],
    sombra: "none",
  });
}

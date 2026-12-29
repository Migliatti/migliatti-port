import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { razaoDeContraste } from "./contraste";

const css = readFileSync("app/globals.css", "utf8");

function tokens(bloco: string) {
  const out: Record<string, string> = {};
  for (const m of bloco.matchAll(/--([a-z-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    out[m[1]] = m[2];
  }
  return out;
}

/** Mistura `frente` sobre `fundo` com a opacidade dada (0 a 1), em sRGB. */
function misturar(frente: string, fundo: string, opacidade: number): string {
  const canal = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const [r, g, b] = [0, 1, 2].map((i) =>
    Math.round(canal(frente, i) * opacidade + canal(fundo, i) * (1 - opacidade))
      .toString(16)
      .padStart(2, "0"),
  );
  return `#${r}${g}${b}`;
}

const t = tokens(css.match(/:root\s*{([^}]*)}/)![1]);

describe("razaoDeContraste", () => {
  it("preto sobre branco é 21", () => {
    expect(razaoDeContraste("#000000", "#ffffff")).toBeCloseTo(21, 0);
  });
});

describe("tema único do painel de bordo (ADR 0012)", () => {
  it("usa a paleta do painel", () => {
    expect(t).toMatchObject({
      background: "#06080c",
      surface: "#0d1016",
      "surface-alta": "#141923",
      borda: "#2b3340",
      foreground: "#e2e7ea",
      muted: "#98a1ab",
      ambar: "#ffb02e",
      "on-ambar": "#0d1016",
      "estado-ok": "#9ccc9c",
      "estado-aviso": "#e0c07a",
      "estado-erro": "#e08080",
    });
  });

  it("não sobra token do tema azul", () => {
    expect(css).not.toMatch(/--(azul|on-azul|accent|on-accent|accent-text|cor-decorativa)\b/);
  });

  it("não acompanha a preferência de tema do sistema", () => {
    expect(css).not.toMatch(/prefers-color-scheme/);
    expect(css).toMatch(/:root\s*{[^}]*color-scheme:\s*dark;/);
  });

  for (const [nome, fundo] of [
    ["fundo", () => t.background],
    ["superfície", () => t.surface],
    ["superfície alta", () => t["surface-alta"]],
  ] as const) {
    describe(`sobre a ${nome}`, () => {
      it("texto principal, de apoio e âmbar passam AA", () => {
        expect(razaoDeContraste(t.foreground, fundo())).toBeGreaterThanOrEqual(7);
        expect(razaoDeContraste(t.muted, fundo())).toBeGreaterThanOrEqual(4.5);
        expect(razaoDeContraste(t.ambar, fundo())).toBeGreaterThanOrEqual(4.5);
      });
      it("as cores de estado passam AA como texto", () => {
        for (const k of ["estado-ok", "estado-aviso", "estado-erro"]) {
          expect(razaoDeContraste(t[k], fundo()), k).toBeGreaterThanOrEqual(4.5);
        }
      });
    });
  }

  it("texto sobre o âmbar passa AA", () => {
    expect(razaoDeContraste(t["on-ambar"], t.ambar)).toBeGreaterThanOrEqual(4.5);
  });

  it("a linha fica acima da superfície, em ordem de elevação", () => {
    const l = (hex: string) => razaoDeContraste(hex, "#000001");
    expect(l(t.background)).toBeLessThan(l(t.surface));
    expect(l(t.surface)).toBeLessThan(l(t["surface-alta"]));
    expect(l(t["surface-alta"])).toBeLessThan(l(t.borda));
  });

  it("não usa preto nem branco puros", () => {
    for (const v of Object.values(t)) {
      expect(v.toLowerCase()).not.toBe("#000000");
      expect(v.toLowerCase()).not.toBe("#ffffff");
    }
  });
});

describe("estudo de caso (app/estudo.css)", () => {
  const estudo = readFileSync("app/estudo.css", "utf8");

  it("texto e rótulos passam AA no fundo e nas superfícies", () => {
    for (const fundo of [t.background, t.surface, t["surface-alta"]]) {
      expect(razaoDeContraste(t.muted, fundo)).toBeGreaterThanOrEqual(4.5);
      expect(razaoDeContraste(t.foreground, fundo)).toBeGreaterThanOrEqual(7);
    }
  });

  it("o ladrilho claro dos ícones se destaca do fundo e das superfícies (3:1)", () => {
    const percentual = Number(
      estudo.match(/\.estudo-ladrilho\s*{[^}]*var\(--foreground\)\s+(\d+)%/)![1],
    );
    const ladrilho = misturar(t.foreground, t.background, percentual / 100);
    for (const fundo of [t.background, t.surface, t["surface-alta"]]) {
      expect(razaoDeContraste(ladrilho, fundo)).toBeGreaterThanOrEqual(3);
    }
  });
});

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DURACAO, EASE_CSS, ONDA } from "@/components/animacao/movimento";

const css = readFileSync("app/globals.css", "utf8");
const raiz = css.match(/:root\s*{([^}]*)}/)![1];

function propriedade(nome: string): string {
  const m = raiz.match(new RegExp(`--${nome}:\\s*([^;]+);`));
  expect(m, nome).not.toBeNull();
  return m![1].trim();
}

describe("tokens de movimento (ADR 0005)", () => {
  it("as durações de CSS e de TypeScript são as mesmas", () => {
    for (const k of ["toque", "rapido", "medio", "lento", "cena"] as const) {
      expect(propriedade(`mov-${k}`), k).toBe(`${DURACAO[k]}ms`);
    }
  });

  it("as curvas de CSS e de TypeScript são os mesmos", () => {
    expect(propriedade("ease-orbita")).toBe(EASE_CSS.orbita);
    expect(propriedade("ease-ambiente")).toBe(EASE_CSS.ambiente);
    expect(propriedade("ease-rolagem")).toBe(EASE_CSS.rolagem);
  });

  it("a onda da entrada é a mesma nos dois lados e os intervalos encolhem", () => {
    for (let i = 1; i < ONDA.length; i++) {
      expect(propriedade(`mov-onda-${i}`), `onda ${i}`).toBe(`${ONDA[i]}ms`);
    }
    const intervalos = ONDA.slice(1).map((t, i) => t - ONDA[i]);
    for (let i = 1; i < intervalos.length; i++) {
      expect(intervalos[i]).toBeLessThan(intervalos[i - 1]);
    }
  });

  it("o CSS não tem duração nem curva solta fora dos tokens (também em várias linhas)", () => {
    const semRaiz = css
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/:root\s*{[^}]*}/g, "");
    const fora = [...semRaiz.matchAll(/\b(?:animation|transition)(?:-[a-z-]+)?\s*:[^;]*;/g)]
      .map((m) => m[0].replace(/\s+/g, " ").trim())
      .filter((d) =>
        /\d+(?:\.\d+)?m?s\b|(?<![-\w])(?:ease|ease-in|ease-out|ease-in-out|linear)(?![-\w])|cubic-bezier/.test(d),
      );
    expect(fora).toEqual([]);
  });
});

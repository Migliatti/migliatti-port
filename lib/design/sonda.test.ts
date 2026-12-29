import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getDictionary, locales } from "@/lib/dictionary";
import { preenchido } from "@/components/hero/sonda";
import { montarSonda } from "@/components/hero/sonda-modelo";

describe("sonda da Hero (ADR 0011)", () => {
  const pecas = montarSonda();

  it("cada nome do dicionário aponta para uma peça", () => {
    const rotulos = pecas.flatMap((p) => p.rotulo ?? []).sort();
    for (const lang of locales) {
      expect(getDictionary(lang).sonda.pecas.map((_, i) => i)).toEqual(rotulos);
    }
  });

  it("a geometria fecha: vértices finitos e normais unitárias", () => {
    for (const p of pecas) {
      expect(p.v.flat().every(Number.isFinite)).toBe(true);
      for (const f of p.faces) expect(Math.hypot(...f.n)).toBeCloseTo(1);
    }
  });

  it("só preenche o contorno depois de tudo montado", () => {
    const montada = 0.05 + 0.43 * Math.max(...pecas.map((p) => p.fim));
    expect(preenchido(montada)).toBe(0);
    expect(preenchido(1)).toBe(1);
  });

  it("o fundo do CSS é o primeiro tom do céu", () => {
    const hex = readFileSync("app/globals.css", "utf8").match(/--cor-cena:\s*#(\w{6})/)![1];
    const rgb = hex.match(/../g)!.map((v) => parseInt(v, 16));
    expect(readFileSync("components/hero/sonda.ts", "utf8")).toContain(`const CEU = [[${rgb.join(", ")}]`);
  });
});

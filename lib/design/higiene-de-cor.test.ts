import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, sep } from "node:path";
import { describe, expect, it } from "vitest";

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) return arquivos(caminho);
    const ehCodigo = /\.(tsx?|css)$/.test(nome);
    const ehTeste = /\.test\.tsx?$/.test(nome);
    return ehCodigo && !ehTeste ? [caminho.split(sep).join("/")] : [];
  });
}

const codigo = ["app", "components", "lib"]
  .flatMap(arquivos)
  .map((caminho) => ({ caminho, texto: readFileSync(caminho, "utf8") }));

function ocorrencias(regex: RegExp) {
  return codigo
    .filter(({ texto }) => regex.test(texto))
    .map(({ caminho }) => caminho);
}

describe("cores no código", () => {
  it("não usa branco nem preto puros", () => {
    expect(ocorrencias(/#(ffffff|fff|000000|000)\b/i)).toEqual([]);
  });

  it("não usa a paleta antiga", () => {
    expect(ocorrencias(/#(0a0a0a|ededed|525252|a3a3a3)\b/i)).toEqual([]);
  });

  it("não usa a paleta escura e dourada anterior (issue #54)", () => {
    expect(ocorrencias(/#(05070a|19150f|ece8df|b3ab9c)\b/i)).toEqual([]);
  });

  it("o dourado não aparece em lugar nenhum (ADR 0005)", () => {
    // O #d6a85f foi o dourado do tema; os tons dourados das ilustrações
    // antigas também ficam banidos.
    expect(ocorrencias(/#(d6a85f|c79a52|f0c97a|e3b868)\b/i)).toEqual([]);
  });

  it("o âmbar vive em um token só e o resto usa var(--ambar)", () => {
    // Fora do CSS, só a imagem de compartilhamento, que não lê app/globals.css.
    const linhas = codigo.flatMap(({ caminho, texto }) =>
      texto.split("\n").filter((linha) => /#ffb02e\b/i.test(linha)).map(() => caminho),
    );
    expect(linhas.sort()).toEqual([
      "app/globals.css",
      "lib/seo/imagem.tsx",
    ]);
  });

  it("não sobra o azul nem o grafite do tema anterior (ADR 0012)", () => {
    expect(ocorrencias(/#(66a4f5|171717|242424|2c2c2c|3a3a3a)\b|var\(--(azul|accent)/i)).toEqual([]);
  });

  it("não usa o verde-limão nem os tons dos temas antigos", () => {
    expect(
      ocorrencias(/#(c4f25a|3f5a00|0e0f0c|f3f4ef|ecede6|a9aba0|11120e|4b4e43)\b/i),
    ).toEqual([]);
  });

  it("não acompanha a preferência de tema do sistema", () => {
    expect(ocorrencias(/prefers-color-scheme/)).toEqual([]);
  });
});

describe("painel de bordo (ADR 0012)", () => {
  it("nada de canto arredondado, sombra nem degradê no CSS das páginas", () => {
    for (const arquivo of ["app/globals.css", "app/estudo.css"]) {
      const css = readFileSync(arquivo, "utf8");
      expect(css, arquivo).not.toMatch(/border-radius|box-shadow|gradient\(/);
    }
  });
});

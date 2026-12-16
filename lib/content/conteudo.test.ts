// Verifica o conteúdo real do Portfólio pela interface pública do módulo.

import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { locales } from "../dictionary";
import {
  estatisticasDoConteudo,
  listarDestaques,
  listarOutrosProjetos,
  obterCompetencias,
  obterExperiencia,
  obterFormacao,
  obterProjeto,
  obterTextosHome,
  validarConteudo,
  type Projeto,
} from "./index";

const DESTAQUES = ["labreserve", "grimoire", "backend-challenge"];
const OUTROS = [
  "n8n-support-triage",
  "relogio-do-lead",
  "ong-maos-que-transformam",
  "qa-playwright-demo",
  "atendimento-sp156-dados",
];

function naoVazio(valor: string) {
  expect(valor.trim()).not.toBe("");
}

function linkValido(valor: string) {
  naoVazio(valor);
  expect(new URL(valor).protocol).toMatch(/^https?:$/);
}

function todosOsProjetos(lang: (typeof locales)[number]): Projeto[] {
  return [...listarDestaques(lang), ...listarOutrosProjetos(lang)];
}

it("o conteúdo é válido", () => {
  expect(() => validarConteudo()).not.toThrow();
});

describe.each(locales)("conteúdo em %s", (lang) => {
  it("tem os textos da home completos", () => {
    const home = obterTextosHome(lang);
    naoVazio(home.nome);
    naoVazio(home.posicionamento);
    naoVazio(home.titulo);
    naoVazio(home.descricao);
  });

  it("lista os três Projetos em destaque, na ordem", () => {
    expect(listarDestaques(lang).map((p) => p.id)).toEqual(DESTAQUES);
  });

  it("lista os Outros projetos, na ordem", () => {
    expect(listarOutrosProjetos(lang).map((p) => p.id)).toEqual(OUTROS);
  });

  it("todo projeto tem os campos obrigatórios e links não vazios", () => {
    for (const projeto of todosOsProjetos(lang)) {
      naoVazio(projeto.titulo);
      naoVazio(projeto.resumo);
      expect(projeto.stack.length).toBeGreaterThan(0);
      projeto.stack.forEach(naoVazio);
      linkValido(projeto.repositorio);
      if (projeto.demo !== undefined) linkValido(projeto.demo);
      for (const evidencia of projeto.evidencias) {
        // A legenda é o texto do link; Evidência visual não tem legenda.
        if (["ilustracao", "captura", "gif"].includes(evidencia.tipo)) expect(evidencia.legenda).toBeUndefined();
        else naoVazio(evidencia.legenda ?? "");
        // Evidências visuais podem ser arquivos públicos locais.
        if (evidencia.url.startsWith("/")) {
          naoVazio(evidencia.url);
          expect(existsSync(path.join(process.cwd(), "public", evidencia.url))).toBe(true);
        }
        else linkValido(evidencia.url);
      }
    }
  });

  it("só os Projetos em destaque têm Estudo de caso, e completo", () => {
    for (const projeto of listarDestaques(lang)) {
      const estudo = projeto.estudoDeCaso;
      naoVazio(estudo.problema);
      naoVazio(estudo.resultado);
      naoVazio(estudo.aprendizado);
      expect(estudo.decisoes.length).toBeGreaterThan(0);
      estudo.decisoes.forEach(naoVazio);
    }
    for (const projeto of listarOutrosProjetos(lang)) {
      expect(projeto).not.toHaveProperty("estudoDeCaso");
    }
  });

  it("todo Estudo de caso diz como a IA foi usada, com links para arquivos do próprio repositório", () => {
    for (const projeto of listarDestaques(lang)) {
      const { texto, links } = projeto.estudoDeCaso.usoDeIA;
      naoVazio(texto);
      expect(links.length, projeto.id).toBeGreaterThan(0);
      for (const { rotulo, url } of links) {
        naoVazio(rotulo);
        linkValido(url);
        expect(url.startsWith(`${projeto.repositorio}/blob/`), url).toBe(true);
      }
    }
  });

  it("nenhum projeto tem Demo", () => {
    const comDemo = todosOsProjetos(lang)
      .filter((p) => p.demo !== undefined)
      .map((p) => p.id);
    expect(comDemo).toEqual([]);
  });

  it("todo projeto sem Demo tem ao menos uma Evidência", () => {
    for (const projeto of todosOsProjetos(lang)) {
      if (projeto.demo === undefined) {
        expect(projeto.evidencias.length, projeto.id).toBeGreaterThan(0);
      }
    }
  });

  it("lista 5 Outros projetos, com links de repositório", () => {
    const outros = listarOutrosProjetos(lang);
    expect(outros).toHaveLength(5);
    const relogio = outros.find((p) => p.id === "relogio-do-lead")!;
    expect(relogio.repositorio).toBe(
      "https://github.com/Migliatti/relogio-do-lead",
    );
    expect(relogio.demo).toBeUndefined();
    expect(relogio.stack).toContain("n8n");
  });

  it("o projeto removido não existe mais", () => {
    expect(obterProjeto("sciencily", lang)).toBeUndefined();
  });

  it("obtém projeto por identificador e devolve undefined para desconhecido", () => {
    expect(obterProjeto("labreserve", lang)?.tipo).toBe("destaque");
    expect(obterProjeto("nao-existe", lang)).toBeUndefined();
  });

  it("tem a Experiência profissional completa", () => {
    const cargos = obterExperiencia(lang);
    expect(cargos).toHaveLength(2);
    for (const cargo of cargos) {
      naoVazio(cargo.cargo);
      naoVazio(cargo.empresa);
      naoVazio(cargo.periodo);
      expect(cargo.atividades.length).toBeGreaterThan(0);
    }
  });

  it("tem as competências agrupadas", () => {
    const grupos = obterCompetencias(lang);
    expect(grupos.length).toBeGreaterThan(0);
    for (const grupo of grupos) {
      naoVazio(grupo.nome);
      expect(grupo.itens.length).toBeGreaterThan(0);
    }
  });

  it("a Experiência profissional traz Speedpro (sem nomear o cliente) e Aloha011", () => {
    const empresas = obterExperiencia(lang).map((c) => c.empresa);
    expect(empresas[0]).toContain("Speedpro");
    expect(empresas[0]).toMatch(/engenharia e arquitetura|engineering and architecture/);
    expect(empresas[1]).toContain("Aloha011");
  });

  it("tem a Formação completa, sem 'júnior'", () => {
    const formacao = obterFormacao(lang);
    naoVazio(formacao.curso);
    expect(formacao.instituicao).toBe("Universidade Cruzeiro do Sul");
    expect(formacao.previsao).toContain("2030");
    naoVazio(formacao.ingles);
    expect(JSON.stringify(formacao)).not.toMatch(/j[úu]nior/i);
  });
});

it("a Formação traz o curso e o nível de inglês honesto em cada idioma", () => {
  expect(obterFormacao("pt")).toEqual({
    curso: "Ciência da Computação",
    instituicao: "Universidade Cruzeiro do Sul",
    previsao: "Jun/2030",
    ingles: "Inglês intermediário, B1 (EF SET 44, cert.efset.org/en/jJLbqy): leitura técnica e comunicação",
  });
  expect(obterFormacao("en")).toEqual({
    curso: "Computer Science",
    instituicao: "Universidade Cruzeiro do Sul",
    previsao: "Jun 2030",
    ingles: "Intermediate English, B1 (EF SET 44, cert.efset.org/en/jJLbqy): technical reading and communication",
  });
});

it("todo projeto existe em português e em inglês, com os mesmos dados comuns", () => {
  const [pt, en] = locales.map((lang) => todosOsProjetos(lang));
  expect(pt.map((p) => p.id)).toEqual(en.map((p) => p.id));
  for (const projetoPt of pt) {
    const projetoEn = obterProjeto(projetoPt.id, "en")!;
    expect(projetoEn.tipo).toBe(projetoPt.tipo);
    expect(projetoEn.repositorio).toBe(projetoPt.repositorio);
    expect(projetoEn.demo).toBe(projetoPt.demo);
    expect(projetoEn.titulo).not.toBe("");
  }
});

it("o bloco de IA de cada Projeto em destaque aponta para os mesmos arquivos em PT e EN", () => {
  for (const projetoPt of listarDestaques("pt")) {
    const projetoEn = listarDestaques("en").find((p) => p.id === projetoPt.id)!;
    expect(projetoEn.estudoDeCaso.usoDeIA.links.map((l) => l.url)).toEqual(
      projetoPt.estudoDeCaso.usoDeIA.links.map((l) => l.url),
    );
  }
});

it("a home em cada idioma traz o Posicionamento", () => {
  expect(obterTextosHome("pt").posicionamento).toBe(
    "Analista de implementação e helpdesk, com automação e desenvolvimento como diferencial",
  );
  expect(obterTextosHome("en").posicionamento).toBe(
    "Implementation and helpdesk analyst, with automation and development as a differentiator",
  );
});

describe.each(locales)("SEO da home em %s", (lang) => {
  it("título e descrição acompanham o Posicionamento e não citam nível", () => {
    const { posicionamento, titulo, descricao } = obterTextosHome(lang);
    expect(titulo).toContain(posicionamento);
    expect(descricao.toLowerCase()).toContain(posicionamento.toLowerCase());
    for (const texto of [posicionamento, titulo, descricao]) {
      expect(texto).not.toMatch(/j[uú]nior/i);
    }
  });
});

describe.each(locales)("grimoire em %s", (lang) => {
  const grimoire = () => {
    const projeto = listarDestaques(lang).find((p) => p.id === "grimoire");
    expect(projeto).toBeDefined();
    return projeto!;
  };

  it("é Projeto em destaque sem Demo, com repositório e Estudo de caso completo", () => {
    const projeto = grimoire();
    expect(projeto.demo).toBeUndefined();
    expect(projeto.repositorio).toBe("https://github.com/Migliatti/grimoire");
    expect(projeto.estudoDeCaso.decisoes.length).toBeGreaterThan(0);
    naoVazio(projeto.estudoDeCaso.problema);
    naoVazio(projeto.estudoDeCaso.resultado);
    naoVazio(projeto.estudoDeCaso.aprendizado);
  });

  it("tem duas Ilustrações com texto alternativo e imagem existente", () => {
    const ilustracoes = grimoire().evidencias.filter((e) => e.tipo === "ilustracao");
    expect(ilustracoes.map((e) => e.url)).toEqual([
      "/ilustracoes/grimoire-catalogo.svg",
      "/ilustracoes/grimoire-empacotamento.svg",
    ]);
    for (const ilustracao of ilustracoes) {
      expect(ilustracao.legenda).toBeUndefined();
      naoVazio(ilustracao.alt ?? "");
      expect(existsSync(path.join(process.cwd(), "public", ilustracao.url))).toBe(true);
    }
  });

  it("descreve o diagrama compacto do catálogo com texto alternativo próprio", () => {
    const catalogo = grimoire().evidencias.find((e) => e.url === "/ilustracoes/grimoire-catalogo.svg")!;
    naoVazio(catalogo.altCompacto ?? "");
    expect(catalogo.altCompacto).not.toBe(catalogo.alt);
  });

  it("tem o resultado real dos testes e trechos de código do repositório", () => {
    const evidencias = grimoire().evidencias;
    const testes = evidencias.find((e) => e.tipo === "testes");
    expect(testes?.saida).toContain("Ran 41 tests");
    expect(testes?.saida).toContain("OK");
    linkValido(testes!.url);
    const codigos = evidencias.filter((e) => e.tipo === "codigo");
    expect(codigos.length).toBeGreaterThan(0);
    for (const codigo of codigos) {
      naoVazio(codigo.trecho ?? "");
      expect(codigo.url).toContain("https://github.com/Migliatti/grimoire/blob/");
    }
  });
});

describe.each(locales)("labreserve em %s", (lang) => {
  const REPOSITORIO = "https://github.com/Migliatti/labreserve";
  const labreserve = () => {
    const projeto = listarDestaques(lang).find((p) => p.id === "labreserve");
    expect(projeto).toBeDefined();
    return projeto!;
  };

  it("usa TypeScript no LabReserve", () => {
    expect(labreserve().stack).toContain("TypeScript");
  });

  it("é Projeto em destaque sem Demo, com repositório e Estudo de caso completo", () => {
    const projeto = labreserve();
    expect(projeto.demo).toBeUndefined();
    expect(projeto.repositorio).toBe(REPOSITORIO);
    expect(projeto.estudoDeCaso.decisoes.length).toBeGreaterThan(0);
    naoVazio(projeto.estudoDeCaso.problema);
    naoVazio(projeto.estudoDeCaso.resultado);
    naoVazio(projeto.estudoDeCaso.aprendizado);
  });

  it("tem duas Ilustrações com texto alternativo e imagem existente", () => {
    const ilustracoes = labreserve().evidencias.filter((e) => e.tipo === "ilustracao");
    expect(ilustracoes.map((e) => e.url)).toEqual([
      "/ilustracoes/labreserve-arquitetura.svg",
      "/ilustracoes/labreserve-fluxo-de-reserva.svg",
    ]);
    for (const ilustracao of ilustracoes) {
      expect(ilustracao.legenda).toBeUndefined();
      naoVazio(ilustracao.alt ?? "");
      expect(existsSync(path.join(process.cwd(), "public", ilustracao.url))).toBe(true);
    }
  });

  it("descreve o diagrama compacto da arquitetura com texto alternativo próprio", () => {
    const arquitetura = labreserve().evidencias.find((e) => e.url === "/ilustracoes/labreserve-arquitetura.svg")!;
    naoVazio(arquitetura.altCompacto ?? "");
    expect(arquitetura.altCompacto).not.toBe(arquitetura.alt);
  });

  it("não apresenta nada gerado como captura ou GIF do projeto rodando", () => {
    const tipos = labreserve().evidencias.map((e) => e.tipo);
    expect(tipos).not.toContain("captura");
    expect(tipos).not.toContain("gif");
  });

  it("tem trechos do código real, os resultados reais dos testes e o repositório", () => {
    const evidencias = labreserve().evidencias;
    const codigos = evidencias.filter((e) => e.tipo === "codigo");
    expect(codigos.length).toBeGreaterThan(0);
    for (const codigo of codigos) {
      naoVazio(codigo.trecho ?? "");
      expect(codigo.url.startsWith(`${REPOSITORIO}/blob/`)).toBe(true);
    }
    const testes = evidencias.filter((e) => e.tipo === "testes");
    expect(testes.map((t) => t.saida?.split("\n")[0])).toEqual(["$ npm test", "$ npm run test:e2e"]);
    expect(testes[0].saida).toMatch(/^ℹ pass 19$/m);
    expect(testes[0].saida).toMatch(/^ℹ fail 0$/m);
    expect(testes[1].saida).toMatch(/^3 passed/m);
    expect(evidencias.find((e) => e.tipo === "repositorio")?.url).toBe(REPOSITORIO);
  });
});

describe.each(locales)("backend-challenge em %s", (lang) => {
  const REPOSITORIO = "https://github.com/Migliatti/backend-challenge";
  const backend = () => {
    const projeto = listarDestaques(lang).find((p) => p.id === "backend-challenge");
    expect(projeto).toBeDefined();
    return projeto!;
  };

  it("é Projeto em destaque sem Demo, com repositório e Estudo de caso completo", () => {
    const projeto = backend();
    expect(projeto.demo).toBeUndefined();
    expect(projeto.repositorio).toBe(REPOSITORIO);
    expect(projeto.estudoDeCaso.decisoes.length).toBeGreaterThan(0);
    naoVazio(projeto.estudoDeCaso.problema);
    naoVazio(projeto.estudoDeCaso.resultado);
    naoVazio(projeto.estudoDeCaso.aprendizado);
  });

  it("lista a stack real do repositório", () => {
    expect(backend().stack).toEqual(expect.arrayContaining(["TypeScript", "Bun", "NestJS"]));
  });

  it("diz que foi feito com apoio de IA, como os outros cards de estudo", () => {
    expect(backend().resumo).toMatch(lang === "pt" ? /apoio de IA/ : /AI assistance/);
  });

  it("aponta só para o repositório do desafio, sem citar outra origem", () => {
    const { evidencias, estudoDeCaso } = backend();
    for (const { url } of evidencias) expect(url.startsWith(REPOSITORIO), url).toBe(true);
    for (const { url } of estudoDeCaso.usoDeIA.links) expect(url.startsWith(`${REPOSITORIO}/blob/`), url).toBe(true);
  });

  it("não tem Ilustração nem captura, e não traz números de carga", () => {
    const { evidencias, estudoDeCaso } = backend();
    expect(evidencias.map((e) => e.tipo)).not.toContain("ilustracao");
    expect(evidencias.map((e) => e.tipo)).not.toContain("captura");
    expect(JSON.stringify(estudoDeCaso)).not.toMatch(/\brps\b|req\/s|\bp95\b|\bp99\b/i);
  });

  it("tem trechos reais do código e a suíte de concorrência do repositório", () => {
    const evidencias = backend().evidencias;
    const codigos = evidencias.filter((e) => e.tipo === "codigo");
    expect(codigos.length).toBeGreaterThan(0);
    for (const codigo of codigos) {
      naoVazio(codigo.trecho ?? "");
      expect(codigo.url.startsWith(`${REPOSITORIO}/blob/`)).toBe(true);
    }
    const testes = evidencias.filter((e) => e.tipo === "testes");
    expect(testes.length).toBeGreaterThan(0);
    for (const teste of testes) linkValido(teste.url);
    expect(evidencias.find((e) => e.tipo === "repositorio")?.url).toBe(REPOSITORIO);
  });
});

describe.each(locales)("estatísticas do conteúdo em %s", (lang) => {
  it("conta projetos, destaques, itens de stack distintos e repositórios", () => {
    const projetos = todosOsProjetos(lang);
    expect(estatisticasDoConteudo(lang)).toEqual({
      projetos: DESTAQUES.length + OUTROS.length,
      destaques: DESTAQUES.length,
      tecnologias: new Set(projetos.flatMap((p) => p.stack)).size,
      comRepositorio: projetos.filter((p) => p.repositorio).length,
    });
  });
});

it("as estatísticas não mudam com o idioma", () => {
  expect(estatisticasDoConteudo("pt")).toEqual(estatisticasDoConteudo("en"));
});

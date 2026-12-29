// Lê e valida todo o conteúdo de um diretório. É a única parte do Portfólio
// que toca o sistema de arquivos; as páginas usam a interface de `index.ts`.
//
// Estrutura esperada (um arquivo por idioma):
//
//   <raiz>/home/{pt,en}.json
//   <raiz>/experiencia/{pt,en}.json
//   <raiz>/competencias/{pt,en}.json
//   <raiz>/formacao/{pt,en}.json
//   <raiz>/contato/contato.json         Canais de contato e CV público
//   <raiz>/contato/{pt,en}.json         textos da seção de contato
//   <raiz>/projetos/<id>/projeto.json   dados comuns aos idiomas
//   <raiz>/projetos/<id>/{pt,en}.json   textos do projeto

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { locales, type Locale } from "../dictionary";
import {
  estadosDeProjeto,
  desenhos,
  tiposDeEvidencia,
  tiposDeProjeto,
  type CanaisDeContato,
  type Cargo,
  type EstudoDeCaso,
  type Evidencia,
  type Formacao,
  type GrupoDeCompetencias,
  type Projeto,
  type Prova,
  type TextosHome,
  type UsoDeIA,
} from "./tipos";
import {
  caminhoLocal,
  ehObjeto,
  email,
  link,
  listaDeTextos,
  texto,
  umDe,
  type Erros,
} from "./validacao";

export type Conteudo = Record<
  Locale,
  {
    home: TextosHome;
    experiencia: Cargo[];
    competencias: GrupoDeCompetencias[];
    formacao: Formacao;
    contato: CanaisDeContato;
    /** Todos os projetos, na ordem definida em `projeto.json`. */
    projetos: Projeto[];
  }
>;

export class ConteudoInvalidoError extends Error {
  constructor(readonly erros: string[]) {
    super(
      `Conteúdo do Portfólio inválido (${erros.length} problema(s)):\n` +
        erros.map((e) => `  - ${e}`).join("\n"),
    );
    this.name = "ConteudoInvalidoError";
  }
}

const ID_VALIDO = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Carrega o conteúdo de `raiz` em todos os idiomas. Lança
 * `ConteudoInvalidoError` listando todos os problemas encontrados se algo
 * estiver faltando ou mal formado.
 */
export function carregarConteudo(raiz: string): Conteudo {
  const erros: Erros = [];

  const projetosPorIdioma = carregarProjetos(raiz, erros);
  const contatoPorIdioma = carregarContato(raiz, erros);

  const conteudo = Object.fromEntries(
    locales.map((lang) => [
      lang,
      {
        home: carregarHome(raiz, lang, erros),
        experiencia: carregarExperiencia(raiz, lang, erros),
        competencias: carregarCompetencias(raiz, lang, erros),
        formacao: carregarFormacao(raiz, lang, erros),
        contato: contatoPorIdioma[lang],
        projetos: projetosPorIdioma[lang],
      },
    ]),
  ) as Conteudo;

  if (erros.length > 0) throw new ConteudoInvalidoError(erros);
  return conteudo;
}

function lerJson(arquivo: string, raiz: string, erros: Erros): unknown {
  const relativo = path.relative(raiz, arquivo).split(path.sep).join("/");
  if (!existsSync(arquivo)) {
    erros.push(`${relativo}: arquivo ausente`);
    return undefined;
  }
  try {
    return JSON.parse(readFileSync(arquivo, "utf8"));
  } catch (erro) {
    erros.push(`${relativo}: JSON inválido (${(erro as Error).message})`);
    return undefined;
  }
}

function carregarHome(raiz: string, lang: Locale, erros: Erros): TextosHome {
  const onde = `home/${lang}.json`;
  const bruto = lerJson(path.join(raiz, "home", `${lang}.json`), raiz, erros);
  if (bruto === undefined) return { nome: "", posicionamento: "", titulo: "", descricao: "" };
  if (!ehObjeto(bruto)) {
    erros.push(`${onde}: deve ser um objeto`);
    return { nome: "", posicionamento: "", titulo: "", descricao: "" };
  }
  return {
    nome: texto(bruto, "nome", onde, erros),
    posicionamento: texto(bruto, "posicionamento", onde, erros),
    titulo: texto(bruto, "titulo", onde, erros),
    descricao: texto(bruto, "descricao", onde, erros),
  };
}

function carregarLista(
  raiz: string,
  pasta: string,
  lang: Locale,
  erros: Erros,
): { onde: string; itens: Record<string, unknown>[] } {
  const onde = `${pasta}/${lang}.json`;
  const bruto = lerJson(path.join(raiz, pasta, `${lang}.json`), raiz, erros);
  if (bruto === undefined) return { onde, itens: [] };
  if (!Array.isArray(bruto) || bruto.length === 0) {
    erros.push(`${onde}: deve ser uma lista não vazia`);
    return { onde, itens: [] };
  }
  const itens: Record<string, unknown>[] = [];
  bruto.forEach((item, i) => {
    if (ehObjeto(item)) itens.push(item);
    else erros.push(`${onde}: item [${i}] deve ser um objeto`);
  });
  return { onde, itens };
}

function carregarExperiencia(raiz: string, lang: Locale, erros: Erros): Cargo[] {
  const { onde, itens } = carregarLista(raiz, "experiencia", lang, erros);
  return itens.map((item, i) => {
    const local = `${onde} [${i}]`;
    return {
      cargo: texto(item, "cargo", local, erros),
      empresa: texto(item, "empresa", local, erros),
      periodo: texto(item, "periodo", local, erros),
      atividades: listaDeTextos(item, "atividades", local, erros),
    };
  });
}

function carregarCompetencias(
  raiz: string,
  lang: Locale,
  erros: Erros,
): GrupoDeCompetencias[] {
  const { onde, itens } = carregarLista(raiz, "competencias", lang, erros);
  return itens.map((item, i) => {
    const local = `${onde} [${i}]`;
    return {
      nome: texto(item, "nome", local, erros),
      itens: listaDeTextos(item, "itens", local, erros),
    };
  });
}

function carregarFormacao(raiz: string, lang: Locale, erros: Erros): Formacao {
  const onde = `formacao/${lang}.json`;
  const vazia: Formacao = { curso: "", instituicao: "", previsao: "", ingles: "" };
  const bruto = lerJson(path.join(raiz, "formacao", `${lang}.json`), raiz, erros);
  if (bruto === undefined) return vazia;
  if (!ehObjeto(bruto)) {
    erros.push(`${onde}: deve ser um objeto`);
    return vazia;
  }
  return {
    curso: texto(bruto, "curso", onde, erros),
    instituicao: texto(bruto, "instituicao", onde, erros),
    previsao: texto(bruto, "previsao", onde, erros),
    ingles: texto(bruto, "ingles", onde, erros),
  };
}

const CAMINHO_DO_CV_PUBLICO = /^\/cv\/[a-z0-9]+(?:-[a-z0-9]+)*\.pdf$/;

function carregarContato(raiz: string, erros: Erros): Record<Locale, CanaisDeContato> {
  const onde = "contato/contato.json";
  const bruto = lerJson(path.join(raiz, "contato", "contato.json"), raiz, erros);
  const comum = ehObjeto(bruto) ? bruto : {};
  if (bruto !== undefined && !ehObjeto(bruto)) erros.push(`${onde}: deve ser um objeto`);
  const valido = bruto !== undefined && ehObjeto(bruto);

  // Campos comuns aos idiomas: valida uma vez só.
  const errosComuns: Erros = valido ? erros : [];
  const enderecoDeEmail = email(comum, "email", onde, errosComuns);
  const linkedin = link(comum, "linkedin", onde, errosComuns);
  const github = link(comum, "github", onde, errosComuns);
  if (linkedin !== "" && !ehDoDominio(linkedin, "linkedin.com")) {
    errosComuns.push(`${onde}: "linkedin" deve apontar para linkedin.com`);
  }
  if (github !== "" && !ehDoDominio(github, "github.com")) {
    errosComuns.push(`${onde}: "github" deve apontar para github.com`);
  }
  const cvs = ehObjeto(comum.cvPublico) ? comum.cvPublico : {};
  if (valido && !ehObjeto(comum.cvPublico)) {
    erros.push(`${onde}: "cvPublico" deve ter um caminho por idioma (${locales.join(", ")})`);
  }

  const porIdioma = {} as Record<Locale, CanaisDeContato>;
  for (const lang of locales) {
    const cvPublico = valido ? texto(cvs, lang, `${onde} cvPublico`, erros) : "";
    if (cvPublico !== "" && !CAMINHO_DO_CV_PUBLICO.test(cvPublico)) {
      erros.push(`${onde} cvPublico: "${lang}" deve ser um PDF em /cv/ (ex.: "/cv/nome-${lang}.pdf")`);
    }

    const ondeTextos = `contato/${lang}.json`;
    const textos = lerJson(path.join(raiz, "contato", `${lang}.json`), raiz, erros);
    if (textos !== undefined && !ehObjeto(textos)) erros.push(`${ondeTextos}: deve ser um objeto`);
    const ok = textos !== undefined && ehObjeto(textos);

    porIdioma[lang] = {
      titulo: ok ? texto(textos, "titulo", ondeTextos, erros) : "",
      email: enderecoDeEmail,
      linkedin,
      github,
      cvPublico,
      rotuloCvPublico: ok ? texto(textos, "rotuloCvPublico", ondeTextos, erros) : "",
    };
  }
  return porIdioma;
}

function ehDoDominio(url: string, dominio: string): boolean {
  try {
    const host = new URL(url).hostname;
    return host === dominio || host.endsWith(`.${dominio}`);
  } catch {
    return false;
  }
}

function carregarProjetos(raiz: string, erros: Erros): Record<Locale, Projeto[]> {
  const porIdioma = Object.fromEntries(locales.map((l) => [l, []])) as unknown as Record<
    Locale,
    Projeto[]
  >;

  const pasta = path.join(raiz, "projetos");
  if (!existsSync(pasta)) {
    erros.push("projetos/: pasta ausente");
    return porIdioma;
  }

  const ids = readdirSync(pasta)
    .filter((nome) => statSync(path.join(pasta, nome)).isDirectory())
    .sort();
  if (ids.length === 0) erros.push("projetos/: nenhum projeto encontrado");

  const ordenados: { ordem: number; id: string; porIdioma: Record<Locale, Projeto> }[] = [];
  for (const id of ids) {
    const projeto = carregarProjeto(raiz, id, erros);
    if (projeto) ordenados.push(projeto);
  }
  ordenados.sort((a, b) => a.ordem - b.ordem || a.id.localeCompare(b.id));

  for (const lang of locales) {
    porIdioma[lang] = ordenados.map((p) => p.porIdioma[lang]);
  }
  return porIdioma;
}

function carregarProjeto(
  raiz: string,
  id: string,
  erros: Erros,
): { ordem: number; id: string; porIdioma: Record<Locale, Projeto> } | undefined {
  const base = `projetos/${id}`;
  if (!ID_VALIDO.test(id)) {
    erros.push(`${base}: identificador inválido (use letras minúsculas, números e hífens)`);
  }

  const onde = `${base}/projeto.json`;
  const bruto = lerJson(path.join(raiz, "projetos", id, "projeto.json"), raiz, erros);
  if (bruto === undefined) return undefined;
  if (!ehObjeto(bruto)) {
    erros.push(`${onde}: deve ser um objeto`);
    return undefined;
  }

  const ordem = typeof bruto.ordem === "number" ? bruto.ordem : Number.NaN;
  if (!Number.isFinite(ordem)) erros.push(`${onde}: campo obrigatório "ordem" deve ser um número`);

  const tipo = umDe(bruto, "tipo", tiposDeProjeto, onde, erros);
  const estado = umDe(bruto, "estado", estadosDeProjeto, onde, erros);
  const stack = listaDeTextos(bruto, "stack", onde, erros);
  const repositorio = link(bruto, "repositorio", onde, erros);
  const demo = "demo" in bruto ? link(bruto, "demo", onde, erros) : undefined;

  const evidenciasBrutas = bruto.evidencias ?? [];
  if (!Array.isArray(evidenciasBrutas)) {
    erros.push(`${onde}: "evidencias" deve ser uma lista`);
  }
  const listaEvidencias = Array.isArray(evidenciasBrutas) ? evidenciasBrutas : [];
  if (demo === undefined && listaEvidencias.length === 0) {
    erros.push(`${onde}: projeto sem Demo precisa de ao menos uma Evidência`);
  }

  const porIdioma = {} as Record<Locale, Projeto>;
  const temUsoDeIA = {} as Record<Locale, boolean | undefined>;
  for (const lang of locales) {
    const evidencias: Evidencia[] = listaEvidencias.map((ev, i) => {
      const local = `${onde} evidencias[${i}]`;
      if (!ehObjeto(ev)) {
        if (lang === locales[0]) erros.push(`${local}: deve ser um objeto`);
        return { tipo: "repositorio", legenda: "", url: "" };
      }
      // Campos comuns aos idiomas: valida uma vez só.
      const errosComuns: Erros = lang === locales[0] ? erros : [];
      const tipoDaEvidencia = umDe(ev, "tipo", tiposDeEvidencia, local, errosComuns);
      const ilustracao = tipoDaEvidencia === "ilustracao";
      const capturaOuGif = tipoDaEvidencia === "captura" || tipoDaEvidencia === "gif";
      const evidencia: Evidencia = {
        tipo: tipoDaEvidencia,
      };
      if (ilustracao) {
        evidencia.desenho = umDe(ev, "desenho", desenhos, local, errosComuns);
      } else {
        evidencia.url = capturaOuGif && typeof ev.url === "string" && ev.url.startsWith("/")
          ? caminhoLocal(ev, "url", local, errosComuns)
          : link(ev, "url", local, errosComuns);
      }
      if (ilustracao || capturaOuGif) {
        // Imagem não leva legenda (só o rótulo de Ilustração): o que ela
        // mostra está no texto alternativo.
        if (ev.legenda !== undefined && lang === locales[0]) {
          erros.push(`${local}: Evidência visual não tem "legenda"; descreva a imagem em "alt"`);
        }
      } else {
        // Nas demais, a legenda é o texto do link (trecho, testes, repositório).
        const legendas = ehObjeto(ev.legenda) ? ev.legenda : {};
        if (!ehObjeto(ev.legenda) && lang === locales[0]) {
          erros.push(`${local}: "legenda" deve ter um texto por idioma (${locales.join(", ")})`);
        }
        evidencia.legenda = texto(legendas, lang, `${local} legenda`, erros);
      }
      if (ilustracao || capturaOuGif) {
        // O texto alternativo é por idioma.
        const alts = ehObjeto(ev.alt) ? ev.alt : {};
        if (!ehObjeto(ev.alt) && lang === locales[0]) {
          erros.push(`${local}: "alt" deve ter um texto por idioma (${locales.join(", ")})`);
        }
        evidencia.alt = texto(alts, lang, `${local} alt`, erros);
      }
      if (capturaOuGif) {
        for (const campo of ["largura", "altura"] as const) {
          const dimensao = ev[campo];
          if (typeof dimensao !== "number" || !Number.isSafeInteger(dimensao) || dimensao <= 0) {
            errosComuns.push(`${local}: campo obrigatório "${campo}" deve ser um inteiro positivo em pixels`);
          } else {
            evidencia[campo] = dimensao;
          }
        }
      }
      if (tipoDaEvidencia === "codigo") {
        evidencia.trecho = texto(ev, "trecho", local, errosComuns);
      }
      if (tipoDaEvidencia === "testes" && "saida" in ev) {
        evidencia.saida = texto(ev, "saida", local, errosComuns);
      }
      return evidencia;
    });

    const textos = carregarTextosDoProjeto(raiz, id, lang, tipo, repositorio, erros);
    temUsoDeIA[lang] = textos.temUsoDeIA;
    const comum = {
      id,
      estado,
      titulo: textos.titulo,
      resumo: textos.resumo,
      stack,
      repositorio,
      ...(demo !== undefined ? { demo } : {}),
      evidencias,
    };
    porIdioma[lang] =
      tipo === "destaque"
        ? {
            ...comum,
            tipo,
            prova: textos.prova ?? { de: "", deRotulo: "", para: "", paraRotulo: "", texto: "" },
            estudoDeCaso: textos.estudoDeCaso ?? {
              problema: "",
              decisoes: [],
              resultado: "",
              aprendizado: "",
              usoDeIA: { texto: "", links: [] },
            },
          }
        : {
            ...comum,
            tipo,
            ...(textos.prova && textos.estudoDeCaso
              ? { prova: textos.prova, estudoDeCaso: textos.estudoDeCaso }
              : {}),
          };
  }

  // Em Outro projeto o Estudo de caso é opcional, mas vale para todos os idiomas.
  const semEstudo = locales.filter((l) => !porIdioma[l].estudoDeCaso);
  if (tipo === "outro" && semEstudo.length > 0 && semEstudo.length < locales.length) {
    erros.push(`${base}: Estudo de caso precisa existir em todos os idiomas (falta em ${semEstudo.join(", ")})`);
  }

  // Só compara idiomas cujo Estudo de caso foi lido; a falta dele já é erro.
  const lidos = locales.filter((l) => temUsoDeIA[l] !== undefined);
  if (new Set(lidos.map((l) => temUsoDeIA[l])).size > 1) {
    const com = lidos.filter((l) => temUsoDeIA[l]).join(", ");
    const sem = lidos.filter((l) => !temUsoDeIA[l]).join(", ");
    erros.push(
      `${base}: idiomas divergem quanto ao bloco "usoDeIA" do Estudo de caso (presente em ${com}; ausente em ${sem})`,
    );
  }

  return { ordem, id, porIdioma };
}

function carregarTextosDoProjeto(
  raiz: string,
  id: string,
  lang: Locale,
  tipo: Projeto["tipo"],
  repositorio: string,
  erros: Erros,
): {
  titulo: string;
  resumo: string;
  prova?: Prova;
  estudoDeCaso?: EstudoDeCaso;
  /** Se o Estudo de caso traz o bloco de IA; `undefined` se não há Estudo de caso. */
  temUsoDeIA?: boolean;
} {
  const onde = `projetos/${id}/${lang}.json`;
  const bruto = lerJson(path.join(raiz, "projetos", id, `${lang}.json`), raiz, erros);
  if (bruto === undefined) return { titulo: "", resumo: "" };
  if (!ehObjeto(bruto)) {
    erros.push(`${onde}: deve ser um objeto`);
    return { titulo: "", resumo: "" };
  }

  const titulo = texto(bruto, "titulo", onde, erros);
  const resumo = texto(bruto, "resumo", onde, erros);

  if (tipo === "outro" && !("estudoDeCaso" in bruto) && !("prova" in bruto)) return { titulo, resumo };
  const quem = tipo === "outro" ? "Outro projeto com Estudo de caso" : "Projeto em destaque";

  const provaBruta = ehObjeto(bruto.prova) ? bruto.prova : {};
  if (!ehObjeto(bruto.prova)) erros.push(`${onde}: ${quem} precisa de "prova"`);
  const daProva = (campo: keyof Prova) =>
    ehObjeto(bruto.prova) ? texto(provaBruta, campo, `${onde} prova`, erros) : "";
  const prova: Prova = {
    de: daProva("de"),
    deRotulo: daProva("deRotulo"),
    para: daProva("para"),
    paraRotulo: daProva("paraRotulo"),
    texto: daProva("texto"),
  };

  const estudo = bruto.estudoDeCaso;
  if (!ehObjeto(estudo)) {
    erros.push(`${onde}: ${quem} precisa de "estudoDeCaso"`);
    return { titulo, resumo };
  }
  const local = `${onde} estudoDeCaso`;
  return {
    titulo,
    resumo,
    prova,
    estudoDeCaso: {
      problema: texto(estudo, "problema", local, erros),
      decisoes: listaDeTextos(estudo, "decisoes", local, erros),
      resultado: texto(estudo, "resultado", local, erros),
      aprendizado: texto(estudo, "aprendizado", local, erros),
      usoDeIA: carregarUsoDeIA(estudo, local, repositorio, erros),
    },
    temUsoDeIA: "usoDeIA" in estudo,
  };
}

/**
 * Bloco "como usei IA" do Estudo de caso: um texto e links para arquivos
 * reais do repositório do próprio projeto (`<repositorio>/blob/<ref>/<caminho>`).
 */
function carregarUsoDeIA(
  estudo: Record<string, unknown>,
  onde: string,
  repositorio: string,
  erros: Erros,
): UsoDeIA {
  const bruto = estudo.usoDeIA;
  if (!ehObjeto(bruto)) {
    erros.push(`${onde}: Estudo de caso precisa do bloco "usoDeIA" (como a IA foi usada)`);
    return { texto: "", links: [] };
  }
  const local = `${onde} usoDeIA`;
  const linksBrutos = bruto.links;
  if (!Array.isArray(linksBrutos) || linksBrutos.length === 0) {
    erros.push(`${local}: campo obrigatório "links" deve ser uma lista não vazia`);
  }
  const lista = Array.isArray(linksBrutos) ? linksBrutos : [];
  return {
    texto: texto(bruto, "texto", local, erros),
    links: lista.map((item, i) => {
      const ondeLink = `${local} links[${i}]`;
      if (!ehObjeto(item)) {
        erros.push(`${ondeLink}: deve ser um objeto`);
        return { rotulo: "", url: "" };
      }
      const url = link(item, "url", ondeLink, erros);
      if (url !== "" && repositorio !== "" && !ehArquivoDoRepositorio(url, repositorio)) {
        erros.push(
          `${ondeLink}: "url" deve apontar para um arquivo do repositório do projeto (${repositorio}/blob/<ref>/<caminho>): "${url}"`,
        );
      }
      return { rotulo: texto(item, "rotulo", ondeLink, erros), url };
    }),
  };
}

function ehArquivoDoRepositorio(url: string, repositorio: string): boolean {
  const prefixo = `${repositorio.replace(/\/+$/, "")}/blob/`;
  if (!url.startsWith(prefixo)) return false;
  // Depois do prefixo: <ref>/<caminho>, os dois não vazios.
  return /^[^/?#]+\/[^?#]+$/.test(url.slice(prefixo.length).split("#")[0]);
}

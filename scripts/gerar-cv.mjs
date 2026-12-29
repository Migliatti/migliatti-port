// Gera o CV público (um PDF por idioma, sempre em uma página).
//
//   node scripts/gerar-cv.mjs
//
// Escreve `public/<caminho de contato.json cvPublico>` para cada idioma.
// O texto segue o currículo de automação de Gabriel e fica todo aqui, nos dois
// idiomas (ADR 0015); do conteúdo do Portfólio vêm só o nome e os Canais de
// contato. Nunca inclui telefone; a cidade é só "São Paulo, SP".
//
// Sem dependências: escreve um PDF simples, com fontes padrão (Helvetica) e
// streams sem compressão, para que o texto possa ser conferido nos testes.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const RAIZ = path.resolve(import.meta.dirname, "..");
const CONTEUDO = path.join(RAIZ, "content");
const PUBLICO = path.join(RAIZ, "public");

/** Em cada seção, `nome` sai em negrito, `texto` corrido e `itens` com marcador. */
const TEXTOS = {
  pt: {
    titulo: "Automação de processos com IA | Suporte e implantação de TI | Estudante de Ciência da Computação",
    secoes: [
      {
        titulo: "Resumo",
        blocos: [
          {
            texto:
              "Estudante de Ciência da Computação, com 1 ano e meio em suporte e implementação de TI. Gosto de ligar ferramentas e tirar trabalho manual dos processos. No trabalho, passei a usar IA para automatizar correções que eu fazia à mão, sempre revisando o que foi feito. Sigo um plano de estudos em automação que começa em Python e passa por SQL e n8n. Busco estágio ou vaga júnior em automação e operações com IA.",
          },
        ],
      },
      {
        titulo: "Experiência",
        blocos: [
          {
            nome: "Analista de Implementação e Helpdesk · Speedpro Consultoria (PJ) · jun/2025 – atual",
            texto: "Alocado em cliente corporativo.",
            itens: [
              "Automatizo com um agente de IA no navegador correções de problemas que antes eu fazia manualmente, e reviso o resultado.",
              "Uso IA para escrever scripts PowerShell de apoio às rotinas de suporte.",
              "Diagnostico incidentes em Windows, Microsoft 365, acesso remoto, redes e softwares corporativos.",
              "Analiso logs e falhas recorrentes e documento os procedimentos para reuso.",
              "Mantenho o controle de equipamentos, licenças e ativos de TI em planilha.",
            ],
          },
          {
            nome: "Analista de Performance · Aloha011 (varejo de moda) · abr/2024 – fev/2025",
            itens: [
              "Acompanhei indicadores de vendas em Google Sheets e analisei desvios.",
              "Mapeei falhas no relacionamento com clientes e propus uma melhoria que a equipe adotou.",
            ],
          },
        ],
      },
      {
        titulo: "Projetos pessoais (feitos com apoio de IA)",
        blocos: [
          {
            itens: [
              "Grimoire: catálogo aberto de skills e workflows para agentes de IA. github.com/Migliatti/grimoire",
              "Triagem de suporte: workflow n8n que classifica chamados por categoria, prioridade e SLA. github.com/Migliatti/n8n-support-triage",
              "Relógio do Lead: protótipo em n8n que responde leads e mede o tempo de resposta. github.com/Migliatti/relogio-do-lead",
              "Classificador de pedidos (em andamento): projeto de estudo que vai dizer o que é urgente em uma lista de pedidos, começando em Python e evoluindo para SQL, n8n e IA.",
            ],
          },
        ],
      },
      {
        titulo: "Formação",
        blocos: [
          { texto: "Bacharelado em Ciência da Computação · Universidade Cruzeiro do Sul (EaD) · set/2026 – jun/2030 (previsão)" },
        ],
      },
      {
        titulo: "Habilidades",
        blocos: [
          {
            itens: [
              "IA aplicada: agentes de IA (Claude Code, Aside), revisão do que eles fazem",
              "Suporte e implantação: Windows, Microsoft 365, acesso remoto, redes, análise de logs, documentação",
              "Em estudo: Python; na sequência, SQL e n8n. Noções de APIs, HTTP, JSON, Git e GitHub",
            ],
          },
        ],
      },
      {
        titulo: "Certificados e idiomas",
        blocos: [
          {
            itens: [
              "EF SET English Certificate, nota 44 (B1), dez/2026",
              "Cisco Networking Academy: Conceitos Básicos de Redes (04/2025) e Introdução à Cibersegurança (05/2025)",
              "TryHackMe: trilha Pre Security (08/2025)",
              "Português nativo · Inglês intermediário (B1), forte em leitura técnica",
            ],
          },
        ],
      },
    ],
  },
  en: {
    titulo: "Process automation with AI | IT support and implementation | Computer Science student",
    secoes: [
      {
        titulo: "Summary",
        blocos: [
          {
            texto:
              "Computer Science student with a year and a half in IT support and implementation. I like connecting tools and taking manual work out of processes. At work, I started using AI to automate fixes I used to do by hand, always reviewing what was done. I follow an automation study plan that starts with Python and moves on to SQL and n8n. I am looking for an internship or junior role in automation and AI operations.",
          },
        ],
      },
      {
        titulo: "Experience",
        blocos: [
          {
            nome: "Implementation and Helpdesk Analyst · Speedpro Consultoria (contractor) · Jun 2025 – present",
            texto: "Assigned to a corporate client.",
            itens: [
              "I use an AI agent in the browser to automate fixes I used to do by hand, and I review the result.",
              "I use AI to write PowerShell scripts that support helpdesk routines.",
              "I diagnose incidents in Windows, Microsoft 365, remote access, networks and business software.",
              "I analyze logs and recurring failures and document the procedures for reuse.",
              "I keep track of equipment, licenses and IT assets in a spreadsheet.",
            ],
          },
          {
            nome: "Performance Analyst · Aloha011 (fashion retail) · Apr 2024 – Feb 2025",
            itens: [
              "I tracked sales metrics in Google Sheets and analyzed deviations.",
              "I mapped failures in customer relationships and proposed an improvement the team adopted.",
            ],
          },
        ],
      },
      {
        titulo: "Personal projects (built with AI assistance)",
        blocos: [
          {
            itens: [
              "Grimoire: open catalog of skills and workflows for AI agents. github.com/Migliatti/grimoire",
              "Support triage: n8n workflow that classifies tickets by category, priority and SLA. github.com/Migliatti/n8n-support-triage",
              "Lead Clock: n8n prototype that answers leads and measures the response time. github.com/Migliatti/relogio-do-lead",
              "Request classifier (in progress): study project that will tell what is urgent in a list of requests, starting in Python and moving on to SQL, n8n and AI.",
            ],
          },
        ],
      },
      {
        titulo: "Education",
        blocos: [
          { texto: "Bachelor's degree in Computer Science · Universidade Cruzeiro do Sul (distance learning) · Sep 2026 – Jun 2030 (expected)" },
        ],
      },
      {
        titulo: "Skills",
        blocos: [
          {
            itens: [
              "Applied AI: AI agents (Claude Code, Aside), reviewing what they do",
              "Support and implementation: Windows, Microsoft 365, remote access, networks, log analysis, documentation",
              "Studying: Python; next, SQL and n8n. Basics of APIs, HTTP, JSON, Git and GitHub",
            ],
          },
        ],
      },
      {
        titulo: "Certificates and languages",
        blocos: [
          {
            itens: [
              "EF SET English Certificate, score 44 (B1), Dec 2026",
              "Cisco Networking Academy: Networking Basics (04/2025) and Introduction to Cybersecurity (05/2025)",
              "TryHackMe: Pre Security path (08/2025)",
              "Native Portuguese · Intermediate English (B1), strong in technical reading",
            ],
          },
        ],
      },
    ],
  },
};

function lerJson(...partes) {
  return JSON.parse(readFileSync(path.join(CONTEUDO, ...partes), "utf8"));
}

// ---------------------------------------------------------------------------
// Montagem das linhas do CV

function linhasDoCv(lang) {
  const contato = lerJson("contato", "contato.json");
  const semProtocolo = (url) => url.replace(/^https:\/\/(www\.)?/, "");

  const linhas = [];
  const paragrafo = (texto, extra = {}) => linhas.push({ texto, fonte: "F1", tamanho: 10, antes: 2, ...extra });

  linhas.push({ texto: lerJson("home", `${lang}.json`).nome, fonte: "F2", tamanho: 20, antes: 0 });
  paragrafo(TEXTOS[lang].titulo, { antes: 5 });
  paragrafo(`São Paulo, SP · ${contato.email} · ${semProtocolo(contato.linkedin)}`, { antes: 5 });
  paragrafo(`${semProtocolo(contato.github)} · migliatti.vercel.app`);

  for (const { titulo, blocos } of TEXTOS[lang].secoes) {
    linhas.push({ texto: titulo, fonte: "F2", tamanho: 12, antes: 11 });
    for (const { nome, texto, itens = [] } of blocos) {
      if (nome) paragrafo(nome, { fonte: "F2", antes: 5 });
      if (texto) paragrafo(texto, { antes: 3 });
      for (const item of itens) paragrafo(`•  ${item}`, { recuo: 10 });
    }
  }

  return linhas;
}

// ---------------------------------------------------------------------------
// Escrita do PDF

const LARGURA = 595;
const ALTURA = 842;
const MARGEM = 45;

/** Caracteres fora do ASCII que existem em WinAnsiEncoding além de Latin-1. */
const WIN_ANSI = { "–": 0x96, "—": 0x97, "•": 0x95, "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94, "…": 0x85 };

function textoPdf(texto) {
  let saida = "";
  for (const c of texto) {
    const codigo = WIN_ANSI[c] ?? c.codePointAt(0);
    if (codigo > 0xff) throw new Error(`Caractere sem suporte no CV: "${c}"`);
    if (c === "(" || c === ")" || c === "\\") saida += `\\${c}`;
    else if (codigo < 0x20 || codigo > 0x7e) saida += `\\${codigo.toString(8).padStart(3, "0")}`;
    else saida += c;
  }
  return `(${saida})`;
}

/** Quebra aproximada pela largura média da Helvetica (conservadora). */
function quebrar(texto, tamanho, largura) {
  const maximo = Math.floor(largura / (tamanho * 0.47));
  const linhas = [];
  let atual = "";
  for (const palavra of texto.split(" ")) {
    const candidato = atual === "" ? palavra : `${atual} ${palavra}`;
    if (candidato.length > maximo && atual !== "") {
      linhas.push(atual);
      atual = palavra;
    } else {
      atual = candidato;
    }
  }
  if (atual !== "") linhas.push(atual);
  return linhas;
}

function paginas(linhas) {
  const resultado = [[]];
  let y = ALTURA - MARGEM;
  for (const linha of linhas) {
    const recuo = linha.recuo ?? 0;
    const pedacos = quebrar(linha.texto, linha.tamanho, LARGURA - 2 * MARGEM - recuo);
    y -= linha.antes;
    pedacos.forEach((pedaco, i) => {
      const altura = linha.tamanho * 1.25;
      if (y - altura < MARGEM) {
        resultado.push([]);
        y = ALTURA - MARGEM;
      }
      y -= altura;
      // Continuação de item com marcador fica alinhada ao texto.
      const x = MARGEM + recuo + (i > 0 && linha.texto.startsWith("•") ? 10 : 0);
      resultado.at(-1).push(
        `BT /${linha.fonte} ${linha.tamanho} Tf ${x} ${y.toFixed(1)} Td ${textoPdf(pedaco)} Tj ET`,
      );
    });
  }
  return resultado;
}

function montarPdf(linhas, lang) {
  const objetos = [];
  const adicionar = (corpo) => objetos.push(corpo) && objetos.length;

  const catalogo = adicionar(null);
  const arvore = adicionar(null);
  const helvetica = adicionar("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  const negrito = adicionar("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");

  const folhas = paginas(linhas);
  if (folhas.length > 1) throw new Error(`O CV público (${lang}) passou de uma página`);
  const filhos = folhas.map((comandos) => {
    const stream = comandos.join("\n");
    const conteudo = adicionar(`<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`);
    return adicionar(
      `<< /Type /Page /Parent ${arvore} 0 R /MediaBox [0 0 ${LARGURA} ${ALTURA}] ` +
        `/Resources << /Font << /F1 ${helvetica} 0 R /F2 ${negrito} 0 R >> >> /Contents ${conteudo} 0 R >>`,
    );
  });

  objetos[catalogo - 1] = `<< /Type /Catalog /Pages ${arvore} 0 R /Lang (${lang === "pt" ? "pt-BR" : "en"}) >>`;
  objetos[arvore - 1] = `<< /Type /Pages /Kids [${filhos.map((f) => `${f} 0 R`).join(" ")}] /Count ${filhos.length} >>`;
  const info = adicionar(`<< /Title ${textoPdf(`${linhas[0].texto} - CV`)} /Author ${textoPdf(linhas[0].texto)} >>`);

  let pdf = "%PDF-1.4\n";
  const posicoes = [];
  objetos.forEach((corpo, i) => {
    posicoes.push(Buffer.byteLength(pdf, "latin1"));
    pdf += `${i + 1} 0 obj\n${corpo}\nendobj\n`;
  });
  const inicioXref = Buffer.byteLength(pdf, "latin1");
  pdf += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n`;
  for (const posicao of posicoes) pdf += `${String(posicao).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objetos.length + 1} /Root ${catalogo} 0 R /Info ${info} 0 R >>\nstartxref\n${inicioXref}\n%%EOF\n`;
  return Buffer.from(pdf, "latin1");
}

const contato = lerJson("contato", "contato.json");
for (const lang of Object.keys(TEXTOS)) {
  const destino = path.join(PUBLICO, contato.cvPublico[lang]);
  mkdirSync(path.dirname(destino), { recursive: true });
  writeFileSync(destino, montarPdf(linhasDoCv(lang), lang));
  console.log(`CV público (${lang}): ${path.relative(RAIZ, destino)}`);
}

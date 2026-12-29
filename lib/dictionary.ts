// Idiomas do Portfólio e textos da interface (rótulos, seletor de idioma).
// O conteúdo em si (Posicionamento, projetos, experiência...) vem do módulo
// de conteúdo em `lib/content`.

import type { Assunto, Urgencia } from "./triagem";

export const locales = ["pt", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "pt";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export type Dictionary = {
  /** Valor do atributo `lang` do documento. */
  htmlLang: string;
  /** Rótulo curto exibido no seletor de idioma. */
  label: string;
  /** Nome do idioma, usado como descrição acessível no seletor. */
  languageName: string;
  languageSelectorLabel: string;
  /** Rótulo da navegação por seção na barra fixa da home. */
  navegacaoDasSecoes: string;
  /** Botão hambúrguer da barra no celular. */
  menu: string;
  /** Link de atalho para pular direto ao conteúdo (teclado). */
  pularParaConteudo: string;
  /** Rótulos da home e do Estudo de caso. */
  projetosEmDestaque: string;
  verEstudoDeCaso: string;
  verDemo: string;
  /** Rótulos dos botões do hero. */
  falarComigo: string;
  verProjetos: string;
  /** Fato da Hero: o que ele já automatiza hoje, em uma frase. */
  fatoDaHero: string;
  /** Vaga que ele busca e onde, logo abaixo do fato. */
  buscaDaHero: string;
  /** Sonda da Hero: o que cada peça representa, na ordem da montagem, e a frase final. */
  sonda: { pecas: { nome: string; descricao: string }[]; missao: string };
  /** Triagem de chamados que roda na página (lib/triagem.ts). */
  triagem: {
    convite: string;
    campo: string;
    exemplos: { nome: string; texto: string }[];
    rotuloDosExemplos: string;
    assunto: string;
    urgencia: string;
    prazo: string;
    assuntos: Record<Assunto, string>;
    urgencias: Record<Urgencia, string>;
    horas: (n: number) => string;
    palavras: string;
    semPalavras: string;
    curto: string;
  };
  /** Linha do fechamento (Contato), sob o título. */
  linhaDoFechamento: string;
  /** Rodapé em colunas: títulos das colunas. */
  colunasDoRodape: { secoes: string; canais: string };
  repositorio: string;
  voltar: string;
  rodape: { voltarAoTopo: string };
  problema: string;
  decisoes: string;
  stack: string;
  resultado: string;
  aprendizado: string;
  evidencias: string;
  usoDeIA: string;
  /** Marca visível de imagem desenhada, que não é captura de tela. */
  ilustracao: string;
  /** Rótulo do link para o arquivo de um trecho de código no repositório. */
  verNoRepositorio: string;
  /** Rótulo do resultado de testes. */
  resultadoDosTestes: string;
  /** Aviso só para leitor de tela em links que abrem outra aba. */
  abreEmNovaAba: string;
  /** Marca de texto ainda não revisado (até a revisão final). */
  rascunho: string;
  avisoRascunho: string;
  /** Títulos das seções de currículo da home. */
  secoes: {
    experiencia: string;
    competencias: string;
    formacao: string;
  };
  /** Rótulos curtos das âncoras da barra fixa da home. */
  barra: {
    projetos: string;
    experiencia: string;
    competencias: string;
  };
  /** Rótulo da previsão de conclusão da Formação. */
  previsaoDeConclusao: string;
  outrosProjetos: {
    titulo: string;
    emDesenvolvimento: string;
    repositorio: string;
    demo: string;
  };
};

const dictionaries: Record<Locale, Dictionary> = {
  pt: {
    htmlLang: "pt-BR",
    label: "PT",
    languageName: "Português",
    languageSelectorLabel: "Idioma",
    navegacaoDasSecoes: "Seções",
    menu: "Menu",
    pularParaConteudo: "Pular para o conteúdo",
    projetosEmDestaque: "Projetos",
    verEstudoDeCaso: "Ler estudo de caso",
    verDemo: "Ver demo",
    falarComigo: "Falar comigo",
    verProjetos: "Ver projetos",
    fatoDaHero: "No suporte de TI, um agente de IA já faz correções que eu fazia à mão. Eu reviso o resultado.",
    buscaDaHero: "Busco estágio ou vaga júnior em automação e operações com IA. Remoto ou híbrido em São Paulo.",
    sonda: {
      pecas: [
        { nome: "Implementação", descricao: "Entender como o trabalho é feito hoje, antes de mudar." },
        { nome: "IA", descricao: "Fazer a parte repetitiva, com uma pessoa revisando." },
        { nome: "Automação", descricao: "Deixar rodando e avisar quando algo falha." },
      ],
      missao: "A máquina repete. Eu confiro.",
    },
    triagem: {
      convite: "Teste aqui: escolha um exemplo ou escreva um chamado. É a mesma regra do projeto, rodando no seu navegador. Nada do que você digita é enviado.",
      campo: "Texto do chamado",
      rotuloDosExemplos: "Exemplos",
      exemplos: [
        { nome: "Sem internet", texto: "Sem internet. A rede está fora do ar e todos estão parados no escritório." },
        { nome: "Conta bloqueada", texto: "Conta bloqueada. Preciso entrar hoje na reunião e minha senha foi bloqueada, é urgente." },
        { nome: "Instalar programa", texto: "Quero instalar o programa de planilhas no meu notebook quando possível." },
        { nome: "Cadeira nova", texto: "Gostaria de saber como solicitar uma cadeira nova para a mesa." },
      ],
      assunto: "Assunto",
      urgencia: "Urgência",
      prazo: "Responder em até",
      assuntos: { access: "Acesso", network: "Rede", email: "E-mail", hardware: "Equipamento", software: "Programa", other: "Outro" },
      urgencias: { critical: "Crítica", high: "Alta", normal: "Normal" },
      horas: (n) => (n === 1 ? "1 hora" : `${n} horas`),
      palavras: "Palavras que decidiram",
      semPalavras: "nenhuma conhecida, então vai para a fila normal",
      curto: "Escreva pelo menos 10 caracteres para o chamado ser classificado.",
    },
    linhaDoFechamento: "Tem trabalho repetitivo demais no seu processo? Me escreve contando como ele é feito hoje.",
    colunasDoRodape: { secoes: "Nesta página", canais: "Canais" },
    repositorio: "Repositório",
    voltar: "Voltar para a home",
    rodape: { voltarAoTopo: "Voltar ao topo" },
    problema: "Problema",
    decisoes: "Decisões",
    stack: "Stack",
    resultado: "Resultado",
    aprendizado: "Aprendizado",
    evidencias: "Evidências",
    usoDeIA: "Como usei IA",
    ilustracao: "Ilustração",
    verNoRepositorio: "Ver no repositório",
    resultadoDosTestes: "Resultado dos testes",
    abreEmNovaAba: "(abre em nova aba)",
    rascunho: "Rascunho",
    avisoRascunho: "Rascunho: texto ainda em revisão.",
    secoes: {
      experiencia: "Experiência profissional",
      competencias: "Competências",
      formacao: "Formação",
    },
    barra: {
      projetos: "Projetos",
      experiencia: "Experiência",
      competencias: "Competências",
    },
    previsaoDeConclusao: "Previsão de conclusão",
    outrosProjetos: {
      titulo: "Outros projetos",
      emDesenvolvimento: "em desenvolvimento",
      repositorio: "Repositório",
      demo: "Demo",
    },
  },
  en: {
    htmlLang: "en",
    label: "EN",
    languageName: "English",
    languageSelectorLabel: "Language",
    navegacaoDasSecoes: "Sections",
    menu: "Menu",
    pularParaConteudo: "Skip to content",
    projetosEmDestaque: "Projects",
    verEstudoDeCaso: "Read case study",
    verDemo: "View demo",
    falarComigo: "Talk to me",
    verProjetos: "See projects",
    fatoDaHero: "In IT support, an AI agent already makes fixes I used to do by hand. I review the result.",
    buscaDaHero: "Looking for an internship or junior role in automation and AI operations. Remote or hybrid in São Paulo.",
    sonda: {
      pecas: [
        { nome: "Implementation", descricao: "Understand how the work is done today, before changing it." },
        { nome: "AI", descricao: "Do the repetitive part, with a person reviewing." },
        { nome: "Automation", descricao: "Keep it running and flag it when something fails." },
      ],
      missao: "The machine repeats. I check.",
    },
    triagem: {
      convite: "Try it here: pick an example or write a ticket. It is the project's own rule, running in your browser. Nothing you type is sent.",
      campo: "Ticket text",
      rotuloDosExemplos: "Examples",
      exemplos: [
        { nome: "No internet", texto: "No internet. The network is down and the whole team is stuck at the office." },
        { nome: "Locked account", texto: "Account locked. I need to join a meeting today and my password was locked, it's urgent." },
        { nome: "Install a program", texto: "I would like to install the spreadsheet program on my laptop when possible." },
        { nome: "New chair", texto: "I would like to know how to request a new chair for my desk." },
      ],
      assunto: "Subject",
      urgencia: "Urgency",
      prazo: "Reply within",
      assuntos: { access: "Access", network: "Network", email: "Email", hardware: "Hardware", software: "Software", other: "Other" },
      urgencias: { critical: "Critical", high: "High", normal: "Normal" },
      horas: (n) => (n === 1 ? "1 hour" : `${n} hours`),
      palavras: "Words that decided it",
      semPalavras: "none it knows, so it joins the normal queue",
      curto: "Write at least 10 characters for the ticket to be classified.",
    },
    linhaDoFechamento: "Too much repetitive work in your process? Write to me and tell me how it is done today.",
    colunasDoRodape: { secoes: "On this page", canais: "Channels" },
    repositorio: "Repository",
    voltar: "Back to home",
    rodape: { voltarAoTopo: "Back to top" },
    problema: "Problem",
    decisoes: "Decisions",
    stack: "Stack",
    resultado: "Result",
    aprendizado: "Learnings",
    evidencias: "Evidence",
    usoDeIA: "How I used AI",
    ilustracao: "Illustration",
    verNoRepositorio: "View in repository",
    resultadoDosTestes: "Test result",
    abreEmNovaAba: "(opens in a new tab)",
    rascunho: "Draft",
    avisoRascunho: "Draft: text still under review.",
    secoes: {
      experiencia: "Work experience",
      competencias: "Skills",
      formacao: "Education",
    },
    barra: {
      projetos: "Projects",
      experiencia: "Experience",
      competencias: "Skills",
    },
    previsaoDeConclusao: "Expected completion",
    outrosProjetos: {
      titulo: "Other projects",
      emDesenvolvimento: "in development",
      repositorio: "Repository",
      demo: "Demo",
    },
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

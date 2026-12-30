// Modelo do conteúdo do Portfólio, já validado e resolvido para um idioma.
// Os termos seguem o CONTEXT.md.

export const tiposDeProjeto = ["destaque", "outro"] as const;
/** `destaque` = Projeto em destaque (sempre tem Estudo de caso); `outro` = Outro projeto (pode ter). */
export type TipoDeProjeto = (typeof tiposDeProjeto)[number];

export const estadosDeProjeto = ["concluido", "em-desenvolvimento", "evolucao-constante", "abandonado"] as const;
export type EstadoDeProjeto = (typeof estadosDeProjeto)[number];

export const tiposDeEvidencia = [
  "captura",
  "ilustracao",
  "gif",
  "codigo",
  "testes",
  "repositorio",
] as const;
export type TipoDeEvidencia = (typeof tiposDeEvidencia)[number];

/** Desenhos em HTML de components/Desenho.tsx. */
export const desenhos = [
  "grimoire-catalogo",
  "grimoire-empacotamento",
  "labreserve-arquitetura",
  "labreserve-fluxo-de-reserva",
  "triagem-fluxo",
  "relogio-do-lead-fluxo",
] as const;
export type NomeDoDesenho = (typeof desenhos)[number];

/**
 * O que substitui o Demo quando não há um.
 *
 * - `ilustracao`: desenho feito por nós (não é captura de tela). `desenho` diz
 *   qual (components/Desenho.tsx), no lugar da `url`, e `alt` é obrigatório.
 * - `captura`/`gif`: imagem do projeto rodando, com URL local ou http(s),
 *   `alt` e dimensões originais (`largura`/`altura`) obrigatórios.
 * - `codigo`: `trecho` é o código exibido; `url` leva ao arquivo no repositório.
 * - `testes`: `saida` é o resultado real da execução, quando disponível.
 */
export type Evidencia = {
  tipo: TipoDeEvidencia;
  /**
   * Texto do link da Evidência (trecho de código, testes, repositório), por
   * idioma. Evidência visual não tem legenda: o que a imagem mostra vai no `alt`.
   */
  legenda?: string;
  /** Obrigatória em toda Evidência, menos em `ilustracao`. */
  url?: string;
  /** Obrigatório em `ilustracao`. */
  desenho?: NomeDoDesenho;
  /** Texto alternativo por idioma (obrigatório em toda Evidência visual). */
  alt?: string;
  /** Dimensões originais em pixels (obrigatórias em `captura` e `gif`). */
  largura?: number;
  altura?: number;
  /** Código exibido (obrigatório em `codigo`). */
  trecho?: string;
  /** Saída real da execução dos testes. */
  saida?: string;
};

/** Link para um arquivo real do repositório do próprio projeto. */
export type LinkDeArquivo = {
  rotulo: string;
  /** `<repositorio>/blob/<ref>/<caminho>`. */
  url: string;
};

/**
 * Como a IA foi usada no projeto (harness, CONTEXT.md, ADRs, testes...).
 * Só afirma o que os arquivos linkados mostram.
 */
export type UsoDeIA = {
  texto: string;
  links: LinkDeArquivo[];
};

export type EstudoDeCaso = {
  problema: string;
  decisoes: string[];
  resultado: string;
  aprendizado: string;
  usoDeIA: UsoDeIA;
};

type ProjetoBase = {
  id: string;
  estado: EstadoDeProjeto;
  titulo: string;
  resumo: string;
  stack: string[];
  repositorio: string;
  /** Endereço do Demo, quando o projeto está publicado online. */
  demo?: string;
  evidencias: Evidencia[];
};

/** O que o projeto muda, em dois números e uma explicação para quem não é da área. */
export type Prova = {
  de: string;
  deRotulo: string;
  para: string;
  paraRotulo: string;
  texto: string;
};

export type ProjetoEmDestaque = ProjetoBase & {
  tipo: "destaque";
  prova: Prova;
  estudoDeCaso: EstudoDeCaso;
};

/** A prova e o Estudo de caso vêm juntos, ou nenhum dos dois (ADR 0015). */
export type OutroProjeto = ProjetoBase & {
  tipo: "outro";
  prova?: Prova;
  estudoDeCaso?: EstudoDeCaso;
};

export type Projeto = ProjetoEmDestaque | OutroProjeto;

/** Projeto com página de Estudo de caso, em destaque ou não. */
export type ProjetoComEstudo = Projeto & { prova: Prova; estudoDeCaso: EstudoDeCaso };

export type TextosHome = {
  nome: string;
  posicionamento: string;
  /** Título da página (aba do navegador / compartilhamento). */
  titulo: string;
  /** Descrição da página para SEO e compartilhamento. */
  descricao: string;
};

/** Um cargo da Experiência profissional. */
export type Cargo = {
  cargo: string;
  empresa: string;
  periodo: string;
  atividades: string[];
};

export type GrupoDeCompetencias = {
  nome: string;
  itens: string[];
};

/** Formação acadêmica e nível de inglês. */
export type Formacao = {
  curso: string;
  instituicao: string;
  /** Previsão de conclusão (mês/ano). */
  previsao: string;
  /** Frase honesta sobre o nível de inglês. */
  ingles: string;
};

/**
 * Canais de contato (e-mail, LinkedIn, GitHub) e o CV público do idioma.
 * Não há formulário nem telefone.
 */
export type CanaisDeContato = {
  /** Título da seção de contato. */
  titulo: string;
  /** Endereço de e-mail, exibido e usado em `mailto:`. */
  email: string;
  linkedin: string;
  github: string;
  /** Caminho público do PDF do CV público neste idioma (ex.: `/cv/...pdf`). */
  cvPublico: string;
  /** Rótulo do botão que baixa o CV público. */
  rotuloCvPublico: string;
};

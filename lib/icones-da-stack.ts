// Ícones reais das tecnologias da stack, em cor, servidos de `public/icones/stack/`.
//
// Os arquivos vieram de `scripts/icons.mjs` da taste-skill (conjunto `logos`,
// gilbarbara/logos, CC0; os de n8n e Node.js, da API do Iconify; créditos em `public/icones/stack/icons-credits.json`).
// Nada é buscado em runtime: a página só aponta para o arquivo local. Uma
// tecnologia sem ícone aqui aparece só com o nome; nunca um desenho feito à mão.

export type IconeDaStack = {
  /** Caminho público do SVG. */
  src: string;
  /** Dimensões do desenho recortado (proporção do arquivo). */
  largura: number;
  altura: number;
  /**
   * Forma do desenho: `larga` é logotipo de palavra (SQLite), que ganha um
   * ladrilho mais largo; `paisagem` fica um pouco maior no lado comprido.
   */
  forma?: "larga" | "paisagem";
};

const ICONES: Record<string, IconeDaStack> = {
  React: { src: "/icones/stack/react.svg", largura: 40, altura: 36 },
  Vite: { src: "/icones/stack/vitejs.svg", largura: 40, altura: 25, forma: "paisagem" },
  "Three.js": { src: "/icones/stack/threejs.svg", largura: 40, altura: 40 },
  JavaScript: { src: "/icones/stack/javascript.svg", largura: 40, altura: 40 },
  TypeScript: { src: "/icones/stack/typescript.svg", largura: 40, altura: 40 },
  Bun: { src: "/icones/stack/bun.svg", largura: 40, altura: 40 },
  NestJS: { src: "/icones/stack/nestjs.svg", largura: 40, altura: 40 },
  "Docker Compose": { src: "/icones/stack/docker.svg", largura: 40, altura: 40 },
  "Node.js": { src: "/icones/stack/nodejs-icon.svg", largura: 36, altura: 40 },
  n8n: { src: "/icones/stack/n8n-icon.svg", largura: 40, altura: 21, forma: "paisagem" },
  SQLite: { src: "/icones/stack/sqlite.svg", largura: 40, altura: 18, forma: "larga" },
  Python: { src: "/icones/stack/python.svg", largura: 40, altura: 40 },
  Markdown: { src: "/icones/stack/md.svg", largura: 40, altura: 40 },
  "Claude Code": { src: "/icones/stack/claude-code.svg", largura: 40, altura: 25, forma: "paisagem" },
  Codex: { src: "/icones/stack/codex.svg", largura: 40, altura: 40 },
};

/** Ícone real da tecnologia, ou `undefined` quando não há um. */
export function iconeDaStack(nome: string): IconeDaStack | undefined {
  return ICONES[nome];
}

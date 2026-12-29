// A sonda da Hero em poucas formas grandes: corpo, comando, anel, asas e motor.
// Só geometria, sem tela: quem desenha é sonda.ts. Tudo nasce ao longo do eixo
// x, com a proa em +x.

export type V3 = number[];

/** O que a superfície vira no terminal: tom de cinza, âmbar ou código correndo. */
export const TOM = 1;
export const AMBAR = 2;
export const CODIGO = 3;

type Material = { luz: number; brilho: number; tipo: number };

export type Face = {
  pts: V3[];
  cor: Material;
  /** Visível dos dois lados; `dentro` é o material do avesso. */
  dupla?: boolean;
  dentro?: Material;
  /** Quais lados viram contorno (todos por padrão). */
  tracos?: boolean[];
  n: V3;
  nv: V3[];
  i: number[];
  vista: boolean;
};
type FaceCrua = Pick<Face, "pts" | "cor" | "dupla" | "dentro" | "tracos">;

export type Aresta = { a: number; b: number; f: Face[]; sempre: boolean };
type Haste = { a: V3; b: V3; luz: number };

export type Peca = {
  /** De onde a peça vem, e em que trecho da montagem (0 a 1) ela chega. */
  de: V3;
  ini: number;
  fim: number;
  /** Índice do rótulo na lista da Hero e o ponto da peça que ele aponta. */
  rotulo?: number;
  ancora: V3;
  /** Gira em volta de x enquanto a sonda está viva. */
  gira: boolean;
  faces: Face[];
  hastes: { a: number; b: number; luz: number }[];
  v: V3[];
  arestas: Aresta[];
  /** Por quadro: posição na câmera, na tela e na luz. */
  cam: Float32Array;
  scr: Float32Array;
  som: Float32Array;
};

type Molde = { faces: FaceCrua[]; hastes: Haste[] };
type OpcoesDaPeca = Partial<Pick<Peca, "rotulo" | "ancora" | "gira">>;
type OpcoesDoTorno = Pick<FaceCrua, "dupla" | "dentro"> & {
  /** Quais anéis do perfil viram contorno (todos por padrão). */
  aneis?: (k: number) => boolean;
};

const TAU = Math.PI * 2;
export const ponto = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cruz = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const norma = (v: V3): V3 => {
  const m = Math.hypot(...v) || 1;
  return v.map((x) => x / m);
};

const BRANCO = { luz: 1, brilho: 0.15, tipo: TOM };
const CLARO = { luz: 0.84, brilho: 0.15, tipo: TOM };
const CINZA = { luz: 0.62, brilho: 0.3, tipo: TOM };
const METAL = { luz: 0.5, brilho: 0.6, tipo: TOM };
const GRAFITE = { luz: 0.2, brilho: 0.5, tipo: TOM };
const LENTE = { luz: 1, brilho: 0, tipo: AMBAR };
const TEXTO = { luz: 1, brilho: 0, tipo: CODIGO };

const molde = (): Molde => ({ faces: [], hastes: [] });

/** Constrói com `fazer` e leva o resultado para o lugar com `mapa`. */
function em(p: Molde, mapa: (q: V3) => V3, fazer: (t: Molde) => void) {
  const t = molde();
  fazer(t);
  for (const f of t.faces) p.faces.push({ ...f, pts: f.pts.map(mapa) });
}

/** Leva o eixo x para a direção de a até b (só rotação, para não virar as faces do avesso). */
function mira(a: V3, b: V3) {
  const w = norma(sub(b, a));
  const e = norma(cruz(Math.abs(w[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], w));
  const u = cruz(e, w);
  return (q: V3): V3 => a.map((v, i) => v + w[i] * q[0] + u[i] * q[1] + e[i] * q[2]);
}

/** Perfil [x, raio] girado em volta de x. O perfil anda no sentido de +x por fora. */
function torno(
  p: Molde,
  perfil: number[][],
  n: number,
  cor: Material | ((k: number, i: number) => Material),
  passo: number,
  { aneis = () => true, ...lados }: OpcoesDoTorno = {},
) {
  const P = ([x, r]: number[], i: number) => polar(x, r, (i / n) * TAU);
  for (let k = 0; k < perfil.length - 1; k++) {
    for (let i = 0; i < n; i++) {
      p.faces.push({
        pts: [P(perfil[k], i), P(perfil[k], i + 1), P(perfil[k + 1], i + 1), P(perfil[k + 1], i)],
        cor: typeof cor === "function" ? cor(k, i) : cor,
        tracos: [aneis(k), (i + 1) % passo === 0, aneis(k + 1), i % passo === 0],
        ...lados,
      });
    }
  }
}

function polar(x: number, r: number, a: number): V3 {
  return [x, r * Math.cos(a), r * Math.sin(a)];
}

function cilindro(p: Molde, a: V3, b: V3, r: number) {
  const L = Math.hypot(...sub(b, a));
  em(p, mira(a, b), (t) => torno(t, [[0, 0], [0, r], [L, r], [L, 0]], 8, CLARO, 8));
}

/** As peças da sonda, na ordem em que os rótulos da Hero as citam. */
export function montarSonda(): Peca[] {
  const corpo = molde();
  torno(corpo, [[-2.4, 0], [-2.4, 0.42], [2.1, 0.42], [2.1, 0]], 24, CLARO, 6);
  for (const x of [-1.3, -0.2]) {
    torno(corpo, [[x - 0.12, 0.42], [x - 0.12, 0.54], [x + 0.12, 0.54], [x + 0.12, 0.42]], 24, CINZA, 24);
  }

  // Comando: uma esfera com o olho âmbar e uma antena.
  const comando = molde();
  const centro = 3;
  const esfera = Array.from({ length: 25 }, (_, k) => {
    const a = (k / 24 - 0.5) * Math.PI;
    return [centro + Math.sin(a) * 1.15, Math.cos(a) * 1.15];
  });
  torno(comando, esfera, 40, BRANCO, 40, { aneis: (k) => k === 9 });
  const olhar = norma([0.56, 0.16, 0.82]);
  const olho = [olhar[0] + centro, olhar[1], olhar[2]];
  em(comando, mira(olho, olho.map((v, i) => v + olhar[i])), (t) => {
    torno(t, [[0, 0.56], [0.24, 0.52], [0.24, 0.34], [0.16, 0.32]], 32, (k) => (k === 2 ? GRAFITE : CINZA), 32, {
      aneis: (k) => k === 1 || k === 2,
    });
    torno(t, [[0.16, 0.32], [0.24, 0.2], [0.26, 0]], 32, LENTE, 32, { aneis: () => false });
  });
  comando.hastes.push({ a: [2.8, 1.1, 0], b: [2.5, 2, 0], luz: 0.8 });

  // Anel: código corre pela faixa de fora.
  const anel = molde();
  torno(anel, [[0.7, 1.5], [0.7, 1.88], [1.3, 1.88], [1.3, 1.5], [0.7, 1.5]], 60, (k, i) => (k === 1 && i % 15 ? TEXTO : BRANCO), 15);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.4;
    cilindro(anel, polar(1, 0.4, a), polar(1, 1.52, a), 0.1);
  }

  const asas = [-1, 1].map((lado) => {
    const asa = molde();
    const X = -1.3;
    const inclinar = ([x, y, z]: V3): V3 => {
      const u = x - X;
      return [X + u * Math.cos(0.42) + z * Math.sin(0.42), y, -u * Math.sin(0.42) + z * Math.cos(0.42)];
    };
    em(asa, inclinar, (t) => {
      cilindro(t, [X, lado * 0.5, 0], [X, lado * 0.85, 0], 0.09);
      for (let k = 0; k < 3; k++) {
        const y0 = lado * (0.85 + k * 0.72);
        const y1 = y0 + lado * 0.72;
        t.faces.push({
          pts: [[X - 0.85, y0, 0], [X + 0.85, y0, 0], [X + 0.85, y1, 0], [X - 0.85, y1, 0]],
          cor: TEXTO,
          dupla: true,
        });
      }
    });
    return preparar(asa, [-0.3, lado * 1.9, 0], 0.56, 0.84);
  });

  const motor = molde();
  torno(motor, [[-3.2, 0], [-3.2, 0.72], [-2.4, 0.72], [-2.4, 0]], 28, CINZA, 7);
  torno(motor, [[-4.1, 0.62], [-3.7, 0.45], [-3.2, 0.2]], 28, METAL, 28, {
    dupla: true,
    dentro: GRAFITE,
    aneis: (k) => k === 0,
  });

  return [
    preparar(corpo, [0, 0, 0], 0, 0.01, { rotulo: 0, ancora: [-0.5, -0.2, 0.4] }),
    preparar(comando, [1.9, 0, 0], 0.1, 0.34, { rotulo: 1, ancora: [3.62, 0.22, 0.84] }),
    preparar(anel, [0, 2.9, 0], 0.5, 0.82, { rotulo: 2, ancora: [1.2, -1.8, 0.55], gira: true }),
    ...asas,
    preparar(motor, [-1.8, 0, 0], 0.2, 0.44),
  ];
}

/** Fecha a peça: vértices e arestas sem repetição e normais suavizadas por vértice. */
function preparar(p: Molde, de: V3, ini: number, fim: number, extra: OpcoesDaPeca = {}): Peca {
  const v: V3[] = [];
  const pontos = new Map<string, number>();
  const cantos: Face[][] = [];
  const lados = new Map<string, Aresta>();
  const indice = (q: V3) => {
    const chave = q.map((x) => Math.round(x * 2000)).join();
    let i = pontos.get(chave);
    if (i === undefined) {
      i = v.push(q) - 1;
      pontos.set(chave, i);
      cantos.push([]);
    }
    return i;
  };

  const faces = p.faces.map((crua): Face => {
    const q = crua.pts;
    const n = q.length;
    const face: Face = {
      ...crua,
      n: norma(cruz(sub(q[Math.floor(n / 2)], q[0]), sub(q[Math.floor(n * 0.75)], q[Math.floor(n / 4)]))),
      nv: [],
      i: q.map(indice),
      vista: false,
    };
    face.i.forEach((a, j) => {
      cantos[a].push(face);
      const b = face.i[(j + 1) % n];
      if (a === b) return;
      const chave = a < b ? `${a},${b}` : `${b},${a}`;
      const lado = lados.get(chave) ?? { a, b, f: [], sempre: false };
      lado.f.push(face);
      lado.sempre ||= !face.tracos || face.tracos[j];
      lados.set(chave, lado);
    });
    return face;
  });
  for (const f of faces) {
    f.nv = f.i.map((k) =>
      norma(cantos[k].reduce((s, g) => (ponto(g.n, f.n) > 0.8 ? s.map((x, i) => x + g.n[i]) : s), [0, 0, 0])),
    );
  }
  const hastes = p.hastes.map(({ a, b, luz }) => ({ a: indice(a), b: indice(b), luz }));
  const vetor = () => new Float32Array(v.length * 3);
  return {
    ancora: [0, 0, 0],
    gira: false,
    ...extra,
    de,
    ini,
    fim,
    faces,
    hastes,
    v,
    arestas: [...lados.values()],
    cam: vetor(),
    scr: vetor(),
    som: vetor(),
  };
}

import { versaoParaEsteAparelho } from "../animacao/aparelho";
import { movimentoReduzido } from "../animacao/movimento-reduzido";
import type { PecaAnimada } from "../animacao/usePecaPreguicosa";
import { cruz, montarSonda, norma, ponto, sub, AMBAR, CODIGO, TOM, type Aresta, type Peca, type V3 } from "./sonda-modelo";

// Sonda da Hero, desenhada inteira em letras de terminal (ADR 0011). É 3D em
// canvas 2D, sem biblioteca: a cada quadro as peças são projetadas, iluminadas
// ponto a ponto e viram uma grade de caracteres. A rolagem monta a sonda e
// depois preenche o contorno; como o quadro depende só da posição da página,
// voltar mostra o mesmo que ir. Com movimento reduzido, um quadro parado.
//
// shortcut: tudo roda no processador; trocar por WebGL se pesar em celular.

/** Gravada na moldura; o e2e acha o chunk por ela. */
export const MARCA_DA_SONDA = "sonda-terminal";

const TAU = Math.PI * 2;
const lim = (v: number) => Math.min(1, Math.max(0, v));
const mist = (a: number, b: number, t: number) => a + (b - a) * t;
const trecho = (p: number, a: number, b: number) => {
  const t = lim((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const rgb = (v: number[]) => `rgb(${v.map(Math.round).join()})`;

// Sorteio com semente fixa: as estrelas são as mesmas em toda visita.
let semente = 7;
const acaso = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
const ESTRELAS = Array.from({ length: 150 }, () => [acaso(), acaso(), 0.35 + acaso() ** 4 * 1.5, 0.3 + acaso() * 0.7]);
const GRAO = Float32Array.from({ length: 128 * 128 }, acaso);
const grao = (x: number, y: number) => GRAO[(y & 127) * 128 + (x & 127)];

const TINTA = [226, 231, 234];
const FOGO = [255, 176, 46];
// Primeiro tom igual a --cor-cena (app/globals.css), para não haver emenda.
const CEU = [[13, 16, 22], [10, 12, 17], [5, 6, 9], [0, 0, 0]];
const corDoCeu = (t: number) => {
  const x = lim(t) * 3;
  const i = Math.min(2, Math.floor(x));
  return rgb(CEU[i].map((v, k) => mist(v, CEU[i + 1][k], x - i)));
};

const LUZ = norma([0.42, 0.62, 0.66]);
const CONTRALUZ = norma([-0.85, 0.2, -0.3]);
const REFLEXO = norma([-0.3, -1, 0.25]);
const MEIO = norma([LUZ[0], LUZ[1], LUZ[2] + 1]);
const LU = norma(cruz([0, 1, 0], LUZ));
const LV = cruz(LUZ, LU);
/** Distância da câmera. */
const DIST = 14;
const LADO_DA_SOMBRA = 420;
const ALCANCE = 5.4;
const ESCALA_DA_SOMBRA = LADO_DA_SOMBRA / (2 * ALCANCE);

// Letras: do vazio ao cheio, as de código e os traços do contorno.
const RAMPA = " .:;+*xo%#@";
const SORTE = "01<>/\\{}[]$#*+=";
const FOLHA = RAMPA + SORTE + "-\\|/_";
const TRACOS = RAMPA.length + SORTE.length;
const CW = 7;
const CH = 12;
/** Quatro cinzas e o âmbar, na ordem dos tons do atlas. */
const TONS = [[84, 90, 100], [136, 142, 150], [194, 199, 203], [250, 251, 247], FOGO];
const TOM_AMBAR = 4;

/** Onde cada rótulo fica na tela larga (fração da largura e da altura). */
const LUGAR_DO_ROTULO = [[0.08, 0.78], [0.76, 0.12], [0.76, 0.78]];
const INICIO_DO_ROTULO = [0.12, 0.22, 0.36];

/** Quanto do contorno já virou terminal preenchido, pela rolagem (0 a 1). */
export const preenchido = (p: number) => lim((p - 0.5) / 0.22);

type Quadro = { escala: number; cx: number; cy: number; x0: number; x1: number; y0: number; y1: number };
type LuzNaPeca = { luz: V3; contra: V3; reflexo: V3; meio: V3; olho: V3 };

/** Pinta um triângulo guardando, por ponto, a superfície mais próxima. */
function triangulo(
  Z: Float32Array, l: number, h: number, S: Float32Array, a: number, b: number, c: number,
  pintar?: (i: number, s: number, t: number) => void,
) {
  const ax = S[a], ay = S[a + 1], az = S[a + 2];
  const bx = S[b], by = S[b + 1], bz = S[b + 2];
  const cx = S[c], cy = S[c + 1], cz = S[c + 2];
  const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  if (!area) return;
  const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5));
  const x1 = Math.min(l - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
  const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5));
  const y1 = Math.min(h - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
  const ux = (cy - ay) / area, vx = -(by - ay) / area;
  const uy = -(cx - ax) / area, vy = (bx - ax) / area;
  for (let y = y0; y <= y1; y++) {
    let s = (x0 + 0.5 - ax) * ux + (y + 0.5 - ay) * uy;
    let t = (x0 + 0.5 - ax) * vx + (y + 0.5 - ay) * vy;
    for (let x = x0, i = y * l + x0; x <= x1; x++, i++, s += ux, t += vx) {
      if (s < -1e-4 || t < -1e-4 || s + t > 1.0001) continue;
      const z = az + (bz - az) * s + (cz - az) * t;
      if (z <= Z[i]) continue;
      Z[i] = z;
      pintar?.(i, s, t);
    }
  }
}

const visivel = (e: Aresta) =>
  e.f.some((f) => f.vista) && (e.sempre || e.f.length === 1 || e.f.some((f) => f.vista !== e.f[0].vista));

function desenharLetras() {
  return TONS.map((cor) => {
    const folha = document.createElement("canvas");
    folha.width = FOLHA.length * CW * 2;
    folha.height = CH * 2;
    const x = folha.getContext("2d")!;
    x.scale(2, 2);
    x.font = "700 12px ui-monospace, Menlo, monospace";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillStyle = rgb(cor);
    [...FOLHA].forEach((l, i) => x.fillText(l, (i + 0.5) * CW, CH / 2 + 0.5));
    return folha;
  });
}

/** Liga a sonda ao quadro da Hero (`SondaDaHero`): canvas e lista de rótulos. */
export function iniciarSonda(quadro: HTMLElement): PecaAnimada {
  const tela = quadro.querySelector("canvas")!;
  const c = tela.getContext("2d")!;
  const cena = quadro.closest<HTMLElement>(".hero")!;
  const acoes = cena.querySelector<HTMLElement>(".hero-acoes")!;
  const rotulos = [...quadro.querySelectorAll<HTMLElement>("li")];
  // O CSS só alonga a cena nestas mesmas condições (app/home.css).
  const parado = movimentoReduzido() || !matchMedia("(scripting: enabled)").matches;
  const estreito = matchMedia("(max-width: 47.99rem)");
  const versao = versaoParaEsteAparelho();
  /** Intervalo entre quadros quando a página está parada, em ms. */
  const intervalo = versao === "leve" ? 90 : 40;

  const pecas = montarSonda();
  const luzes = new Map<Peca, LuzNaPeca>();
  const letras = desenharLetras();
  const sombra = new Float32Array(LADO_DA_SOMBRA ** 2);
  let W = 0, H = 0;
  /** Fim do texto da abertura, em px a partir do topo da cena. */
  let fimDoTexto = 0;
  /** Lado do ponto calculado, em px; no celular 1, senão o detalhe some. */
  let pixel = 2;
  // Planos do quadro: fundura (1 / distância), luz direta, luz difusa e tipo.
  let LM = 0, AM = 0;
  let fundura = new Float32Array(), direta = fundura, difusa = fundura;
  let tipo = new Uint8Array();

  /** Percorre uma linha da peça, avisando só os pontos que não estão escondidos. */
  function percorrer(p: Peca, a: number, b: number, folga: number, fn: (x: number, y: number, z: number) => void) {
    const S = p.scr;
    a *= 3;
    b *= 3;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(S[b] - S[a]), Math.abs(S[b + 1] - S[a + 1]))));
    for (let k = 0; k <= n; k++) {
      const x = mist(S[a], S[b], k / n), y = mist(S[a + 1], S[b + 1], k / n), z = mist(S[a + 2], S[b + 2], k / n);
      const X = x | 0, Y = y | 0;
      if (X < 1 || Y < 1 || X >= LM - 1 || Y >= AM - 1) continue;
      const i = Y * LM + X;
      const perto = Math.min(fundura[i], fundura[i - 1], fundura[i + 1], fundura[i - LM], fundura[i + LM]);
      if (z * (1 + folga) >= perto) fn(x, y, z);
    }
  }

  function pintarPlanos() {
    fundura.fill(0);
    for (const pc of pecas) {
      const { luz, contra, reflexo, meio, olho } = luzes.get(pc)!;
      for (const f of pc.faces) {
        f.vista = ponto(f.n, sub(olho, f.pts[0])) > 0;
        if (!f.vista && !f.dupla) continue;
        const s = f.vista ? 1 : -1;
        const mat = (!f.vista && f.dentro) || f.cor;
        const D = f.nv.map(
          (n) =>
            mat.luz * Math.max(0, s * ponto(n, luz)) * 1.12 +
            Math.max(0, s * ponto(n, meio)) ** 20 * mat.brilho * 0.7,
        );
        const A = f.nv.map(
          (n) =>
            mat.luz *
            (0.035 + Math.max(0, s * ponto(n, contra)) * 0.5 + Math.max(0, s * ponto(n, reflexo)) * 0.24),
        );
        for (let k = 1; k < f.i.length - 1; k++) {
          triangulo(fundura, LM, AM, pc.scr, f.i[0] * 3, f.i[k] * 3, f.i[k + 1] * 3, (i, u, v) => {
            direta[i] = D[0] + (D[k] - D[0]) * u + (D[k + 1] - D[0]) * v;
            difusa[i] = A[0] + (A[k] - A[0]) * u + (A[k + 1] - A[0]) * v;
            tipo[i] = mat.tipo;
          });
        }
        if (f.dupla) f.vista = true;
      }
    }
  }

  /** Tom de cada ponto da sonda, com sombra projetada, no recorte que ela ocupa. */
  function iluminar(q: Quadro) {
    sombra.fill(-99);
    for (const pc of pecas) {
      const { cam, som } = pc;
      for (let i = 0; i < cam.length; i += 3) {
        const v = [cam[i], cam[i + 1], cam[i + 2]];
        som[i] = (ponto(v, LU) + ALCANCE) * ESCALA_DA_SOMBRA;
        som[i + 1] = (ponto(v, LV) + ALCANCE) * ESCALA_DA_SOMBRA;
        som[i + 2] = ponto(v, LUZ);
      }
      for (const { i } of pc.faces) {
        for (let k = 1; k < i.length - 1; k++) {
          triangulo(sombra, LADO_DA_SOMBRA, LADO_DA_SOMBRA, som, i[0] * 3, i[k] * 3, i[k + 1] * 3);
        }
      }
    }
    pintarPlanos();

    const x = Math.max(0, Math.floor(q.x0) - 2), y = Math.max(0, Math.floor(q.y0) - 2);
    const l = Math.max(1, Math.min(LM, Math.ceil(q.x1) + 3) - x), a = Math.max(1, Math.min(AM, Math.ceil(q.y1) + 3) - y);
    const tom = new Float32Array(l * a);
    for (let j = 0; j < a; j++) {
      for (let i = 0; i < l; i++) {
        const k = (y + j) * LM + x + i, w = fundura[k];
        if (!w) continue;
        const u = pixel / (DIST * w * q.escala);
        const X = (x + i + 0.5 - q.cx / pixel) * u, Y = -(y + j + 0.5 - q.cy / pixel) * u, Z = DIST - 1 / w;
        const sx = ((X * LU[0] + Y * LU[1] + Z * LU[2] + ALCANCE) * ESCALA_DA_SOMBRA) | 0;
        const sy = ((X * LV[0] + Y * LV[1] + Z * LV[2] + ALCANCE) * ESCALA_DA_SOMBRA) | 0;
        const fora = sx < 0 || sy < 0 || sx >= LADO_DA_SOMBRA || sy >= LADO_DA_SOMBRA;
        const claro = fora || sombra[sy * LADO_DA_SOMBRA + sx] <= X * LUZ[0] + Y * LUZ[1] + Z * LUZ[2] + 0.07;
        tom[j * l + i] = difusa[k] + (claro ? direta[k] : 0);
      }
    }

    // Emendas das placas escurecem; hastes acendem.
    const marca = (X: number, Y: number, fn: (i: number, k: number) => void) => {
      const i = (X | 0) - x, j = (Y | 0) - y;
      if (i >= 0 && j >= 0 && i < l && j < a) fn(j * l + i, (Y | 0) * LM + (X | 0));
    };
    const visto = new Uint8Array(l * a);
    for (const pc of pecas) {
      for (const e of pc.arestas) {
        if (!e.sempre || !visivel(e)) continue;
        percorrer(pc, e.a, e.b, 0.002, (X, Y) =>
          marca(X, Y, (i, k) => {
            if (visto[i] || tipo[k] !== TOM || !fundura[k]) return;
            visto[i] = 1;
            tom[i] *= 0.42;
          }),
        );
      }
    }
    for (const pc of pecas) {
      for (const h of pc.hastes) {
        percorrer(pc, h.a, h.b, 0.003, (X, Y, z) =>
          marca(X, Y, (i, k) => {
            tom[i] = h.luz;
            tipo[k] = TOM;
            fundura[k] = Math.max(fundura[k], z);
          }),
        );
      }
    }
    return { x, y, l, a, tom };
  }

  /**
   * Uma grade de letras só, do começo ao fim: primeiro o contorno cru, depois o
   * preenchimento avança da popa à proa.
   */
  function terminal(q: Quadro, cheio: number, tempo: number) {
    const e = estreito.matches ? 0.62 : 1;
    const cw = CW * e, ch = CH * e;
    const r = iluminar(q);
    const col = Math.ceil(W / cw), n = col * Math.ceil(H / ch);
    const area = (cw * ch) / pixel / pixel;
    const soma = new Float32Array(n), conta = new Uint16Array(n), ouro = new Uint16Array(n), codigo = new Uint16Array(n);
    // Cinco direções de traço por casa: horizontal, duas diagonais, vertical e base.
    const lado = new Uint16Array(n * 5);
    const casa = (x: number, y: number) => Math.floor((y * pixel) / ch) * col + Math.floor((x * pixel) / cw);

    for (let y = r.y; y < r.y + r.a; y++) {
      for (let x = r.x; x < r.x + r.l; x++) {
        const k = y * LM + x;
        if (!fundura[k]) continue;
        const i = casa(x + 0.5, y + 0.5);
        conta[i]++;
        if (tipo[k] === AMBAR) ouro[i]++;
        else if (tipo[k] === CODIGO) codigo[i]++;
        else soma[i] += lim(r.tom[(y - r.y) * r.l + x - r.x]);
      }
    }
    for (const pc of pecas) {
      const S = pc.scr;
      const marca = (a: number, b: number) => {
        const angulo = Math.atan2(S[b * 3 + 1] - S[a * 3 + 1], S[b * 3] - S[a * 3]);
        const v = Math.round((angulo / Math.PI) * 4 + 4) % 4;
        percorrer(pc, a, b, 0.004, (x, y) => {
          const i = casa(x, y);
          if (i >= 0 && i < n) lado[i * 5 + (v === 0 && (y * pixel) % ch > ch * 0.62 ? 4 : v)]++;
        });
      };
      for (const a of pc.arestas) if (visivel(a)) marca(a.a, a.b);
      for (const h of pc.hastes) marca(h.a, h.b);
    }

    const x0 = q.x0 * pixel, vao = (q.x1 - q.x0) * pixel || 1, bate = Math.floor(tempo * 8);
    const letra = (k: number, tom: number, x: number, y: number) =>
      c.drawImage(letras[tom], k * CW * 2, 0, CW * 2, CH * 2, x * cw, y * ch, cw, ch);
    const sorteada = (g: number) => RAMPA.length + Math.floor(g * SORTE.length);
    for (let i = 0; i < n; i++) {
      const x = i % col, y = (i / col) | 0;
      const passou = cheio * 1.3 - ((x * cw - x0) / vao + grao(x, y) * 0.12);
      const dentro = conta[i] > area * 0.45;
      let t = 0;
      for (let k = 1; k < 5; k++) if (lado[i * 5 + k] > lado[i * 5 + t]) t = k;
      const traco = lado[i * 5 + t] > 1;
      if (passou <= 0) {
        if (traco) letra(TRACOS + t, 2, x, y);
        continue;
      }
      if (dentro) {
        c.fillStyle = "rgb(7,8,11)";
        c.fillRect(x * cw, y * ch, cw + 0.5, ch + 0.5);
      }
      if (passou < 0.1 && dentro && cheio < 1) {
        letra(sorteada(grao(x + bate * 7, y + bate * 3)), TOM_AMBAR, x, y);
      } else if (ouro[i] > area * 0.4) {
        letra(RAMPA.length - 1, TOM_AMBAR, x, y);
      } else if (traco) {
        letra(TRACOS + t, 3, x, y);
      } else if (dentro && codigo[i] > conta[i] / 2) {
        const anda = x + Math.floor(tempo * (1 + (y & 1))), g = grao(anda, y * 7);
        if (g <= 0.3) continue;
        const tom = grao(anda >> 3, y * 5) > 0.93 ? TOM_AMBAR : g < 0.75 ? 0 : 1;
        letra(sorteada(grao(anda + 40, y * 7)), tom, x, y);
      } else if (dentro) {
        const v = lim(soma[i] / conta[i]);
        const k = Math.min(RAMPA.length - 1, Math.floor(v ** 0.8 * RAMPA.length));
        if (k) letra(k, Math.min(3, Math.floor(v * 4)), x, y);
      }
    }
  }

  function desenharCeu(p: number, ceu: number, fim: number) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, corDoCeu(ceu * 1.35));
    g.addColorStop(1, corDoCeu(ceu * 1.35 - 0.35));
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    const brilho = parado ? 0.5 : mist(0.25, 1, trecho(ceu, 0.2, 1));
    for (const [x, y, r, a] of estreito.matches ? ESTRELAS.slice(0, 70) : ESTRELAS) {
      c.fillStyle = `rgba(255,255,255,${a * brilho})`;
      c.beginPath();
      c.arc(x * W, ((y + p * r * 0.25) % 1) * H, r, 0, TAU);
      c.fill();
    }
    if (ceu <= 0.45) return;
    // O planeta: só a borda acesa, subindo e saindo por baixo.
    const R = Math.max(W, H) * 1.5, y = H * mist(0.86, 1.25, fim) + R, a = trecho(ceu, 0.45, 0.85);
    const b = c.createRadialGradient(W * 0.4, y, R * 0.985, W * 0.4, y, R * 1.06);
    b.addColorStop(0, `rgba(0,0,0,${a})`);
    b.addColorStop(0.18, `rgba(20,60,130,${a})`);
    b.addColorStop(0.25, `rgba(190,224,255,${a})`);
    b.addColorStop(0.32, `rgba(62,126,220,${a * 0.55})`);
    b.addColorStop(1, "rgba(20,60,140,0)");
    c.fillStyle = b;
    c.beginPath();
    c.arc(W * 0.4, y, R * 1.06, 0, TAU);
    c.fill();
  }

  /** O quadro inteiro para a posição `p` da rolagem (0 a 1). */
  function desenhar(p: number, tempo: number) {
    const cel = estreito.matches;
    const cheio = parado ? 1 : preenchido(p);
    const montagem = parado ? 1 : lim((p - 0.05) / 0.43);
    const ceu = parado ? 0 : lim((p - 0.53) / 0.24);
    const fim = trecho(p, 0.68, 0.95);
    const centro = parado ? 0 : trecho(p, 0.06, 0.3);
    desenharCeu(p, ceu, fim);

    const base = cel ? Math.min(W / 9.8, H / 15) : Math.min(W / 18.5, H / 11.6);
    const escala = base * mist(mist(1, cel ? 0.92 : 1.5, centro), cel ? 0.85 : 1.12, fim);
    const cx = W * (cel ? 0.5 : mist(mist(0.7, 0.5, centro), 0.73, fim));
    // No celular a sonda começa abaixo do texto; ela alcança uns 5,6 `base` acima do centro.
    const inicioCel = parado ? 0.5 : Math.max(0.78, (fimDoTexto + 5.6 * base) / H);
    const alturaCel = mist(mist(inicioCel, 0.45, centro), 0.36, fim);
    const cy = H * ((cel ? alturaCel : mist(mist(0.55, 0.52, centro), 0.47, fim)) + 0.015);
    const giro = mist(-0.35, -0.74, lim(p / 0.75)) - fim * 0.12 + Math.sin(tempo * 0.4) * 0.07 * cheio;
    const incl = mist(0.42, 0.2, centro) + fim * 0.1;
    const rola = trecho(p, 0.6, 0.95) * -0.22 + Math.sin(tempo * 0.31) * 0.025 * cheio;
    const [sg, cg, si, ci, sr, cr] = [giro, incl, rola].flatMap((a) => [Math.sin(a), Math.cos(a)]);
    const girar = ([x, y, z]: V3): V3 => {
      const x1 = x * cg + z * sg, z1 = -x * sg + z * cg;
      const y1 = y * ci - z1 * si, z2 = y * si + z1 * ci;
      return [x1 * cr - y1 * sr, x1 * sr + y1 * cr, z2];
    };
    const ka = Math.cos(tempo * 0.16), sa = Math.sin(tempo * 0.16);
    const rodar = ([x, y, z]: V3): V3 => [x, y * ka - z * sa, y * sa + z * ka];

    const q: Quadro = { escala, cx, cy, x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 };
    const alvos: number[][] = [];
    for (const pc of pecas) {
      const solta = parado ? 0 : 1 - trecho(montagem, pc.ini, pc.fim);
      const d = pc.de.map((v) => v * solta);
      const E = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((e) => girar(pc.gira ? rodar(e) : e));
      const o = girar([d[0] - 0.05, d[1], d[2]]);
      const volta = (v: V3): V3 => E.map((e) => ponto(e, v));
      luzes.set(pc, {
        luz: volta(LUZ),
        contra: volta(CONTRALUZ),
        reflexo: volta(REFLEXO),
        meio: volta(MEIO),
        olho: volta([-o[0], -o[1], DIST - o[2]]),
      });
      pc.v.forEach(([x, y, z], i) => {
        const X = E[0][0] * x + E[1][0] * y + E[2][0] * z + o[0];
        const Y = E[0][1] * x + E[1][1] * y + E[2][1] * z + o[1];
        const Z = E[0][2] * x + E[1][2] * y + E[2][2] * z + o[2];
        const w = 1 / (DIST - Z), k = DIST * w * escala;
        const sx = (cx + X * k) / pixel, sy = (cy - Y * k) / pixel;
        pc.cam.set([X, Y, Z], i * 3);
        pc.scr.set([sx, sy, w], i * 3);
        q.x0 = Math.min(q.x0, sx);
        q.x1 = Math.max(q.x1, sx);
        q.y0 = Math.min(q.y0, sy);
        q.y1 = Math.max(q.y1, sy);
      });
      if (pc.rotulo !== undefined) {
        const [x, y, z] = girar([pc.ancora[0] + d[0] - 0.05, pc.ancora[1] + d[1], pc.ancora[2] + d[2]]);
        const k = (DIST / (DIST - z)) * escala;
        alvos[pc.rotulo] = [cx + x * k, cy - y * k];
      }
    }
    terminal(q, cheio, tempo);
    if (!parado) desenharRotulos(p, alvos);
  }

  /** Cada nome aparece quando a peça dele encaixa; em tela larga, com uma linha até ela. */
  function desenharRotulos(p: number, alvos: number[][]) {
    const some = 1 - trecho(p, 0.5, 0.55);
    rotulos.forEach((li, i) => {
      const ini = INICIO_DO_ROTULO[i];
      if (estreito.matches) {
        const proximo = INICIO_DO_ROTULO[i + 1];
        const cede = proximo ? 1 - trecho(p, proximo + 0.02, proximo + 0.05) : 1;
        li.style.transform = "";
        li.style.opacity = String(trecho(p, ini + 0.05, ini + 0.08) * some * cede);
        return;
      }
      const a = trecho(p, ini, ini + 0.05) * some;
      const x = Math.min(LUGAR_DO_ROTULO[i][0] * W, W - li.offsetWidth - 16), y = LUGAR_DO_ROTULO[i][1] * H;
      const direita = LUGAR_DO_ROTULO[i][0] > 0.5;
      li.style.transform = `translate(${x}px, ${y}px)`;
      li.style.opacity = String(a);
      if (a < 0.02) return;
      const lx = direita ? x - 14 : x + 215, ly = y + 19;
      const [ax, ay] = alvos[i];
      c.globalAlpha = a;
      c.strokeStyle = c.fillStyle = rgb(TINTA);
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(lx, ly);
      c.lineTo(lx + (direita ? -36 : 36), ly);
      c.lineTo(ax, ay);
      c.stroke();
      c.beginPath();
      c.arc(ax, ay, 4, 0, TAU);
      c.fill();
      c.globalAlpha = 1;
    });
  }

  let alvo = 0, atual = 0, antes = 0, ultimo = 0, pedido = 0;

  function passo(agora: number) {
    pedido = requestAnimationFrame(passo);
    const dt = Math.min(0.05, (agora - antes) / 1000);
    antes = agora;
    atual = Math.abs(alvo - atual) < 0.0004 ? alvo : mist(atual, alvo, 1 - 0.78 ** (dt * 60));
    if (atual === alvo && agora - ultimo <= intervalo) return;
    ultimo = agora;
    desenhar(atual, agora / 1000);
  }

  function medir() {
    alvo = lim(-cena.getBoundingClientRect().top / (cena.offsetHeight - H));
  }

  function ajustar() {
    const r = Math.min(devicePixelRatio || 1, 2);
    W = tela.clientWidth;
    H = tela.clientHeight;
    if (!W || !H) return;
    fimDoTexto = acoes.getBoundingClientRect().bottom - cena.getBoundingClientRect().top;
    pixel = estreito.matches ? 1 : 2;
    LM = Math.ceil(W / pixel);
    AM = Math.ceil(H / pixel);
    fundura = new Float32Array(LM * AM);
    direta = new Float32Array(LM * AM);
    difusa = new Float32Array(LM * AM);
    tipo = new Uint8Array(LM * AM);
    tela.width = W * r;
    tela.height = H * r;
    c.setTransform(r, 0, 0, r, 0, 0);
    // Mudar o tamanho apaga o canvas: redesenha na hora, já na posição certa.
    if (!parado) medir();
    atual = alvo;
    desenhar(parado ? 0.3 : atual, parado ? 0 : performance.now() / 1000);
  }

  function pausar() {
    cancelAnimationFrame(pedido);
    pedido = 0;
  }
  function retomar() {
    if (parado || pedido) return;
    medir();
    pedido = requestAnimationFrame(passo);
  }

  const observador = new ResizeObserver(ajustar);
  observador.observe(tela);
  // O texto muda de altura quando a fonte chega.
  observador.observe(acoes.parentElement!);
  if (!parado) window.addEventListener("scroll", medir, { passive: true });
  ajustar();
  retomar();
  quadro.dataset.sonda = MARCA_DA_SONDA;
  quadro.dataset.versao = versao;

  return {
    pausar,
    retomar,
    destruir() {
      pausar();
      observador.disconnect();
      window.removeEventListener("scroll", medir);
      for (const li of rotulos) li.removeAttribute("style");
    },
  };
}

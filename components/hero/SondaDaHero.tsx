"use client";

import { useRef } from "react";
import { usePecaPreguicosa } from "@/components/animacao/usePecaPreguicosa";
import type { Dictionary } from "@/lib/dictionary";

// Chunk separado: só é pedido depois da montagem.
async function iniciar(el: HTMLElement) {
  const { iniciarSonda } = await import("./sonda");
  return iniciarSonda(el);
}

/**
 * Quadro da sonda (ADR 0011): o desenho, decorativo, e os nomes das peças, que
 * já vêm no HTML. Sem JavaScript ou com movimento reduzido eles ficam em lista,
 * visíveis; com a cena viva, cada um aparece quando a peça dele encaixa.
 */
export function SondaDaHero({ pecas }: { pecas: Dictionary["sonda"]["pecas"] }) {
  const ref = useRef<HTMLDivElement>(null);
  usePecaPreguicosa(ref, iniciar);

  return (
    <div ref={ref} data-testid="hero-sonda" data-estado="aguardando" className="hero-quadro">
      <canvas aria-hidden="true" className="hero-tela" />
      <ul className="hero-pecas">
        {pecas.map(({ nome, descricao }) => (
          <li key={nome}>
            <strong className="hero-peca-nome">{nome}</strong>
            <span className="hero-peca-descricao">{descricao}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

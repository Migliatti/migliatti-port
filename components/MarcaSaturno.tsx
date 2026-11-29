type Props = {
  /** Cor do planeta. No site o padrão é o azul do tema (`--azul`). */
  planeta?: string;
  /** Cor do anel. No site o padrão é o acento do tema (`--accent`). */
  anel?: string;
  /** Tamanho em pixels, para os usos sem CSS (imagem de compartilhamento). */
  tamanho?: number;
  className?: string;
};

/**
 * Marca Saturno, variação B (docs/marca-saturno/README.md): planeta azul e
 * anel claro inclinado. O anel passa atrás do planeta em cima e à frente
 * embaixo. Só formas e traços, sem texto, filtro ou gradiente. Decorativa.
 */
export function MarcaSaturno({
  planeta = "var(--azul)",
  anel = "var(--accent)",
  tamanho,
  className,
}: Props) {
  const estiloDoAnel = { stroke: anel };
  return (
    <svg
      viewBox="0 0 32 32"
      width={tamanho}
      height={tamanho}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <g
        transform="rotate(-20 16 16)"
        fill="none"
        strokeWidth={3}
        strokeLinecap="round"
        style={estiloDoAnel}
      >
        <path d="M1.5 16A14.5 7 0 0 1 30.5 16" />
      </g>
      <circle cx={16} cy={16} r={9.5} style={{ fill: planeta }} />
      <g
        transform="rotate(-20 16 16)"
        fill="none"
        strokeWidth={3}
        strokeLinecap="round"
        style={estiloDoAnel}
      >
        <path d="M1.5 16A14.5 7 0 0 0 30.5 16" />
      </g>
    </svg>
  );
}

/** Aviso só para leitor de tela: o link abre em outra aba. */
export function AvisoNovaAba({ texto }: { texto: string }) {
  return <span className="sr-only"> {texto}</span>;
}

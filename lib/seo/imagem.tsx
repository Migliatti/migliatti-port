import { ImageResponse } from "next/og";
import { MarcaSaturno } from "@/components/MarcaSaturno";

export const tamanhoDaImagem = { width: 1200, height: 630 };

// next/og não lê variáveis CSS, então o azul do tema vem em hsl (ADR 0005:
// o --azul de globals.css é hsl(214 88% 68%), o mesmo valor).
const AZUL_DO_TEMA = "hsl(214, 88%, 68%)";
const ACENTO_DO_TEMA = "#e6e6e6";

/** Imagem de compartilhamento (Open Graph) com o título da página. */
export function imagemDeCompartilhamento(titulo: string, subtitulo: string) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 24,
          padding: 80,
          background: "#171717",
          color: "#f0f0f0",
        }}
      >
        <MarcaSaturno planeta={AZUL_DO_TEMA} anel={ACENTO_DO_TEMA} tamanho={96} />
        <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.1 }}>
          {titulo}
        </div>
        <div style={{ fontSize: 32, color: "#a6a6a6", lineHeight: 1.3 }}>
          {subtitulo}
        </div>
      </div>
    ),
    tamanhoDaImagem,
  );
}

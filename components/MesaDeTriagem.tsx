"use client";

import { useState } from "react";
import { getDictionary, type Locale } from "@/lib/dictionary";
import { triar } from "@/lib/triagem";

/** O chamado de um lado, a classificação do outro. Já nasce com o primeiro exemplo. */
export function MesaDeTriagem({ lang }: { lang: Locale }) {
  const t = getDictionary(lang).triagem;
  const [texto, setTexto] = useState(t.exemplos[0].texto);
  const resultado = triar(texto);

  return (
    <div className="triagem-mesa">
      <div className="triagem-entrada">
        <label htmlFor="chamado" className="triagem-rotulo">
          {t.campo}
        </label>
        <textarea
          id="chamado"
          className="triagem-campo"
          value={texto}
          maxLength={2000}
          onChange={(e) => setTexto(e.target.value)}
        />
        <div role="group" aria-label={t.rotuloDosExemplos} className="triagem-exemplos">
          {t.exemplos.map((exemplo) => (
            <button
              key={exemplo.nome}
              type="button"
              className="triagem-exemplo"
              aria-pressed={texto === exemplo.texto}
              onClick={() => setTexto(exemplo.texto)}
            >
              {exemplo.nome}
            </button>
          ))}
        </div>
      </div>
      <div className="triagem-saida" aria-live="polite" data-testid="triagem-resultado">
        {resultado ? (
          <dl className="triagem-resultado">
            <div>
              <dt className="triagem-rotulo">{t.assunto}</dt>
              <dd className="triagem-valor">{t.assuntos[resultado.assunto]}</dd>
            </div>
            <div>
              <dt className="triagem-rotulo">{t.urgencia}</dt>
              <dd className="triagem-valor">{t.urgencias[resultado.urgencia]}</dd>
            </div>
            <div>
              <dt className="triagem-rotulo">{t.prazo}</dt>
              <dd className="triagem-valor">{t.horas(resultado.horas)}</dd>
            </div>
            <div>
              <dt className="triagem-rotulo">{t.palavras}</dt>
              <dd className="triagem-motivo">{resultado.palavras.join(", ") || t.semPalavras}</dd>
            </div>
          </dl>
        ) : (
          <p className="triagem-motivo">{t.curto}</p>
        )}
      </div>
    </div>
  );
}

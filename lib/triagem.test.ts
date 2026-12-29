import { expect, it } from "vitest";
import { getDictionary, locales } from "./dictionary";
import { triar } from "./triagem";

// Os casos de samples/requests.json do repositório n8n-support-triage.
it.each([
  ["Sem internet A rede está fora do ar e todos estão parados no escritório.", "network", "critical", 1],
  ["Conta bloqueada Preciso entrar hoje na reunião e minha senha foi bloqueada, é urgente.", "access", "high", 4],
  ["Instalar editor de planilhas Quero instalar o programa de planilhas no meu notebook quando possível.", "software", "normal", 24],
  ["Dúvida geral Gostaria de saber como solicitar uma cadeira nova para a mesa.", "other", "normal", 24],
])("classifica como o projeto original: %s", (texto, assunto, urgencia, horas) => {
  expect(triar(texto)).toMatchObject({ assunto, urgencia, horas });
});

it("recusa texto curto e mostra as palavras que decidiram", () => {
  expect(triar("  curto   ")).toBeNull();
  expect(triar("A VPN caiu, é URGENTE")?.palavras).toEqual(["vpn", "urgente"]);
});

it.each(locales)("os exemplos da home dão o mesmo resultado em %s", (lang) => {
  const resultados = getDictionary(lang).triagem.exemplos.map(({ texto }) => triar(texto));
  expect(resultados.map((r) => [r?.assunto, r?.urgencia])).toEqual([
    ["network", "critical"],
    ["access", "high"],
    ["software", "normal"],
    ["other", "normal"],
  ]);
});

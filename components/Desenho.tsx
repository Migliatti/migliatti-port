import { Fragment, type ReactNode } from "react";
import type { NomeDoDesenho } from "@/lib/content";
import type { Locale } from "@/lib/dictionary";

/**
 * Ilustrações dos estudos de caso, em HTML e CSS (`.desenho`, app/estudo.css):
 * o texto usa as fontes do site e o desenho se rearruma no celular. Os nomes de
 * arquivo, função e código são os do repositório de cada projeto.
 */

function Caixa({ nome, tom, children }: { nome: string; tom?: "destaque" | "erro"; children?: ReactNode }) {
  return (
    <div className="desenho-caixa" data-tom={tom}>
      {/* Em tela estreita, a quebra vem antes do parêntese, não no meio da palavra. */}
      <strong>
        {nome.split(/(?=\()/).map((parte) => (
          <Fragment key={parte}>
            <wbr />
            {parte}
          </Fragment>
        ))}
      </strong>
      {children}
    </div>
  );
}

function Seta({ rotulo, implementa }: { rotulo?: string; implementa?: boolean }) {
  return (
    <div className="desenho-seta" data-implementa={implementa}>
      <i />
      {rotulo && <span>{rotulo}</span>}
    </div>
  );
}

const DA_CHAIN = [
  "business-research",
  "product-scope",
  "market-positioning",
  "sales-pipeline",
  "financial-planning",
  "operations-planning",
  "strategy-synthesis",
];

const AVULSAS = [
  "route-context",
  "evolve-skills",
  "model-routing-policy",
  "project-design",
  "web-design-psychology",
  "github-issues",
  "gamification-psychology",
];

function Catalogo({ pt }: { pt: boolean }) {
  return (
    <div className="desenho-colunas">
      <div>
        <p className="desenho-titulo">chains/business-direction.md</p>
        <p>{pt ? "8 skills que trabalham em sequência" : "8 skills that work as a chain"}</p>
        <ul className="desenho-lista">
          <li data-tom="destaque">
            business-direction <span>{pt ? "entrada" : "entrypoint"}</span>
          </li>
          {DA_CHAIN.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
      </div>
      <div>
        <p className="desenho-titulo">{pt ? "skills avulsas" : "standalone skills"}</p>
        <p>{pt ? "7 skills fora da chain" : "7 skills outside the chain"}</p>
        <ul className="desenho-lista">
          {AVULSAS.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Empacotamento({ pt }: { pt: boolean }) {
  return (
    <div className="desenho-ramos">
      <Caixa nome="skills/" tom="destaque">
        <p>{pt ? "<nome>/SKILL.md" : "<name>/SKILL.md"}</p>
        <p>{pt ? "implementação canônica" : "canonical implementation"}</p>
      </Caixa>
      <ul>
        <li>
          <Caixa nome="Claude Code">
            <p>.claude-plugin/plugin.json</p>
            <p>marketplace.json: grimoire@migliatti</p>
          </Caixa>
        </li>
        <li>
          <Caixa nome="Codex">
            <p>.codex-plugin/plugin.json</p>
            <p>skills: ./skills/</p>
          </Caixa>
        </li>
        <li>
          <Caixa nome="Pi">
            <p>.pi/settings.json</p>
            <p>skills: ../skills + extensions/</p>
          </Caixa>
        </li>
        <li>
          <Caixa nome="Hermes Agent">
            <p>docs/installation/hermes-agent.md</p>
            <p>external_dirs · GitHub tap</p>
          </Caixa>
        </li>
      </ul>
    </div>
  );
}

function Arquitetura({ pt }: { pt: boolean }) {
  const depende = pt ? "depende de" : "depends on";
  return (
    <div className="desenho-camadas">
      <Caixa nome="web/">
        <p>{pt ? "React + Vite, cliente HTTP" : "React + Vite, HTTP client"}</p>
      </Caixa>
      <Caixa nome="server/">
        <p>{pt ? "node:http, rotas, validação" : "node:http, routes, validation"}</p>
      </Caixa>
      <Seta rotulo={depende} />
      <Seta rotulo={depende} />
      <Caixa nome="application/">
        <p>{pt ? "LabReserveService, contratos" : "LabReserveService, contracts"}</p>
      </Caixa>
      <Seta rotulo={depende} />
      <Seta rotulo={pt ? "implementa" : "implements"} implementa />
      <Caixa nome="domain/" tom="destaque">
        <p>TimeInterval, Reservation</p>
        <p>{pt ? "sem HTTP, React nem SQLite" : "no HTTP, React or SQLite"}</p>
      </Caixa>
      <Caixa nome="persistence/">
        <p>SQLite (node:sqlite)</p>
        <p>{pt ? "implementa os contratos" : "implements the contracts"}</p>
      </Caixa>
    </div>
  );
}

function Passo({ erro, children }: { erro?: string; children: ReactNode }) {
  return (
    <div className="desenho-passo">
      {children}
      {erro && <Caixa nome={erro} tom="erro" />}
    </div>
  );
}

function FluxoDeReserva({ pt }: { pt: boolean }) {
  return (
    <div className="desenho-fluxo">
      <Passo>
        <Caixa nome="POST /api/reservations" />
      </Passo>
      <Seta />
      <Passo erro="400 INVALID_TIME_RANGE">
        <Caixa nome="TimeInterval.create(startAt, endAt)">
          <p>{pt ? "ISO 8601 com fuso, fim > início" : "ISO 8601 + timezone, end > start"}</p>
        </Caixa>
      </Passo>
      <Seta />
      <div className="desenho-transacao">
        <p>{pt ? "BEGIN … COMMIT (ROLLBACK em qualquer erro)" : "BEGIN … COMMIT (ROLLBACK on any error)"}</p>
        <Passo erro="404 RESOURCE_NOT_FOUND">
          <Caixa nome="findResource(resourceId)" />
        </Passo>
        <Seta />
        <Passo erro="409 RESERVATION_CONFLICT">
          <Caixa nome="findConflict(resourceId, start, end)">
            <p>{"newStart < existingEnd && newEnd > existingStart"}</p>
            <p>
              {pt
                ? "só status 'CONFIRMED'; limites iguais são permitidos"
                : "only status 'CONFIRMED'; equal limits are allowed"}
            </p>
          </Caixa>
        </Passo>
        <Seta />
        <Passo>
          <Caixa nome="insertReservation(reservation)">
            <p>{"status: 'CONFIRMED'"}</p>
            <strong>insertEvent(event)</strong>
            <p>{"type: 'RESERVATION_CREATED'"}</p>
          </Caixa>
        </Passo>
      </div>
      <Seta />
      <Passo>
        <Caixa nome={'201 { "data": reservation }'} tom="destaque" />
      </Passo>
    </div>
  );
}

function FluxoDaTriagem({ pt }: { pt: boolean }) {
  return (
    <div className="desenho-fluxo">
      <Passo>
        <Caixa nome={pt ? "Chamado em texto livre" : "Free-text support ticket"}>
          <p>{pt ? "assunto + descrição" : "subject + description"}</p>
        </Caixa>
      </Passo>
      <Seta />
      <Passo>
        <Caixa nome={pt ? "Conferir campos obrigatórios" : "Check required fields"}>
          <p>{pt ? "se faltar algo, pedir complemento" : "if anything is missing, ask for it"}</p>
        </Caixa>
      </Passo>
      <Seta />
      <Passo>
        <Caixa nome={pt ? "Procurar palavras-chave" : "Match keywords"}>
          <p>{pt ? "listas em PT e EN; sem IA" : "PT and EN lists; no AI"}</p>
        </Caixa>
      </Passo>
      <Seta />
      <Passo>
        <Caixa nome={pt ? "Registro classificado" : "Classified ticket"} tom="destaque">
          <p>{pt ? "assunto · urgência · prazo · resposta inicial" : "category · urgency · deadline · first reply"}</p>
        </Caixa>
      </Passo>
    </div>
  );
}

function FluxoDoRelogio({ pt }: { pt: boolean }) {
  return (
    <div className="desenho-fluxo">
      <Passo>
        <Caixa nome={pt ? "Cópia do e-mail do portal" : "Copy of the portal email"}>
          <p>{pt ? "o original continua chegando" : "the original still arrives"}</p>
        </Caixa>
      </Passo>
      <Seta />
      <Passo erro={pt ? "sistema fora do ar: contato conta como perdido" : "system down: contact counts as missed"}>
        <Caixa nome={pt ? "Responder automaticamente" : "Reply automatically"}>
          <p>{pt ? "e avisar o corretor" : "and notify the agent"}</p>
        </Caixa>
      </Passo>
      <Seta />
      <Passo>
        <Caixa nome={pt ? "Medir dois tempos" : "Measure two clocks"} tom="destaque">
          <p>{pt ? "sistema: chegada → resposta" : "system: arrival → reply"}</p>
          <p>{pt ? "corretor: alerta → clique" : "agent: alert → click"}</p>
        </Caixa>
      </Passo>
    </div>
  );
}

const DESENHOS: Record<NomeDoDesenho, (props: { pt: boolean }) => ReactNode> = {
  "grimoire-catalogo": Catalogo,
  "grimoire-empacotamento": Empacotamento,
  "labreserve-arquitetura": Arquitetura,
  "labreserve-fluxo-de-reserva": FluxoDeReserva,
  "triagem-fluxo": FluxoDaTriagem,
  "relogio-do-lead-fluxo": FluxoDoRelogio,
};

export function Desenho({ nome, alt, lang }: { nome: NomeDoDesenho; alt: string; lang: Locale }) {
  const Conteudo = DESENHOS[nome];
  return (
    <div role="img" aria-label={alt} data-desenho={nome} className="desenho">
      <Conteudo pt={lang === "pt"} />
    </div>
  );
}

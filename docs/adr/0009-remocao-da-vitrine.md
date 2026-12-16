# Remoção da Vitrine

Status: aceito; substitui o ADR 0002 (Vitrine) e a parte do ADR 0003 que tratava da peça orbital.

## Contexto

A **Vitrine** era a seção da home com a peça de animação de assinatura: um sistema orbital em SVG com anime.js (três corpos, um por pilar do **Posicionamento**), uma constelação que o ponteiro puxava e estrelas em parallax, dentro de uma moldura de **HUD** com dados do visitante e do build. Era o único lugar onde a animação era o conteúdo (ADR 0001 e ADR 0002).

O dono decidiu tirar a seção do site. A peça pesava mais que o resto da página, repetia o que a Hero já mostra (o buraco negro e o céu) e disputava a atenção com os Projetos em destaque, que são o que o **Portfólio** precisa provar.

## Decisão

1. **A Vitrine sai por inteiro.** Saem a seção e seu texto (`content/vitrine/`), o componente e a peça (`components/Vitrine.tsx`, `components/vitrine/`), o tipo e o carregador de conteúdo (`TextosDaVitrine`, `obterVitrine`), o CSS (`.vitrine-*`, o enquadramento em `app/home.css`) e os testes que só existiam por ela (`vitrine.spec.ts`, `vitrine-grafite.spec.ts`, `vitrine.test.ts`).
2. **O HUD sai junto.** Ele existia só na moldura da Vitrine (ADR 0004 e emenda da issue #55): saem `components/hud/` (exceto `useSecaoAtual`, que a barra fixa ainda usa e passa a viver em `components/useSecaoAtual.ts`), os rótulos `hud` do dicionário, o CSS `.hud-*`, `lib/build-info.ts` e o token `--mov-piscar` (o cursor era o único elemento piscante do site).
3. **A home fica com seis seções numeradas**: Projetos em destaque, Em números, Outros projetos, Experiência profissional, Competências técnicas e Contato. A barra fixa passa de cinco para quatro âncoras (Projetos, Experiência, Competências, Contato); o Estudo de caso mantém as suas cinco.
4. **Animação decorativa** passa a ser toda a animação do site. As regras de movimento reduzido (ADR 0007), de cor de reserva e de texto sempre legível continuam valendo para a Hero, as ilustrações e os momentos do ADR 0008. O sorteio de matiz fica só no céu da Hero.

## Consequências

- ADR 0002 fica como histórico; ADR 0003 segue valendo para a Hero e as ilustrações. Os ADRs antigos, `docs/superpowers/` e `docs/redesign/` não foram reescritos e ainda citam a Vitrine.
- A constelação e as órbitas saem do bundle; o anime.js continua em uso pela Hero e pelas ilustrações.
- `next.config.ts` ainda injeta `BUILD_SHA` e `BUILD_DATA` em `env`; nada mais os lê. Podem sair numa limpeza de configuração.
- Os termos **Vitrine** e **HUD** saem de `CONTEXT.md`.

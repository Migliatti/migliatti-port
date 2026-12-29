# Portfólio

Site pessoal de Gabriel Migliatti Parizi para conseguir vaga 100% remota (inclusive em empresa do exterior) e também projetos freelance. O leitor é quem contrata, seja recrutador ou cliente: precisa entender rápido quem ele é, o que já construiu e como chamá-lo. A disponibilidade (100% remoto, inclusive internacional) aparece só no **CV público**, não no **Posicionamento**.

## Language

**Portfólio**:
O site inteiro, publicado em português e inglês, cujo objetivo é gerar contato de recrutadores.
_Avoid_: Página, landing

**Posicionamento**:
A frase que diz quem Gabriel é profissionalmente: "Analista de implementação e helpdesk, com automação e desenvolvimento como diferencial". Não traz nível; implementação e helpdesk são o substantivo, e automação e desenvolvimento são o diferencial. Atualizada em 18/11/2026.
_Avoid_: Slogan, bio

**Projeto em destaque**:
Projeto com página própria de estudo de caso. São três: `labreserve`, `grimoire` e `backend-challenge`.
_Avoid_: Projeto principal, featured

**Outro projeto**:
Projeto listado com uma linha e link, sem estudo de caso: `relogio-do-lead` (automação em n8n, pouco desenvolvida) e o site da ONG "Mãos que Transformam".
_Avoid_: Projeto secundário

**Estudo de caso**:
Página de um projeto em destaque que conta o problema, as decisões, a stack, o resultado, o aprendizado e como a IA foi usada (harness, `CONTEXT.md`, ADRs, testes), com links para os arquivos reais do repositório.
_Avoid_: Detalhe do projeto, case

**Demo**:
Versão do projeto publicada online e navegável. Nenhum projeto tem hoje.
_Avoid_: Preview, deploy

**Evidência**:
O que substitui o demo quando não há um: capturas de tela, GIF, ilustração, trecho de código, resultado de testes e link do repositório. Captura e GIF mostram só o projeto rodando de verdade; diagrama ou imagem feita para o site é **ilustração** e aparece com esse rótulo visível e texto alternativo. Trecho de código e resultado de testes vêm do repositório real, sem alteração.
_Avoid_: Prova, screenshot

**CV público**:
PDF baixável pelo site, sem telefone e com cidade só como "São Paulo, SP". Deriva do **Portfólio**: nunca afirma algo que o Portfólio não prova. Usa o mesmo **Posicionamento** e é o único lugar onde aparece o nível (estágio, júnior).
_Avoid_: Currículo completo, CV atual

**Animação decorativa**:
Animação cuja remoção não muda o significado do conteúdo. É toda a animação do site: nenhuma peça tem animação como conteúdo (a Vitrine, com seu HUD, foi removida: `docs/adr/0009-remocao-da-vitrine.md`). Nunca esconde texto; segue as regras dos ADRs 0003, 0005 e 0007 (parada com movimento reduzido). Usa os cinzas e o âmbar do painel de bordo (`docs/adr/0012-painel-de-bordo.md`). Pode acompanhar a rolagem em qualquer parte do site (`docs/adr/0010-movimento-ligado-a-rolagem.md`).
_Avoid_: Efeito

**Sonda**:
Desenho da abertura, feito de letras de terminal, que se monta conforme a página rola. Representa o que o Gabriel faz: a estrutura é a implementação, o computador de bordo é a IA e o anel é a automação. É Animação decorativa: os nomes das peças e a frase final são texto da página (`docs/adr/0011-abertura-em-terminal.md`).
_Avoid_: Nave, foguete, satélite

**Animação de entrada**:
Animação curta (até ~800ms, em CSS) que acontece uma vez por página, no carregamento: a Hero da home (nome, Posicionamento, fato e ações numa só onda) e o cabeçalho do estudo de caso. As seções e os cartões não têm entrada própria. Texto legível desde o primeiro quadro. Regra em `docs/adr/0001-animacao-de-entrada.md`, revista em parte por `docs/adr/0003-editorial-espacial-animejs.md` e `docs/adr/0008-redesign-estrondoso.md`.
_Avoid_: Efeito, transição de página

**Experiência profissional**:
Seção curta com os cargos da Speedpro (alocado em empresa de engenharia e arquitetura) e da Aloha011, focada em automação e diagnóstico. Não nomear o cliente onde o Gabriel está alocado (confidencialidade do contrato).
_Avoid_: Trabalhos, histórico

**Canal de contato**:
Forma de falar com Gabriel exposta no site: e-mail, LinkedIn e GitHub. Não há formulário nem telefone.
_Avoid_: Formulário de contato

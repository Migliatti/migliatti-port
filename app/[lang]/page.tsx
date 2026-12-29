import { Rodape } from "@/components/Rodape";
import { notFound } from "next/navigation";
import { BarraFixa } from "@/components/BarraFixa";
import { Contato } from "@/components/Contato";
import { Competencias, ExperienciaProfissional } from "@/components/Curriculo";
import { ProjetosEmDestaque } from "@/components/ProjetosEmDestaque";
import type { ItemDeSecao } from "@/components/useSecaoAtual";
import { Hero } from "@/components/Hero";
import { OutrosProjetos } from "@/components/OutrosProjetos";
import { ID_DA_TRIAGEM, Triagem } from "@/components/Triagem";
import { Secao } from "@/components/Secao";
import {
  listarDestaques,
  obterContato,
  obterTextosHome,
} from "@/lib/content";
import { getDictionary, isLocale } from "@/lib/dictionary";
import "../home.css";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const textos = obterTextosHome(lang);
  const dict = getDictionary(lang);
  // A triagem é o primeiro destaque, mas aparece na mesa de teste, não como linha.
  const destaques = listarDestaques(lang).filter((p) => p.id !== ID_DA_TRIAGEM);

  // Ordem das seções da página, que são também as âncoras da barra fixa
  // (ADR 0013). Os ids são os dos títulos de cada seção.
  const secoes: ItemDeSecao[] = [
    { id: "destaques", rotulo: dict.projetosEmDestaque, rotuloDaBarra: dict.barra.projetos },
    { id: "experiencia", rotulo: dict.secoes.experiencia, rotuloDaBarra: dict.barra.experiencia },
    { id: "competencias", rotulo: dict.secoes.competencias, rotuloDaBarra: dict.barra.competencias },
    { id: "contato", rotulo: obterContato(lang).titulo, rotuloDaBarra: obterContato(lang).titulo },
  ];

  return (
    <div id="topo" className="home pagina">
      <BarraFixa lang={lang} secoes={secoes} />
      <main id="conteudo" tabIndex={-1} className="relative">
        <Hero
          lang={lang}
          nome={textos.nome}
          posicionamento={textos.posicionamento}
        />
        <Secao
          idDoTitulo="destaques"
          titulo={dict.projetosEmDestaque}
          testId="projetos-em-destaque"
        >
          <Triagem lang={lang} />
          <ProjetosEmDestaque projetos={destaques} lang={lang} />
          <OutrosProjetos lang={lang} />
        </Secao>
        <ExperienciaProfissional lang={lang} />
        <Competencias lang={lang} />
        <Contato lang={lang} />
      </main>
      <Rodape lang={lang} />
    </div>
  );
}

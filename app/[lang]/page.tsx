import { Rodape } from "@/components/Rodape";
import { notFound } from "next/navigation";
import { BarraFixa } from "@/components/BarraFixa";
import { Contato } from "@/components/Contato";
import { Competencias, ExperienciaProfissional } from "@/components/Curriculo";
import { ProjetosEmDestaque } from "@/components/ProjetosEmDestaque";
import type { ItemDeSecao } from "@/components/useSecaoAtual";
import { Hero } from "@/components/Hero";
import { Numeros } from "@/components/Numeros";
import { OutrosProjetos } from "@/components/OutrosProjetos";
import { Secao } from "@/components/Secao";
import {
  estatisticasDoConteudo,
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
  const destaques = listarDestaques(lang);

  // Ordem das seções da página. As com `rotuloDaBarra` viram
  // as 5 âncoras da barra fixa; as outras ficam só na página e marcam a âncora
  // vizinha. Os ids são os dos títulos de cada seção. A Formação mora no
  // fechamento, dentro da seção de Contato (docs/redesign/PLANO.md).
  const secoes: ItemDeSecao[] = [
    { id: "destaques", rotulo: dict.projetosEmDestaque, rotuloDaBarra: dict.barra.projetos },
    { id: "numeros", rotulo: dict.numeros.titulo, ancora: "destaques" },
    { id: "outros-projetos", rotulo: dict.outrosProjetos.titulo, ancora: "destaques" },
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
          repositoriosPublicos={estatisticasDoConteudo(lang).comRepositorio}
        />
        <Secao
         
          idDoTitulo="destaques"
          titulo={dict.projetosEmDestaque}
          testId="projetos-em-destaque"
        >
          <ProjetosEmDestaque projetos={destaques} lang={lang} />
        </Secao>
        <Numeros lang={lang} />
        <OutrosProjetos lang={lang} />
        <ExperienciaProfissional lang={lang} />
        <Competencias lang={lang} />
        <Contato lang={lang} />
      </main>
      <Rodape lang={lang} />
    </div>
  );
}

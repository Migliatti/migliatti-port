import Link from "next/link";
import { getDictionary, locales, type Locale } from "@/lib/dictionary";

type Props = {
  current: Locale;
  /** Trecho da rota depois do idioma (ex.: `/projetos/labreserve`). */
  caminho?: string;
};

export function LanguageSelector({ current, caminho = "" }: Props) {
  const dict = getDictionary(current);

  return (
    <nav aria-label={dict.languageSelectorLabel}>
      <ul className="flex items-center">
        {locales.map((locale) => {
          const target = getDictionary(locale);
          const isCurrent = locale === current;
          return (
            <li key={locale} >
              <Link
                href={`/${locale}${caminho}`}
                hrefLang={target.htmlLang}
                lang={target.htmlLang}
                title={target.languageName}
                aria-current={isCurrent ? "page" : undefined}
                className="barra-idioma"
              >
                {target.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

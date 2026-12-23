import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { contactHref, getPageContext } from "@/lib/page-context";
import { Button } from "./ui";

/**
 * Three ways to start a private label project. OLIVED Studio is one of them, never a step before a
 * quote; its automatic checks are presented as a first help, not as legal approval.
 */
export async function StartPaths({ shot }: { shot?: { src: StaticImageData; alt: string } } = {}) {
  const { t, copy, href } = await getPageContext();
  const s = copy.business.start;
  const paths = [
    { title: s.quoteTitle, text: s.quoteText, href: contactHref(href, { interest: "privateLabel", artwork: "quote" }), cta: t.common.requestQuote },
    { title: s.artTitle, text: s.artText, href: contactHref(href, { interest: "privateLabel", artwork: "have" }), cta: s.artCta },
    { title: s.studioTitle, text: s.studioText, href: "/studio", cta: copy.ui.openStudio },
  ];
  // With a picture of the Studio (home page): three cards side by side, the Studio one dark with the picture.
  if (shot) {
    return (
      <div>
        <ol className="ux-start-cards">
          {paths.map((path, i) => (
            <li key={path.title} className={i === 2 ? "is-studio" : undefined}>
              <Link href={path.href} className="ux-start-card">
                {i === 2 && (
                  <span className="ux-start-shot">
                    <Image src={shot.src} alt={shot.alt} fill sizes="(max-width: 900px) 100vw, 40vw" placeholder="blur" />
                  </span>
                )}
                <span className="ux-start-n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3>{path.title}</h3>
                <p>{path.text}</p>
                <span className="ux-start-go">
                  {path.cta} <i aria-hidden="true">→</i>
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <p className="s-note">{s.note}</p>
      </div>
    );
  }

  return (
    <div>
      <ol className="ux-paths">
        {paths.map((path) => (
          <li key={path.title}>
            <h3>{path.title}</h3>
            <p>{path.text}</p>
            <Button href={path.href} label={path.cta} variant="text" />
          </li>
        ))}
      </ol>
      <p className="s-note">{s.note}</p>
    </div>
  );
}

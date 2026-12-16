import { contactHref, getPageContext } from "@/lib/page-context";
import { Button } from "./ui";

/**
 * Three ways to start a private label project. OLIVED Studio is one of them, never a step before a
 * quote; its automatic checks are presented as a first help, not as legal approval.
 */
export async function StartPaths() {
  const { t, copy, href } = await getPageContext();
  const s = copy.business.start;
  const paths = [
    { title: s.quoteTitle, text: s.quoteText, href: contactHref(href, { interest: "privateLabel", artwork: "quote" }), cta: t.common.requestQuote },
    { title: s.artTitle, text: s.artText, href: contactHref(href, { interest: "privateLabel", artwork: "have" }), cta: s.artCta },
    { title: s.studioTitle, text: s.studioText, href: "/studio", cta: copy.ui.openStudio },
  ];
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

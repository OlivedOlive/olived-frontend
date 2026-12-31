import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DeveloperButton } from "@/components/layout/DeveloperButton";
import { InfoSection, Tips } from "@/components/site/FactBlocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { PEOPLE, TEAMS } from "@/content/team";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { routeName } from "@/lib/route-names";
import { routeAt } from "@/lib/routes";
import { developer, site } from "@/lib/site";

const PATH = "/maison/team";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Who answers a buyer: the three teams, how to reach them and what to have ready. */
export default async function TeamPage() {
  const ctx = await getPageContext();
  const { copy, href, names, locale, t } = ctx;
  const c = copy.topics.team;
  const languages = new Intl.DisplayNames([locale], { type: "language" });
  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: href("/book-a-call"), label: copy.routes.bookCall.name }}>
      <InfoSection id="teams" n={1} eyebrow={c.eyebrow} title={c.teamsTitle}>
        <ul className="fact-cards team-cards">
          {TEAMS.map(({ key, page }, i) => (
            <li key={key}>
              <h3>{c.teams[i]!.title}</h3>
              <p>{c.teams[i]!.text}</p>
              {PEOPLE.filter((p) => p.team === key).map((p) => (
                <figure key={p.name}>
                  <Image src={p.photo} alt={p.name} sizes="72px" />
                  <figcaption><strong>{p.name}</strong><span>{p.languages.map((code) => languages.of(code)).join(", ")}</span></figcaption>
                </figure>
              ))}
              <Link href={href(page)}>{routeName(routeAt(page)!, names).name} <i aria-hidden="true">→</i></Link>
            </li>
          ))}
        </ul>
        <DeveloperButton className="team-developer">
          <i className="code-mark" aria-hidden="true" />
          <span><small>{t.footer.developedBy}</small><b dir="ltr">{developer.name}</b></span>
          <em>{t.footer.developer.open} <span aria-hidden="true">→</span></em>
        </DeveloperButton>
      </InfoSection>
      <InfoSection id="reach" n={2} eyebrow={c.eyebrow} title={c.reachTitle} lead={c.reachText} tinted>
        <div className="ux-actions">
          <a className="ux-button ux-button-primary" href={`mailto:${site.email}`}><span dir="ltr">{site.email}</span></a>
          <a className="ux-button ux-button-primary" href={`mailto:${site.salesEmail}`}><span dir="ltr">{site.salesEmail}</span></a>
          <a className="ux-button ux-button-secondary" href={site.phoneHref}><span dir="ltr">{site.phoneDisplay}</span></a>
          <a className="ux-button ux-button-secondary" href={site.whatsappHref} target="_blank" rel="noopener noreferrer"><span>{t.common.whatsapp}</span></a>
        </div>
      </InfoSection>
      <InfoSection id="prepare" n={3} eyebrow={c.eyebrow} title={copy.bookCall.prepareTitle}>
        <Tips items={copy.bookCall.prepare} />
      </InfoSection>
      <NextPages ctx={ctx} n={4} pages={["/company-presentation", "/maison/groves-and-mill", "/trade-fairs"]} />
    </ToolPage>
  );
}

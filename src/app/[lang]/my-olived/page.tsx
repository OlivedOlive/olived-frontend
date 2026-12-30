import type { Metadata } from "next";
import Link from "next/link";
import { FactCards, InfoSection } from "@/components/site/FactBlocks";
import { Faq } from "@/components/site/blocks";
import { InstallApp } from "@/components/site/InstallApp";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/my-olived";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** The client space, explained before the login. The space itself is a page of the Studio (/studio/orders). */
export default async function MyOlivedPage() {
  const ctx = await getPageContext();
  const { copy } = ctx;
  const c = copy.topics.account;
  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "/studio/login?to=orders", label: c.login }}>
      <InfoSection id="example" n={1} eyebrow={c.eyebrow} title={c.exampleTitle}>
        <figure className="track-example">
          <figcaption>{c.example}</figcaption>
          {/* The fourth step is the current one: an example, with no date and no client. */}
          <ol>
            {c.steps.map((step, i) => <li key={step} data-state={i < 3 ? "done" : i === 3 ? "now" : "next"}>{step}</li>)}
          </ol>
          <div className="ux-actions">
            <Link className="ux-button ux-button-primary" href="/studio/login?to=orders"><span>{c.login}</span><i aria-hidden="true">→</i></Link>
            <Link className="ux-button ux-button-ghost" href="/studio/register?to=orders"><span>{c.create}</span></Link>
          </div>
        </figure>
      </InfoSection>
      <InfoSection id="features" n={2} eyebrow={c.eyebrow} title={c.pointsTitle} tinted>
        <FactCards items={c.points} />
      </InfoSection>
      <InfoSection id="install" n={3} eyebrow={c.eyebrow} title={copy.topics.install.title} lead={copy.topics.install.lead}>
        <InstallApp l={copy.topics.install} />
      </InfoSection>
      <InfoSection id="questions" n={4} eyebrow={c.eyebrow} title={copy.topics.questions} tinted>
        <Faq items={c.faq} />
      </InfoSection>
      <NextPages ctx={ctx} n={5} pages={["/global-export/shipping-times", "/sample-box", "/private-label/label-design"]} />
    </ToolPage>
  );
}

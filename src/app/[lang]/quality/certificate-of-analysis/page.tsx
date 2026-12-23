import type { Metadata } from "next";
import { CertificateReader } from "@/components/site/CertificateReader";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { Button, Heading, Tag } from "@/components/site/ui";
import { IOC_STANDARD } from "@/content/ioc-limits";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/quality/certificate-of-analysis";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Guide: an example certificate of analysis read line by line, then the checks before accepting one. */
export default async function CertificatePage() {
  const ctx = await getPageContext();
  const { copy, href } = ctx;
  const c = copy.certificate;
  const lab = copy.qualityLaboratory.limits;
  const names = {
    acidity: lab.acidity.name,
    peroxide: lab.peroxide.name,
    k232: lab.k232.name,
    k268: lab.k268.name,
    deltaK: lab.deltaK.name,
    ethylEsters: lab.ethylEsters.name,
    waxes: c.names.waxes,
    oleic: c.names.oleic,
    linolenic: c.names.linolenic,
    defects: lab.defects.name,
    fruity: lab.fruity.name,
  };

  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#certificate", label: c.exampleTitle }}>
      <section id="certificate" className="co-section co-fit" aria-labelledby="certificate-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{c.eyebrow}</Tag>
            <Heading id="certificate-title">{c.title}</Heading>
          </div>
          <div className="co-head-side">
            <p className="co-lead">{c.pick}</p>
            <Button href={IOC_STANDARD.url} label={copy.ui.officialSource} variant="ghost" external />
          </div>
        </div>
        <CertificateReader l={c} names={names} gradeCheckerHref={href("/quality/grade-checker")} />
      </section>

      <section id="checks" className="co-section co-fit co-tinted" aria-labelledby="checks-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{c.eyebrow}</Tag>
            <Heading id="checks-title">{c.checklistTitle}</Heading>
          </div>
        </div>
        <ol className="co-checks co-tips">
          {c.checklist.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
      </section>

      <NextPages ctx={ctx} n={3} pages={["/quality/grade-checker", "/guides/olive-oil-grades-compared", "/quality/laboratory"]} />
    </ToolPage>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import acidityTitration from "@/assets/images/quality/acidity-titration.webp";
import gasChromatograph from "@/assets/images/quality/gas-chromatograph.webp";
import oilVials from "@/assets/images/quality/oil-vials.webp";
import oilWeighing from "@/assets/images/quality/oil-weighing.webp";
import labTasting from "@/assets/images/site/lab-tasting.webp";
import { CompanyPhoto } from "@/components/site/CompanyPhoto";
import { SubPage } from "@/components/site/SubPage";
import { Button, Heading, Tag } from "@/components/site/ui";
import { EVOO_LIMITS, grades, type LimitKey } from "@/content/catalog";
import { fill } from "@/content/copy";
import { evidence } from "@/content/evidence";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/quality/laboratory";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** The eight IOC limits in three groups, each under a photo of the analysis behind it. */
const GROUPS = [
  { key: "fruit", photo: acidityTitration, limits: ["acidity", "ethylEsters"] },
  { key: "oxidation", photo: oilWeighing, limits: ["peroxide", "k232", "k268", "deltaK"] },
  { key: "panel", photo: labTasting, limits: ["defects", "fruity"] },
] as const satisfies readonly { key: string; photo: unknown; limits: readonly LimitKey[] }[];

/**
 * Laboratory & analysis, from the catalogue 2026: the oil in figures, the IOC limits of the extra
 * virgin grade, the laboratories that check them, and the two grades with their documents.
 */
export default async function LaboratoryPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const c = copy.qualityLaboratory;
  const f = copy.bulkGrade.facts;
  const request = (document: string) => contactHref(href, { interest: "general", topic: fill(copy.contactTopics.document, { document }) });
  const limit = (key: LimitKey) => EVOO_LIMITS.find((l) => l.key === key)!;
  const ioc = evidence.find((e) => e.id === "ioc")!;
  const testers = evidence.filter((e) => e.group === "testing");
  const labs = copy.qualityCertifications.labs;
  const facts = [
    [f.origin, f.originValue],
    [f.extraction, f.extractionValue],
    [f.varieties, f.varietiesValue],
    [t.bulk.tabsLabel, `${t.form.options.Conventional} · ${t.form.options.Organic}`],
  ];

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      scene
      eyebrow={c.eyebrow}
      title={c.title}
      lead={c.lead}
      actions={{ primary: { href: request(copy.qualityDocuments.items.coa.name), label: copy.ui.requestDocument }, secondary: { href: "#limits", label: c.tableTitle } }}
      cta={{ title: t.quality.cta.title, text: t.quality.cta.text, primary: { href: request(copy.qualityDocuments.items.dossier.name), label: copy.ui.requestDocument } }}
      structuredData={[
        {
          "@type": "DefinedTermSet",
          name: c.tableTitle,
          hasDefinedTerm: EVOO_LIMITS.map((l) => ({
            "@type": "DefinedTerm",
            name: c.limits[l.key].name,
            description: `${c.limits[l.key].meaning} ${l.limit}${l.unit ? ` ${l.unit}` : ""}`,
          })),
        },
      ]}
    >
      <section id="numbers" className="co-section co-fit" aria-labelledby="numbers-title">
        <div className="co-commit co-numbers">
          <CompanyPhoto src={oilVials} sizes="(max-width: 900px) 100vw, 36vw" />
          <div>
            <Tag n={1}>{c.eyebrow}</Tag>
            <Heading id="numbers-title">{c.numbersTitle}</Heading>
            <p className="co-lead">{c.tableNote}</p>
            <dl className="co-facts">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section id="limits" className="co-section co-fit co-tinted" aria-labelledby="limits-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{c.columns.limit}</Tag>
            <Heading id="limits-title">{c.tableTitle}</Heading>
          </div>
          <p className="co-lead">{copy.bulkGrade.specLead}</p>
        </div>
        <ul className="co-groups">
          {GROUPS.map((g) => (
            <li key={g.key}>
              <CompanyPhoto src={g.photo} sizes="(max-width: 900px) 100vw, 32vw" />
              <h3>{c.groups[g.key]}</h3>
              <dl>
                {g.limits.map((key) => (
                  <div key={key}>
                    <dt>
                      <strong>{c.limits[key].name}</strong>
                      <span className="co-text">{c.limits[key].meaning}</span>
                    </dt>
                    <dd>
                      <bdi dir="ltr">
                        {limit(key).limit} {limit(key).unit && <small>{limit(key).unit}</small>}
                      </bdi>
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </section>

      <section id="laboratories" className="co-section co-fit" aria-labelledby="laboratories-title">
        <div className="co-commit co-labs">
          <CompanyPhoto src={gasChromatograph} sizes="(max-width: 900px) 100vw, 40vw" />
          <div>
            <Tag n={3}>{copy.business.quality.kinds.recognition}</Tag>
            <Heading id="laboratories-title">{copy.business.quality.kinds.testing}</Heading>
            <ul className="co-checkers co-checkers-list">
              <li>
                <span className="co-logo">
                  <Image src={ioc.logo!} alt="" sizes="200px" />
                </span>
                <p className="co-text">
                  <strong>{ioc.name}</strong> {copy.qualityCertifications.items.ioc}
                </p>
              </li>
              {testers.map((e) => (
                <li key={e.id}>
                  <span className={`co-logo co-logo-${e.id}`}>{e.logo ? <Image src={e.logo} alt="" sizes="200px" /> : e.name}</span>
                  <p className="co-text">
                    <strong>{e.name}</strong> {labs[e.id as keyof typeof labs]}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="grades" className="co-section co-fit co-tinted" aria-labelledby="grades-title">
        <div className="co-head">
          <div>
            <Tag n={4}>{t.bulk.tabsLabel}</Tag>
            <Heading id="grades-title">{copy.qualityDocuments.items.coa.name}</Heading>
          </div>
          <p className="co-lead">{copy.qualityDocuments.items.coa.text}</p>
        </div>
        <ul className="co-grades">
          {grades.map((g) => (
            <li key={g.key}>
              <div>
                <h3>{t.bulk[g.key].title}</h3>
                <p className="co-text">{t.bulk[g.key].text}</p>
                <div className="ux-actions">
                  <Button href={request(`${copy.qualityDocuments.items.coa.name}: ${t.bulk[g.key].title}`)} label={copy.ui.requestDocument} />
                  <Button href={href(`/bulk-olive-oil/${g.slug}`)} label={t.bulk[g.key].title} variant="ghost" />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </SubPage>
  );
}

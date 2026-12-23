import type { Metadata } from "next";
import { CallPicker } from "@/components/forms/CallPicker";
import { LeadForm } from "@/components/forms/LeadForm";
import { InfoSection, Tips } from "@/components/site/FactBlocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { intlLocale } from "@/i18n/config";
import { categoryLabels } from "@/lib/categories";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/book-a-call";
/** The subject as the sales team reads it: the names of the enquiry categories (olived-backend INTEREST_LABEL). */
const TOPICS = { bulk: "Bulk Olive Oil", packaged: "ORZETA Wholesale", privateLabel: "Private Label Manufacturing", distributor: "Distribution Partnership", general: "General Enquiry" } as const;

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** A buyer asks for a call on a day and at a time; the team confirms it by email. */
export default async function BookCallPage() {
  const ctx = await getPageContext();
  const { t, copy, locale } = ctx;
  const c = copy.bookCall;
  const eyebrow = copy.routes.bookCall.name;
  const names = categoryLabels(t);
  return (
    <ToolPage ctx={ctx} path={PATH} block={{ ...c, eyebrow }} anchor={{ href: "#book", label: c.formTitle }}>
      <InfoSection id="book" n={1} eyebrow={eyebrow} title={c.formTitle}>
        <div className="info-form">
          <LeadForm kind="call" t={t.form} l={copy.leads.form} submit={c.submit} done={c.done} callErrors={{ time: c.timeError, phone: c.phoneError }}>
            <CallPicker l={c} locale={intlLocale[locale]} topics={(Object.keys(TOPICS) as (keyof typeof TOPICS)[]).map((k) => ({ value: TOPICS[k], label: names[k] }))} />
          </LeadForm>
        </div>
      </InfoSection>
      <InfoSection id="prepare" n={2} eyebrow={eyebrow} title={c.prepareTitle} tinted>
        <Tips items={c.prepare} />
      </InfoSection>
      <NextPages ctx={ctx} n={3} pages={["/company-presentation", "/sample-box", "/trade-fairs"]} />
    </ToolPage>
  );
}

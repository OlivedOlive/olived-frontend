import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { Loading } from "@/components/studio/Loading";
import { StudioGate } from "@/components/studio/StudioGate";
import { SupportForm } from "@/components/studio/SupportForm";
import { apiGet } from "@/lib/studio/api";
import { HELP } from "@/lib/studio/i18n/help";
import { Rich } from "@/lib/studio/i18n/rich-text";
import { getStudioI18n } from "@/lib/studio/i18n/server";
import type { DesignSummary } from "@/lib/studio/types";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getStudioI18n();
  return { title: HELP[locale].meta };
}

/** Where each quick-start card leads, in the order of the catalog's quick list. */
const QUICK_LINKS = ["#step-product", "#step-details", "#step-front", "#step-sides", "#step-review", "#after"];
const TOC_ORDER = ["quickStart", "products", "steps", "editor", "logos", "barcode", "after", "account", "faq", "contact"] as const;
const TOC_ANCHOR: Record<(typeof TOC_ORDER)[number], string> = {
  quickStart: "#quick-start", products: "#products", steps: "#steps", editor: "#editor", logos: "#logos",
  barcode: "#barcode", after: "#after", account: "#account", faq: "#faq", contact: "#contact",
};

function Section({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="admin-section help-section">
      <p className="ws-section-title">{eyebrow}</p>
      <h2 className="help-title">{title}</h2>
      {children}
    </section>
  );
}

/** One topic that opens on click, so the page stays short to scan. */
function Topic({ id, title, children, open }: { id?: string; title: string; children: ReactNode; open?: boolean }) {
  return (
    <details id={id} className="help-topic" open={open}>
      <summary>{title}</summary>
      <div className="help-topic-body">{children}</div>
    </details>
  );
}

/** A list of translated sentences with their light markup. */
function Points({ items, ordered, className }: { items: string[]; ordered?: boolean; className?: string }) {
  const children = items.map((text) => <li key={text}><Rich text={text} /></li>);
  return ordered ? <ol className={className}>{children}</ol> : <ul className={className}>{children}</ul>;
}

export default async function HelpPage() {
  const { locale, m } = await getStudioI18n();
  const h = HELP[locale];
  const steps = h.steps;
  return (
    <div className="mx-auto grid w-full max-w-4xl gap-5">
      <Suspense><StudioGate page="/studio/help" /></Suspense>
      <div className="help-hero">
        <p className="ws-section-title">{h.kicker}</p>
        <h1 className="text-5xl">{h.title}</h1>
        <p className="text-mid"><Rich text={h.intro} /></p>
        <nav className="help-toc" aria-label={h.tocLabel}>
          {TOC_ORDER.map((key) => <a key={key} href={TOC_ANCHOR[key]}>{h.toc[key]}</a>)}
        </nav>
      </div>

      <section id="quick-start" className="grid gap-3">
        <h2 className="help-title">{h.quickTitle}</h2>
        <ol className="help-steps">
          {h.quick.map((step, index) => (
            <li key={step.title}>
              <a href={QUICK_LINKS[index]}>
                <span className="help-step-n" aria-hidden="true">{index + 1}</span>
                <strong>{step.title}</strong>
                <span>{step.text}</span>
              </a>
            </li>
          ))}
        </ol>
        <div>
          <Link href="/studio/designs/new" className="studio-cta">＋ {h.startNew}</Link>
        </div>
      </section>

      <Section id="products" eyebrow={h.products.eyebrow} title={h.products.title}>
        <p className="text-sm text-mid">{h.products.lead}</p>
        <div className="help-products">
          {h.products.items.map((product) => (
            <div key={product.name} className="help-product">
              <h3>{product.name}</h3>
              <p className="help-product-sub">{product.sub}</p>
              <Points items={product.points} />
            </div>
          ))}
        </div>
      </Section>

      <Section id="steps" eyebrow={steps.eyebrow} title={steps.title}>
        <p className="text-sm text-mid">{steps.lead}</p>
        <Topic id="step-product" title={steps.product.title} open>
          <Points items={steps.product.points} ordered />
        </Topic>
        <Topic id="step-details" title={steps.details.title}><Points items={steps.details.points} /></Topic>
        <Topic id="step-front" title={steps.front.title}><Points items={steps.front.points} /></Topic>
        <Topic id="step-sides" title={steps.sides.title}><Points items={steps.sides.points} /></Topic>
        <Topic id="step-review" title={steps.review.title}><Points items={steps.review.points} /></Topic>
      </Section>

      <Section id="editor" eyebrow={h.editor.eyebrow} title={h.editor.title}>
        {h.editor.topics.map((topic, index) => (
          <Topic key={topic.title} title={topic.title} open={index === 0}>
            <Points items={topic.points} />
          </Topic>
        ))}
      </Section>

      <Section id="logos" eyebrow={h.logos.eyebrow} title={h.logos.title}>
        <Points items={h.logos.points} className="help-list" />
      </Section>

      <Section id="barcode" eyebrow={h.barcode.eyebrow} title={h.barcode.title}>
        <Points items={h.barcode.points} className="help-list" />
      </Section>

      <Section id="after" eyebrow={h.after.eyebrow} title={h.after.title}>
        <Points items={h.after.points} className="help-list" ordered />
        <p className="text-sm text-mid">{h.after.note}</p>
      </Section>

      <Section id="account" eyebrow={h.account.eyebrow} title={h.account.title}>
        <Points items={h.account.points} className="help-list" />
      </Section>

      <Section id="faq" eyebrow={h.faq.eyebrow} title={h.faq.title}>
        {h.faq.items.map((item) => (
          <Topic key={item.q} title={item.q}>
            <p><Rich text={item.a} /></p>
          </Topic>
        ))}
      </Section>

      <section id="contact" className="admin-section help-section help-contact">
        <p className="ws-section-title">{h.contact.eyebrow}</p>
        <h2 className="help-title">{h.contact.title}</h2>
        <p className="text-sm text-mid"><Rich text={h.contact.lead} /></p>
        <Suspense fallback={<Loading label={m.common.loading} />}>
          <ContactForm />
        </Suspense>
      </section>
    </div>
  );
}

async function ContactForm() {
  const { designs } = await apiGet<{ designs: DesignSummary[] }>("/designs");
  return <SupportForm designs={designs.map((d) => ({ id: d.id, name: d.name }))} />;
}

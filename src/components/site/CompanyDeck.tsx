import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import groveRows from "@/assets/images/company/grove-rows.webp";
import oilPour from "@/assets/images/company/oil-pour.webp";
import olivesHands from "@/assets/images/company/olives-hands.webp";
import laboratory from "@/assets/images/laboratory.jpg";
import logoBlack from "@/assets/images/logo-olived-black.png";
import logoWhite from "@/assets/images/logo-olived-white.png";
import bottling from "@/assets/images/company/bottling.webp";
import containerShip from "@/assets/images/site/container-ship.webp";
import groveRowsTunisia from "@/assets/images/story/grove-rows-tunisia.webp";
import { bulkFormats, certifications, figures, laboratories, signatures } from "@/content/catalog";
import { intlLocale } from "@/i18n/config";
import type { PageContext } from "@/lib/page-context";
import { site } from "@/lib/site";

/** The number of slides, said on the page and checked by the script that prints them. */
export const DECK_PAGES = 11;

/**
 * The company presentation: landscape A4 slides made from the site's own verified texts and figures
 * (content/catalog.ts, the dictionaries), so it can never say something else than the pages. All sizes
 * follow the slide's width: the same markup is the preview on the page and the printed PDF
 * (npm run presentation).
 */
export function CompanyDeck({ ctx, eager = false }: { ctx: PageContext; eager?: boolean }) {
  const { t, copy, locale } = ctx;
  const co = copy.company;
  const b = copy.business;
  const plain = (s: string) => s.replaceAll("*", "");
  const n = (v: number) => new Intl.NumberFormat(intlLocale[locale]).format(v);
  const address = site.url.replace(/^https?:\/\//, "");
  let page = 0;

  const photo = (src: StaticImageData, width: number) => (
    // The size in the PDF is what counts there: an ordinary width keeps the file small enough to email.
    <Image src={src} alt="" width={width} height={Math.round((width * src.height) / src.width)} loading={eager ? "eager" : "lazy"} />
  );
  const slide = (title: string | null, children: ReactNode, side?: StaticImageData) => (
    <article className={`deck-slide${side ? " has-photo" : ""}`} data-page={++page}>
      <div className="deck-in">
        {side && <div className="deck-side">{photo(side, 828)}</div>}
        <div className="deck-main">
          {title && <h2>{title}</h2>}
          {children}
        </div>
        <footer>
          <Image src={logoBlack} alt="" width={128} height={Math.round((128 * logoBlack.height) / logoBlack.width)} loading={eager ? "eager" : "lazy"} />
          <span dir="ltr">{address}</span>
          <span>{page}</span>
        </footer>
      </div>
    </article>
  );
  const facts = (items: { value: string; label: string; text: string }[]) => (
    <ul className="deck-facts" data-count={items.length}>
      {items.map((x) => (
        <li key={x.label}><b>{x.value}</b><strong>{x.label}</strong><span>{x.text}</span></li>
      ))}
    </ul>
  );
  const list = (items: readonly { title: string; text: string }[], numbered = false) => (
    <ul className="deck-list" data-numbered={numbered}>
      {items.map((x) => (
        <li key={x.title}><strong>{x.title}</strong><span>{x.text}</span></li>
      ))}
    </ul>
  );
  const { export: ex, solutions } = b;
  const ways = [
    { name: t.common.nav.bulk, ...solutions.bulk },
    { name: t.common.nav.packaged, ...solutions.orzeta },
    { name: t.common.nav.privateLabel, ...solutions.label },
  ];

  return (
    <div className="deck">
      <article className="deck-slide deck-cover" data-page={++page}>
        <div className="deck-in">
          {photo(groveRowsTunisia, 1200)}
          <div>
            <Image src={logoWhite} alt={site.name} width={384} height={Math.round((384 * logoWhite.height) / logoWhite.width)} loading={eager ? "eager" : "lazy"} />
            <h2>{b.hero.tag}</h2>
            <p>{copy.routes.companyPresentation.name}</p>
          </div>
        </div>
      </article>

      {slide(co.story.title, (
        <>
          <p className="deck-lead">{plain(co.vision)}</p>
          {facts([
            { value: String(figures.founded), ...co.story.items.family },
            { value: String(figures.exportingSince), ...co.story.items.founded },
            { value: String(figures.generations), ...co.story.items.generations },
          ])}
        </>
      ), olivesHands)}

      {slide(co.figures.title, (
        <>
          <p className="deck-lead">{co.figures.text}</p>
          {facts([
            { value: n(figures.hectares), ...co.figures.items.hectares },
            { value: n(figures.extractionTonnesPerDay), ...co.figures.items.extraction },
            { value: n(figures.storageTonnes), ...co.figures.items.storage },
            { value: n(figures.tonnesPerYear), ...co.figures.items.tonnes },
            { value: `${figures.countries}+`, ...co.figures.items.countries },
          ])}
          <p className="deck-note">{b.quality.capacityNote}</p>
        </>
      ))}

      {slide(co.groves.title, (
        <>
          {list([
            { title: copy.maisonGroves.grovesTitle, text: co.groves.items.groves.text },
            { title: copy.maisonGroves.millTitle, text: `${co.groves.items.mill.text} ${co.groves.items.mill.label}: ${figures.maxMillingCelsius} °C.` },
            { title: copy.maisonGroves.storageTitle, text: co.groves.items.storage.text },
          ])}
          <p className="deck-note"><strong>{copy.companyPresentation.varieties}:</strong> {t.maison.heritage.varieties}</p>
        </>
      ), groveRows)}

      {slide(solutions.title, (
        <ul className="deck-ways">
          {ways.map((w) => (
            <li key={w.name}>
              <strong>{w.name}</strong>
              <em>{w.who}</em>
              <ul>{w.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </li>
          ))}
        </ul>
      ))}

      {slide(t.common.nav.bulk, (
        <>
          <p className="deck-lead">{t.bulk.formats.lead}</p>
          <ul className="deck-formats">
            {bulkFormats.map((f, i) => {
              const item = t.bulk.formats.items[i]!;
              return (
                <li key={f.id}>
                  {photo(f.photo, 384)}
                  <strong>{item.name}</strong>
                  <span>{item.capacity}</span>
                  <span>{item.best}</span>
                </li>
              );
            })}
          </ul>
        </>
      ))}

      {slide(t.packaged.editorial.title, (
        <>
          <ul className="deck-bottles">
            {signatures.map((s, i) => {
              const row = t.home.landing.range.rows[i]!;
              return (
                <li key={s.slug}>
                  {photo(s.image, 384)}
                  <strong>{row.name}</strong>
                  <em>{row.role}</em>
                  <span>{row.detail}</span>
                </li>
              );
            })}
          </ul>
          <p className="deck-note">{t.packaged.formats.lead}</p>
        </>
      ))}

      {slide(t.privateLabel.steps.title, list(t.privateLabel.steps.items, true), bottling)}

      {slide(b.quality.title, (
        <>
          <p className="deck-lead">{copy.quality.commitment}</p>
          <div className="deck-two">
            {list(certifications.map((x) => ({ title: x.name, text: copy.qualityCertifications.items[x.id] })))}
            <div>
              {photo(laboratory, 640)}
              {list(laboratories.map((x) => ({ title: x.name, text: copy.qualityCertifications.labs[x.id] })))}
            </div>
          </div>
        </>
      ))}

      {slide(b.pages.exportTitle, list([
        { title: ex.regions, text: co.figures.items.countries.text },
        { title: ex.formats, text: ex.formatsText },
        { title: ex.terms, text: ex.termsText },
        { title: ex.labels, text: ex.labelsText },
      ]), containerShip)}

      <article className="deck-slide deck-cover deck-end" data-page={++page}>
        <div className="deck-in">
          {photo(oilPour, 1200)}
          <div>
            <h2>{copy.companyPresentation.thanks}</h2>
            <p dir="ltr">{site.email}</p>
            <p dir="ltr">{site.phoneDisplay}</p>
            <p dir="ltr">{address}</p>
            <p>{t.common.address}</p>
          </div>
        </div>
      </article>
    </div>
  );
}

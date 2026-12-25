import type { Metadata } from "next";
import Image from "next/image";
import { InfoSection, Tips } from "@/components/site/FactBlocks";
import { CopyText } from "@/components/site/TopicTools";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { formatSize } from "@/content/catalog";
import { fill } from "@/content/copy";
import { orzetaPacks } from "@/content/orzeta-packs";
import { KIT_FOLDER, kitPhotos, kitZip, kitZipSize, sheetHref, sheetSizes } from "@/content/sales-kit";
import { localeLabel, locales } from "@/i18n/config";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { ProductSheet } from "@/components/site/ProductSheet";

const PATH = "/packaged-products/sales-kit";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** The ORZETA sales kit for distributors and shops: the product sheet, the photos and the product texts, free to download. */
export default async function SalesKitPage() {
  const ctx = await getPageContext();
  const { t, copy, locale } = ctx;
  const c = copy.topics.salesKit;
  const { download, otherTitle } = copy.companyPresentation;
  const { copy: copyLabel, copied } = copy.topics.data;
  const p = t.packaged.packs;

  const packName = (key: string) => {
    const pack = orzetaPacks.find((x) => x.key === key)!;
    return `${copy.containerPlanner.materials[pack.material]} · ${formatSize(pack.ml).replace(" ", "\u00a0")}`;
  };
  const nameOf = (photo: (typeof kitPhotos)[number]) => {
    if ("signature" in photo) return t.packaged.collection[photo.signature].title;
    if ("pack" in photo) return "three" in photo ? fill(p.alt, { name: packName(photo.pack) }) : `ORZETA ${packName(photo.pack)}`;
    return photo.scene === "shelf" ? `ORZETA · ${copy.routes.buyersRetail.name}` : "ORZETA Sun · Grove · Organic";
  };
  const texts = [
    { title: "ORZETA", text: t.packaged.editorial.text },
    ...t.home.landing.range.rows.map((row) => ({ title: row.name, text: `${row.text} ${row.detail}.` })),
  ];

  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#photos", label: c.photosTitle }}>
      <InfoSection id="photos" n={1} eyebrow={c.eyebrow} title={c.photosTitle} lead={c.photosLead}>
        <div className="deck-get">
          <a className="ux-button ux-button-primary" href={kitZip} download><span>{c.all}</span> <i aria-hidden="true">↓</i></a>
          <span dir="ltr">{`ZIP · ${kitPhotos.length} × PNG / JPEG · ${kitZipSize}`}</span>
        </div>
        <ul className="kit-photos">
          {kitPhotos.map((photo) => {
            const name = nameOf(photo);
            const cutout = photo.file.endsWith(".png");
            return (
              <li key={photo.file} data-wide={!cutout}>
                <a href={`${KIT_FOLDER}/${photo.file}`} download aria-label={fill(c.one, { name })}>
                  <span className="kit-photo"><Image src={`${KIT_FOLDER}/${photo.file}`} alt="" fill sizes={cutout ? "(max-width: 700px) 45vw, 14vw" : "(max-width: 700px) 92vw, 30vw"} /></span>
                  <span className="kit-name"><span>{name}</span> <i aria-hidden="true">↓</i></span>
                </a>
              </li>
            );
          })}
        </ul>
      </InfoSection>

      <InfoSection id="texts" n={2} eyebrow={c.eyebrow} title={c.textsTitle} lead={c.textsLead} tinted>
        <ul className="kit-texts">
          {texts.map((x) => (
            <li key={x.title}>
              <h3>{x.title}</h3>
              <CopyText text={`${x.title}\n${x.text}`} label={copyLabel} done={copied} rows={6} name={x.title} />
            </li>
          ))}
        </ul>
      </InfoSection>

      <InfoSection id="sheet" n={3} eyebrow={c.eyebrow} title={c.sheetTitle} lead={c.sheetText}>
        <div className="kit-sheet">
          <div className="kit-sheet-page" aria-hidden="true" inert><ProductSheet ctx={ctx} /></div>
          <div>
            <div className="deck-get">
              <a className="ux-button ux-button-primary" href={sheetHref(locale)} download><span>{download}</span> <i aria-hidden="true">↓</i></a>
              <span dir="ltr">PDF · A4 · {sheetSizes[locale]}</span>
            </div>
            <h3 className="kit-other">{otherTitle}</h3>
            <ul className="deck-languages">
              {locales.filter((l) => l !== locale).map((l) => (
                <li key={l}><a href={sheetHref(l)} hrefLang={l} download><span lang={l}>{localeLabel[l].name}</span> <small>PDF · {sheetSizes[l]}</small></a></li>
              ))}
            </ul>
          </div>
        </div>
      </InfoSection>

      <InfoSection id="rules" n={4} eyebrow={c.eyebrow} title={copy.guides.tipsTitle} tinted>
        <Tips items={c.rules} />
      </InfoSection>
      <NextPages ctx={ctx} n={5} pages={["/packaged-products/distributors", "/packaged-products/tins", "/packaged-products/pet"]} />
    </ToolPage>
  );
}

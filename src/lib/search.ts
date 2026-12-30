import { formatSize } from "@/content/catalog";
import { commercial } from "@/content/commercial";
import { fill, getSiteCopy } from "@/content/copy";
import { library, libraryHref } from "@/content/evidence";
import { orzetaPacks } from "@/content/orzeta-packs";
import { localizeHref, stripLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { categoryLabels } from "./categories";
import { DEVELOPER_CARD_HREF } from "./developer-card";
import { glossaryLetter } from "./glossary";
import { routeName } from "./route-names";
import { routeAt, routes } from "./routes";
import { developer } from "./site";
import { listedPages } from "./site-pages";

export type SearchGroup = "pages" | "sections" | "downloads" | "questions" | "actions";

export type SearchItem = {
  href: string;
  title: string;
  text: string;
  group: SearchGroup;
  /** Where the result lives (the section's name), shown under the title. */
  where?: string;
  /** Extra words that should find the item, not shown. */
  keywords?: string;
  /** A file: opened as a download, not as a page. */
  file?: boolean;
  /** Opens the card about the developer, not a page. */
  card?: boolean;
};

/** Words buyers type for the buyer tools, not shown; the translated name and text find them too. */
const TOOL_KEYWORDS: Record<string, string> = {
  "/packaged-products/tins": "tin tins can cans metal tinplate canister 250ml 500ml 750ml 1l 2l 3l 5l orzeta packaging format",
  "/packaged-products/pet": "pet plastic bottle bottles jug 1l 3l 5l orzeta packaging format",
  "/bulk-olive-oil/container-planner": "calculator how many pallets fit load loading 20ft 40ft hc container ibc drums flexitank weight tonnes litres",
  "/private-label/label-checker": "label labelling rules requirements mandatory checklist country language legal",
  "/private-label/logo-preview": "logo mockup 3d bottle preview brand design upload",
  "/solutions/packaging-finder": "packaging pack format which bottle tin pet bulk choose recommend",
  "/solutions/order-planner": "lead time timeline when order delivery date schedule weeks harvest season",
  "/global-export/import-duties": "duty duties tariff customs tax import hs code 1509 taric eur.1",
  "/tunisian-olive-oil": "tunisia statistics production exports figures harvest data usda sfax chemlali chetoui",
  "/quality/certificate-of-analysis": "coa certificate analysis lab report acidity peroxide k232 k270 waxes read",
  "/quality/grade-checker": "grade check acidity peroxide values analysis extra virgin calculator",
  "/solutions/landed-cost": "landed cost calculator total price per kg litre bottle freight insurance duty fees margin import cif fob exw",
  "/market-prices": "price prices market today per kg tunisia spain italy greece portugal morocco egypt argentina chile turkey croatia country countries import export eurostat chart trend jaen quotation",
  "/global-export/import-to-usa": "usa united states america fda fsvp prior notice duty tariff nop organic import us",
  "/global-export/duty-free-quotas": "quota quotas duty free tariff eu uk 56700 licence license 09.4032 05.4032 eur.1 zero duty",
  "/private-label/bottle-at-origin": "bottling cost compare bulk bottled origin co-packing copacker cost per bottle",
  "/private-label/organic": "organic bio private label own brand coi traces nop certified",
  "/quality/check-a-lot": "lot batch number verify verification trace traceability fraud authenticity check",
  "/private-label/eu-packaging-rules": "ppwr packaging regulation 2025/40 pfas declaration of conformity recycled recyclable eu",
  "/bulk-olive-oil/purchase-specification": "purchase specification rfq tender request pdf template buying sheet",
  "/market-report": "monthly market report news analysis price trend month eurostat outlook",
  "/harvest-watch": "harvest forecast crop production 2026/27 2025/26 season spain italy greece turkey tunisia tonnes outlook",
  "/global-export/tunisia-or-spain-for-usa": "usa tariff section 301 compare spain italy greece portugal turkey tunisia duty cost united states 10%",
  "/global-export/eu-quota-news": "quota news eu agreement negotiation bottled 56700 2027 association",
  "/private-label/white-label-or-private-label": "white label private label difference own brand start quiz which",
  "/solutions/shop-price": "retail price shelf price margin markup vat calculator supermarket profit",
  "/solutions/supply-planner": "yearly annual contract supply plan deliveries schedule reorder calendar",
  "/solutions/compare-offers": "compare offers quotes suppliers quotation comparison price per litre fob cif exw dap cheapest",
  "/price-alert": "price alert notification email notify me when price changes drop rise",
  "/cookies": "cookie privacy tracking consent data gdpr",
  "/price-box": "widget embed iframe price box website blog code",
  "/book-a-call": "call meeting appointment video phone whatsapp talk schedule zoom",
  "/company-presentation": "company profile presentation brochure pdf about olived deck",
  "/quality/mineral-oil-moah": "moah mosh mineral oil hydrocarbons limit contaminant 2026/2695 regulation eu 2027 2028",
  "/quality/supplier-file": "supplier file approval onboarding documents questionnaire audit haccp allergen recall specification vendor",
  "/quality/storage-and-shelf-life": "storage shelf life best before keep fresh light heat temperature rancid oxidation expiry",
  "/quality/carbon-footprint": "carbon footprint co2 co2e climate sustainability emissions scope 3 lca",
  "/guides/avoid-fake-olive-oil": "fake fraud adulterated scam authentic genuine supplier check trust",
  "/guides/safe-payment": "payment pay bank transfer swift iban letter of credit lc l/c documentary collection deposit advance terms invoice fraud scam safe secure first order",
  "/solutions/taste-finder": "taste flavour flavor mild soft strong fruity bitter spicy cooking frying salad finishing quiz which oil choose sample chemlali chetoui",
  "/solutions/reserve-your-oil": "reserve booking harvest contract forward season 2026/27 volume annual",
  "/global-export/import-to-china": "china chinese 中国 中國 zero tariff gacc 280 gb 7718 import duty 15092000",
  "/global-export/import-to-brazil": "brazil brasil mapa anvisa ncm 1509.20.00 import duty mercosur",
  "/global-export/import-to-uk": "uk united kingdom britain england gb quota licence rpa 05.4032 import duty apha vat",
  "/global-export/import-to-canada": "canada canadian cfia sfc licence bilingual french label import duty toronto montreal vancouver",
  "/global-export/import-to-japan": "japan 日本 tokyo quarantine notification mhlw import duty japanese label",
  "/global-export/import-to-germany": "germany deutschland eu quota 09.4032 lucid packaging register zoll einfuhr ble eur.1 german label",
  "/global-export/import-to-saudi-arabia": "saudi arabia ksa السعودية sfda ghad fasah gulf arabic label riyadh jeddah import duty",
  "/global-export/import-to-france": "france français paris eu quota 09.4032 franceagrimer syderep ademe citeo epr french label import douane",
  "/global-export/import-to-italy": "italy italia rome milan eu quota 09.4032 conai agrim maeci italian label import dogana",
  "/global-export/import-to-spain": "spain españa madrid barcelona eu quota 09.4032 agrim rpp registro envases spanish label import aduana",
  "/global-export/import-to-netherlands": "netherlands holland nederland rotterdam amsterdam eu quota 09.4032 rvo verpact dutch label import douane",
  "/global-export/import-to-south-korea": "south korea korean 한국 seoul busan mfds impfood facility registration korean label import duty",
  "/global-export/import-to-uae": "uae united arab emirates dubai abu dhabi الإمارات gafta montaji municipality arabic label import duty",
  "/maison/team": "team people contact who export sales quality label manager staff",
  "/privacy": "privacy policy data protection personal gdpr rgpd delete my data",
  "/tender": "tender rfq rfp rfi call for bids specification upload send file offer quotation supermarket private label buyer appel d'offres ausschreibung licitacion gara",
  "/packaged-products/sales-kit": "sales kit media photos pictures images download press product texts sheet pdf distributor reseller marketing catalogue orzeta zip",
  "/tunisian-olive-oil/data": "open data csv download statistics press journalist figures",
  "/global-export/shipping-times": "shipping time transit days sea freight port arrival delivery date eta ramadan christmas suez cape vessel rotterdam new york jeddah shanghai",
  "/my-olived": "my olived account login log in order tracking track status documents invoice client space sign in",
  "/maison/film": "film video movie watch mill harvest how olive oil is made",
  "/questions": "faq questions answers help",
  "/glossary": "glossary words terms meaning definition",
};

export type SearchLabels = Awaited<ReturnType<typeof getSiteCopy>>["ui"]["search"];

/**
 * Everything the site search can find, in the page's language: every page of the route tree,
 * the home page sections, the downloads, the documents sent on request, the buyer questions and
 * the two main actions. Built on the server and handed to the header with the labels.
 */
export async function buildSearchIndex(locale: Locale, t: Dictionary): Promise<SearchItem[]> {
  const copy = await getSiteCopy(locale);
  const names = { t, copy, locale };
  const href = (path: string) => localizeHref(locale, path);
  const contact = (params: Record<string, string>) => `${href("/contact")}?${new URLSearchParams(params)}#enquiry`;
  const items: SearchItem[] = [];

  // Every page, with the name of the section it belongs to.
  for (const route of routes) {
    const { name, description } = routeName(route, names);
    const parent = route.parent && route.parent !== "/" ? routeAt(route.parent) : undefined;
    const where = parent ? routeName(parent, names).name : undefined;
    const extra = TOOL_KEYWORDS[route.path];
    items.push({ href: href(route.path), title: name, text: description, group: "pages", where, keywords: `${route.path.replaceAll("-", " ")}${extra ? ` ${extra}` : ""}` });
  }

  // Each ORZETA tin and PET size, opened in 3D on its page.
  for (const pack of orzetaPacks) {
    const path = `/packaged-products/${pack.page}`;
    const size = formatSize(pack.ml);
    items.push({
      href: `${href(path)}#pack-${pack.key}`,
      title: `ORZETA · ${copy.containerPlanner.materials[pack.material]} · ${size}`,
      text: t.packaged.packs.texts[pack.text],
      group: "pages",
      where: routeName(routeAt(path)!, names).name,
      keywords: `${pack.page} ${size.replace(" ", "")} orzeta 3d ${fill(t.packaged.packs.view, { name: size })}`,
    });
  }

  // The answers of the questions hub, each leading to its group.
  const qaWhere = routeName(routeAt("/questions")!, names).name;
  copy.questions.groups.forEach((g, gi) => {
    for (const x of g.items) items.push({ href: `${href("/questions")}#group-${gi + 1}`, title: x.q, text: x.a, group: "questions", where: `${qaWhere} · ${g.title}` });
  });

  // The words of the glossary, each leading to its letter.
  const glossaryWhere = routeName(routeAt("/glossary")!, names).name;
  for (const x of copy.glossary.terms) {
    const letter = glossaryLetter(x.term, locale);
    items.push({ href: `${href("/glossary")}${letter ? `#letter-${letter}` : "#terms"}`, title: x.term, text: x.text, group: "questions", where: glossaryWhere, keywords: "meaning definition what is" });
  }

  // The sections of the home page.
  const home = t.common.nav.home;
  const b = copy.business;
  const sections: [string, string, string][] = [
    ["solutions", copy.routes.solutions.name, b.solutions.title],
    ["quality", b.quality.label, b.quality.title],
    ["grove", b.grove.label, b.grove.title],
    ["quote", b.quote.label, b.quote.title],
  ];
  for (const [id, title, text] of sections) items.push({ href: `${href("/")}#${id}`, title, text, group: "sections", where: home });

  // All the tools and guides, in one list.
  items.push({ href: `${href("/solutions")}#tools`, title: copy.ui.menuTools, text: copy.routes.solutions.name, group: "sections", where: copy.routes.solutions.name, keywords: "calculator calculators tools guides resources planner checker" });

  // Downloads and documents.
  const cm = copy.commercial;
  items.push({ href: `${href("/quality/certifications")}#catalogue`, title: cm.catalogue, text: cm.catalogueText, group: "downloads", where: `PDF · ${commercial.catalogue.size}`, keywords: "pdf catalog brochure", file: true });
  // The two parts of the document library, then what it offers on request.
  const docs = copy.qualityDocuments;
  for (const key of ["technical", "export"] as const) {
    items.push({ href: href(libraryHref(key)), title: docs.categories[key].name, text: docs.categories[key].text, group: "pages", where: copy.routes.qualityDocuments.name, keywords: "documents certificates library" });
  }
  for (const { key, status, category } of library) {
    const doc = docs.items[key];
    items.push({ href: href(libraryHref(category)), title: doc.name, text: doc.text, group: "downloads", where: docs.states[status], keywords: "certificate document" });
  }

  // Buyer questions, answered on the How to buy page.
  const faqWhere = routeName(routeAt("/bulk-olive-oil/how-to-buy")!, names).name;
  for (const f of t.bulk.faq.items) items.push({ href: `${href("/bulk-olive-oil/how-to-buy")}#questions`, title: f.q, text: f.a, group: "questions", where: faqWhere });

  // The main actions: a quote, and the enquiry categories that are not a page of their own.
  const categories = categoryLabels(t);
  items.push({ href: `${href("/")}#quote`, title: t.common.requestQuote, text: b.quote.text, group: "actions", keywords: "price prices offer quotation contact buy" });
  items.push({ href: contact({ interest: "packaged" }), title: categories.packaged, text: copy.quote.packagedText, group: "actions", keywords: "orzeta wholesale retailer importer" });
  items.push({ href: contact({ interest: "distributor" }), title: categories.distributor, text: copy.quote.distributorText, group: "actions", keywords: "distributor territory partner represent" });
  items.push({ href: contact({ interest: "general" }), title: categories.general, text: b.form.generalText, group: "actions", keywords: "question contact" });
  items.push({ href: contact({ interest: "sample" }), title: categories.sample, text: copy.commercial.sampleLead, group: "actions", keywords: "sample samples test" });

  const listed = await listedPages();
  const found = items.filter((item) => listed(stripLocale(item.href.split(/[?#]/)[0]!)));

  // Who made the website: a card over the page.
  const dev = t.footer.developer;
  found.push({ href: DEVELOPER_CARD_HREF, title: `${dev.open} · ${developer.name}`, text: dev.role, group: "actions", keywords: `developer developed by web designer website made by creator programmer portfolio ${t.footer.developedBy} ${t.footer.portfolio} ${developer.email}`, card: true });
  return found;
}

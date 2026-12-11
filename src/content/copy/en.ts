/**
 * Site copy for the section pages (everything below the seven main pages), in English: the
 * source. Other languages only override what they translate (copy/index.ts falls back to
 * English per string). Facts and numbers come from content/catalog.ts; {placeholders} are
 * filled in the pages. Light markup: **bold**.
 */
const en = {
  ui: {
    breadcrumb: "You are here",
    overview: "Overview",
    home: "Home",
    inThisSection: "In this section",
    requestQuote: "Request a quote",
    requestSample: "Request a sample",
    chapters: "Chapters",
    search: {
      button: "Search",
      placeholder: "Search pages, products, documents…",
      empty: "No results for “{query}”",
      askTeam: "Ask our export team",
      suggested: "Suggested",
      groups: { pages: "Pages", sections: "Home chapters", downloads: "Downloads & documents", questions: "Buyer questions", actions: "Quick actions" },
      hintMove: "to move",
      hintOpen: "to open",
      hintClose: "to close",
    },
    requestDocument: "Request this document",
    officialSource: "Official source",
    openStudio: "Open OLIVED Studio",
    newTab: "opens in a new tab",
  },

  /** Name and one-line summary of each page: menu cards, footer, page titles and descriptions. */
  routes: {
    maisonHistory: {
      name: "History",
      description: "From the Phoenicians to four generations of our family: the story behind OLIVED's Tunisian olive oil.",
    },
    maisonGroves: {
      name: "Groves & mill",
      description: "1,500 ha of plantations in the Sfax region, cold extraction within hours of harvest and 900 t of stainless-steel storage.",
    },
    qualityCertifications: {
      name: "Certifications",
      description: "IOC-certified laboratory, ONH export verification, FDA registration and EU and USDA organic certification.",
    },
    qualityLaboratory: {
      name: "Laboratory & analysis",
      description: "What we test in every lot of extra virgin olive oil, what each value means, and the independent laboratories behind it.",
    },
    qualityTraceability: {
      name: "Traceability",
      description: "One chain of custody from the grove to your shipment: harvest, milling, storage, analysis and export.",
    },
    qualityDocuments: {
      name: "Documents",
      description: "Specification sheets, certificates of analysis, organic and FDA certificates: the documents buyers ask for, sent on request.",
    },
    bulkFormats: {
      name: "Shipment formats",
      description: "Barrels, carton and IBC totes, flexitanks, road tankers and bulk vessels: which format fits your volume.",
    },
    bulkBuying: {
      name: "How to buy",
      description: "From enquiry to shipment in four steps, with samples, specifications and export documents.",
    },
    packagedDistributors: {
      name: "Become a distributor",
      description: "Represent ORZETA in your market: exclusive territory options, sales support and reliable supply.",
    },
    privateLabelHow: {
      name: "How it works",
      description: "From your idea to your shelf in five steps: bottle, label, market checks, review, production and shipment.",
    },
    privateLabelPackaging: {
      name: "Bottles & packaging",
      description: "Marasca and Dorica glass, PET and tin, from 250 ml to 5 L, in export cases on standard pallets.",
    },
    privateLabelStudio: {
      name: "Label design studio",
      description: "Design your label online with your market's required wording, live compliance checks and a 3D bottle preview.",
    },
    privateLabelMarkets: {
      name: "Label rules by country",
      description: "What an olive oil label must show in 25 countries, and the templates OLIVED Studio prepares for each.",
    },
  },

  maisonHistory: {
    eyebrow: "Our history",
    title: "Three thousand years of Tunisian olive oil, four generations of our family",
    lead: "Olive oil has been made in Tunisia since Phoenician times. Our family has grown olives in the Sfax region since 1916, and OLIVED has exported its oil since 2006.",
    countryTitle: "Tunisia, a land of olive oil",
    houseTitle: "The OLIVED house",
  },

  maisonGroves: {
    eyebrow: "Groves & mill",
    title: "Our groves, our mill, our tanks: one source",
    lead: "We grow, harvest, mill and store our oil ourselves in the Sfax region, so every litre is traceable to its grove.",
    grovesTitle: "The groves",
    grovesText: "1,500 hectares of plantations in the Sfax region, one of the largest olive forests in the world. Olives are picked by hand at optimal ripeness and carried in ventilated crates.",
    varietiesTitle: "Our varieties",
    millTitle: "The mill",
    millText: "Olives are cold milled, at 27 °C or below, within hours of harvest. Our extraction capacity is 180 tonnes a day, complemented by trusted partner mills.",
    storageTitle: "Storage",
    storageText: "900 tonnes of stainless-steel tanks in a temperature-controlled atmosphere, with gentle filtration, for stable supply all year.",
  },

  qualityCertifications: {
    eyebrow: "Certifications",
    title: "Certified at every step, from the laboratory to the border",
    lead: "Our laboratory, our exports, our facilities and our organic oil are each certified by an independent body.",
    items: {
      ioc: "Our in-house laboratory is certified by the International Olive Council, the intergovernmental body that sets the trade standard for olive oil.",
      onh: "All the olive oil we export is verified and certified by Tunisia's national oil office.",
      fda: "Our facilities are registered with the U.S. Food and Drug Administration.",
      euOrganic: "Our organic extra virgin olive oil is certified to the EU organic regulation.",
      usdaOrganic: "Our organic extra virgin olive oil is certified to the USDA National Organic Program.",
    },
    labsTitle: "Independent laboratories",
    labs: {
      sgs: "Analyses every product before export, with sampling by third parties for impartiality.",
      olea: "Tastes and selects our olive oils, confirming their flavour profiles.",
      tts: "Oversees safety and security controls.",
    },
  },

  qualityLaboratory: {
    eyebrow: "Laboratory & analysis",
    title: "What we measure in every lot, and why",
    lead: "Extra virgin is a legal grade, defined by chemical limits and a tasting panel. These are the values our laboratory and SGS check before any oil leaves Sfax.",
    tableTitle: "Extra virgin olive oil: the IOC limits",
    tableNote: "Limits of the extra virgin category in the IOC trade standard. The measured values of each lot are on its certificate of analysis.",
    columns: { parameter: "Parameter", limit: "Limit", meaning: "What it tells you" },
    limits: {
      acidity: { name: "Free acidity", meaning: "Free fatty acids, as oleic acid. It rises when olives are damaged or wait too long before milling." },
      peroxide: { name: "Peroxide value", meaning: "The first stage of oxidation. A low value means fresh oil, kept from air, heat and light." },
      k232: { name: "K232 (UV absorbance)", meaning: "Early oxidation products. It rises as the oil ages or is badly stored." },
      k268: { name: "K268 (UV absorbance)", meaning: "Later oxidation products. A high value can also reveal refined oil." },
      deltaK: { name: "ΔK", meaning: "A check on the K268 peak that reveals refined or overheated oil." },
      ethylEsters: { name: "Fatty acid ethyl esters", meaning: "They rise when olives ferment before milling: a marker of fruit quality." },
      defects: { name: "Median of defects", meaning: "A trained tasting panel finds no sensory defect." },
      fruity: { name: "Median of fruity", meaning: "The panel tastes the fruit of fresh olives." },
    },
    processTitle: "Our quality controls",
  },

  qualityTraceability: {
    eyebrow: "Traceability",
    title: "Every litre traceable, from the plot to the bottle",
    lead: "One company holds the oil from the tree to your shipment. Each lot keeps its records, analyses and documents from harvest to export.",
    chainTitle: "The chain of custody",
  },

  qualityDocuments: {
    eyebrow: "Documents",
    title: "The documents your buyers, importers and auditors ask for",
    lead: "We send each document for the exact oil and lot you are considering, usually within 24 hours.",
    items: {
      specSheet: { name: "Specification sheet", text: "Grade, chemical and sensory specification of the oil on offer." },
      coa: { name: "Certificate of analysis", text: "The measured values of a lot, from our laboratory and SGS." },
      organicCert: { name: "Organic certificate", text: "EU Organic and USDA NOP certification for organic extra virgin olive oil." },
      fdaRegistration: { name: "FDA registration", text: "The registration of our facilities with the U.S. FDA." },
      dossier: { name: "Certification dossier", text: "IOC, ONH and FDA documentation with laboratory reports, in one file." },
      originCert: { name: "Export documents", text: "Certificate of origin and the documents your destination requires for each shipment." },
    },
  },

  bulkGrade: {
    eyebrow: "Bulk olive oil grade",
    specTitle: "Specification",
    specLead: "The limits of the grade in the IOC trade standard. Your offer comes with the measured values of the lot.",
    formatsTitle: "Ships in every bulk format",
    certificationsTitle: "Certifications",
    otherGrade: "Also available",
    facts: {
      origin: "Origin",
      originValue: "Sfax, Tunisia",
      extraction: "Extraction",
      extractionValue: "Cold, ≤ 27 °C",
      acidity: "Free acidity",
      acidityValue: "≤ 0.8 %",
      varieties: "Varieties",
      varietiesValue: "Chemlali · Chetoui",
    },
  },

  bulkFormats: {
    eyebrow: "Shipment formats",
  },

  bulkBuying: {
    eyebrow: "How to buy",
    title: "From your enquiry to your shipment",
    lead: "Tell us the oil, the volume and the destination. We confirm availability, send a sample and the documents, and ship on the agreed terms.",
    exportTitle: "Export-ready for your destination",
  },

  signature: {
    eyebrow: "ORZETA Signature",
    usesTitle: "How to use it",
    formatsTitle: "Bottles and sizes",
    casesLabel: "Bottles per case",
    otherSignatures: "The other Signatures",
    seeIn3d: "See the bottles in 3D",
    supply: "Available under the ORZETA brand or as your private label.",
    privateLabelLink: "Bottle it under your own brand",
  },

  packagedDistributors: {
    eyebrow: "Distribution",
  },

  privateLabelHow: {
    eyebrow: "How it works",
  },

  privateLabelPackaging: {
    eyebrow: "Bottles & packaging",
    title: "Glass, PET or tin, from 250 ml to 5 L",
    lead: "The same oil in every format, packed in export cases on standard pallets. Formats can be combined on one order.",
    sizesLabel: "Sizes",
  },

  privateLabelStudio: {
    eyebrow: "OLIVED Studio",
  },

  privateLabelMarkets: {
    eyebrow: "Label rules by country",
    title: "What your olive oil label must show, country by country",
    lead: "OLIVED Studio has a label template for each of these 25 countries, with the required wording and the checks the rules imply.",
    regions: { europe: "Europe", americas: "Americas", gulf: "Gulf", asia: "Asia", oceania: "Oceania" },
    draft: "Template in preparation",
    other: "Your country is not listed? Studio has a general template, and our team checks your destination's rules with you.",
  },

  market: {
    eyebrow: "Private label · {country}",
    title: "Private label olive oil for {country}",
    lead: "What an extra virgin olive oil label must show in {country}, and how OLIVED prepares it with you.",
    languagesTitle: "Label languages",
    rulesTitle: "Rules that apply",
    fieldsTitle: "What the label must show",
    fieldsLead: "The OLIVED Studio template for {country} has a field for each item, filled with our oil's details where we know them.",
    common: {
      brand: "Brand name",
      designation: "Product designation (extra virgin olive oil)",
      origin: "Country of origin: Tunisia",
      netQuantity: "Net quantity",
      ingredients: "Ingredients",
      storage: "Storage instructions",
      producer: "Producer and bottler",
      bestBefore: "Best before or expiry date",
      lot: "Lot number",
      importer: "Importer name and address",
      nutrition: "Nutrition table",
    },
    extra: {
      category: "The category statement required for extra virgin olive oil",
      frenchName: "The product name in French as well as English",
      arabicName: "The product name and the label information in Arabic",
      productionDate: "The production date",
      eacMark: "The EAC mark and the Chestny ZNAK DataMatrix code",
      foodType: "The food type (식품유형)",
      gluten: "The gluten statement",
    },
    checksTitle: "Checked as you design",
    checksText: "Studio checks every mandatory statement, the text height and the barcode for {country} while you type, and our team reviews the label before anything is printed.",
    draftNote: "This template has no supplied label artwork yet. Check the wording with your importer before printing.",
    start: "Design a label for {country}",
    allCountries: "All countries",
  },

  contactTopics: {
    sample: "Sample request: {product}",
    document: "Document request: {document}",
    quote: "Quote request: {product}",
  },
  /** Home page: the strength chapter's two points and the buyer questions for every way of buying. */
  homeExtra: {
    strength: {
      millTitle: "Our own mill, our own tanks",
      millText: "Olives are crushed within hours of harvest in our mill in Sfax, and the oil rests in temperature-controlled stainless-steel tanks until it ships.",
      teamTitle: "One team, from the grove to your port",
      teamText: "The people who grow the olives also prepare the lab analyses, the export documents and the shipment, so you have one contact for everything.",
    },
    faq: {
      q1: { q: "Which ways can I buy from OLIVED?", a: "Three: bulk olive oil, from barrels and totes to flexitanks and road tankers; the ORZETA range, ready for distributors and retailers; and private label, our oil bottled under your own brand in glass, PET or tin." },
      q2: { q: "Can you bottle olive oil under our own brand?", a: "Yes. Choose the bottle, design your label for your market in OLIVED Studio, and we bottle, check and ship it with the export documents." },
      q3: { q: "What is OLIVED Studio?", a: "Our online label design tool for importers and distributors: your market's required wording, live compliance checks and a 3D preview of the bottle. When the design is ready, you send it to our team for review." },
      q4: { q: "Can I distribute the ORZETA range?", a: "Yes. ORZETA comes in three signatures, Sun, Grove and Organic, from 250 ml to 5 L. Apply as a distributor and we send you the price list and conditions for your market." },
      q5: { q: "Which certifications and documents come with the oil?", a: "Our oil is analysed in an IOC-certified laboratory, exports are verified by the ONH, and SGS analyses it before shipment. Organic oil is certified EU Organic and USDA NOP. The certificates and lot documents come with each order." },
      q6: { q: "How do I get a sample and a quote?", a: "Use the form at the bottom of this page, or request a sample, and tell us the product, the volume and the destination. Our export team replies within 24 business hours." },
    },
  },
  /** The ten chapters of the home page: a short label and the chapter's line. */
  homeChapters: {
    origin: { label: "The origin", title: "Everything begins with the land." },
    legacy: { label: "The legacy", title: "A century of knowledge in every drop." },
    strength: { label: "The strength", title: "Rooted locally. Built globally." },
    craft: { label: "The craft", title: "Nature, perfected by precision." },
    promise: { label: "The promise", title: "Quality is our constant." },
    possibilities: { label: "The possibilities", title: "One origin. Three ways to partner." },
    signature: { label: "The signature", title: "The finest expression of our expertise." },
    difference: { label: "The difference", title: "Beyond production. Beyond expectations." },
    dialogue: { label: "The dialogue", title: "Transparency at every step." },
    nextChapter: { label: "The next chapter", title: "The future grows together." },
  },
  /** Harvest box, downloads, sample requests and the call button. */
  commercial: {
    harvest: "Harvest {season}",
    harvestInProgress: "Harvest in progress",
    harvestComplete: "Harvest complete · oil in storage",
    available: "Extra virgin available",
    nextShipment: "Next shipment",
    onRequest: "Confirmed within 24 h",
    checkAvailability: "Check availability",
    bookCall: "Book a 15-minute call",
    bookCallTopic: "Call request: 15 minutes with the export team",
    downloads: "Downloads",
    downloadsLead: "The catalogue and specification sheets, free to download. Certificates and lot documents are sent on request.",
    catalogue: "Catalogue 2026",
    catalogueText: "The house, the ORZETA range, formats and bulk supply. Prices come with your quote.",
    specSheet: "Specification sheet · {grade}",
    specSheetText: "IOC limits, origin, varieties and extraction.",
    download: "Download",
    request: "Request",
    onRequestTitle: "Sent on request",
    sampleTitle: "Request a sample of {product}",
    sampleLead: "Grade, quantity and destination are enough. We send the sample with its specification sheet.",
    quantity: "Quantity",
    quantityPlaceholder: "e.g. 1 × 20 ft flexitank, 2 pallets",
    sampleSubmit: "Send sample request",
  },
};

export type SiteCopy = typeof en;
export default en;

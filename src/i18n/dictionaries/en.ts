/**
 * English — the source dictionary. fr.ts and ar.ts must have exactly the same shape
 * (TypeScript enforces it). Light markup: **bold**, *italic*, newline = line break.
 * Option `value`s sent to the backend stay in English so the sales team reads one language.
 */
const en = {
  meta: {
    siteTitle: "OLIVED | Tunisian Olive Oil Producer: Bulk, ORZETA and Private Label",
    titleTemplate: "%s | OLIVED Tunisia",
    siteDescription:
      "Extra virgin olive oil for importers, distributors and brands: in bulk, bottled as ORZETA, or under your own label.",
    ogImageAlt: "OLIVED olive groves in Sfax, Tunisia",
    home: {
      ogTitle: "OLIVED | Tunisian Olive Oil Producer: Bulk, ORZETA and Private Label",
      ogDescription: "Extra virgin olive oil for importers, distributors and brands: in bulk, bottled as ORZETA, or under your own label.",
    },
    maison: {
      title: "Notre Maison — Heritage & Vision | OLIVED Tunisian Olive Oil",
      description:
        "Discover the OLIVED Maison — a Tunisian house built on thousand-year-old heritage, single-source philosophy and international excellence.",
    },
    quality: {
      title: "Quality Certifications & Standards",
      description:
        "OLIVED quality certifications: International Olive Council (IOC), ONH, FDA registration, and laboratory partnerships with SGS, Oléa Conseil and TTS Monastir.",
    },
    bulk: {
      title: "Bulk Olive Oil for Professional Buyers | OLIVED Tunisia",
      description:
        "Bulk Extra Virgin olive oil from Tunisia for professional buyers — choose the specification and shipment format that fit your business, in Flexitank, IBC or drums.",
    },
    packaged: {
      title: "ORZETA Olive Oil — Sun, Grove & Organic Signatures | OLIVED Tunisia",
      description: "ORZETA by OLIVED: three signatures of 100% Tunisian extra virgin olive oil, cold extracted. Sun for cooking, Grove for finishing, Organic for attentive everyday cooking. In glass, PET and tin.",
    },
    privateLabel: {
      title: "Private Label Olive Oil from Tunisia — Your Brand, Our Oil | OLIVED",
      description: "Tunisian extra virgin olive oil bottled under your own brand, in glass, PET or tin. Design your label for your market in OLIVED Studio, with automatic label checks and a 3D preview.",
    },
    contact: {
      title: "Contact & Quote Request | OLIVED — Premium Tunisian Olive Oil",
      description:
        "Contact OLIVED to request a bulk quote or enquire about the ORZETA packaged collection. We respond within 24 business hours.",
    },
  },

  notFound: {
    title: "Page not found",
    text: "The page you are looking for does not exist or has moved.",
    home: "Back to the home page",
  },
  common: {
    nav: {
      home: "Home",
      solutions: "Business Solutions",
      export: "Global Export",
      maison: "Company",
      quality: "Quality",
      bulk: "Bulk Olive Oil",
      packaged: "ORZETA Distribution",
      privateLabel: "Private Label",
      orzeta: "ORZETA",
      contact: "Contact",
    },
    mainNavigation: "Main navigation",
    homeLink: "OLIVED — home",
    requestQuote: "Request a Quote",
    language: "Language",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    themeLabel: "Theme",
    themeLight: "Light",
    themeDark: "Dark",
    themeSystem: "System",
    whatsapp: "Chat with OLIVED on WhatsApp",
    address: "Rue Saltianya, Sfax, Tunisia",
    becomeDistributor: "Become a Distributor",
  },

  footer: {
    tagline: "Producer and exporter of Tunisian extra virgin olive oil. Home of the ORZETA brand.",
    contact: "Contact",
    rights: "OLIVED. All rights reserved. Premium Tunisian Olive Oil.",
  },

  home: {
    stats: {
      labels: [
        "Hectares of Groves",
        "MT — Annual Production",
        "T — Stainless-Steel Storage",
        "MT/Day — Extraction Capacity",
        "Family Heritage",
        "International Export",
      ],
    },
    fullbleed: {
      title: "From Our Tunisian Groves to Global Markets — Controlled at Every Step.",
    },
    journey: {
      eyebrow: "Traceability",
      title: "One chain of custody,\n*grove to shipment.*",
      steps: [
        { step: "Grove", fact: "1,500 ha", text: "Manual harvest at optimal ripeness, in plantations rooted in the Sfax region of Tunisia." },
        { step: "Extraction", fact: "180 MT/day", text: "Cold milling (≤ 27 °C) within hours of harvest, complemented by trusted partner mills." },
        { step: "Laboratory", fact: "IOC-recognised", text: "An in-house laboratory recognised by the International Olive Council." },
        { step: "Storage", fact: "900 T", text: "Stainless-steel tanks in a temperature-controlled atmosphere, for stable, dependable supply." },
        { step: "Shipment", fact: "SGS-verified", text: "SGS analysis and export documentation before every shipment." },
      ],
    },
    solutions: {
      distributorQuestion: "Interested in representing ORZETA in your market?",
    },
    export: {
      eyebrow: "Export Capabilities",
      lead: "We supply importers, distributors and private labels in more than 40 countries across North America, Europe, the Gulf, Asia and Oceania. Tell us the product, estimated volume and destination, and our team will prepare the right commercial and export response.",
      features: [
        "Bulk and packaged solutions",
        "Flexitank, IBC and drums",
        "Export documentation",
        "SGS analysis before shipment",
        "Tailored quotation",
      ],
    },
    landing: {
      hero: {
        title: ["Tunisian olive oil,", "Old Lands. Infinite Value. Every Drop."],
      },
      tunisia: {
        text: "Tunisia’s olive story spans nearly three thousand years. From Phoenician Carthage to the Roman cities and the vast groves of Sfax, the olive tree has shaped its land, its economy and its people. Today the country ranks among the world’s leading olive oil producers, yet here oil has never been just a crop: it is a heritage, a craft and a way of life, passed from one generation to the next. OLIVED was born from that legacy.",
        storyTag: "Olive oil through the ages",
        chapters: [
          {
            year: "c. 800 BC",
            title: "The Phoenicians and Carthage",
            text: "Phoenician sailors settle the coast and found Carthage. Olive growing spreads, and Mago of Carthage writes a treatise on farming that Rome later had translated into Latin.",
            alt: "An olive branch heavy with green olives above the Mediterranean Sea",
          },
          {
            year: "Roman era",
            title: "Oil for Rome",
            text: "Roman Africa becomes one of the empire's great sources of olive oil. Its wealth raises cities such as Thysdrus, today El Jem, with one of the largest amphitheatres of the Roman world.",
            alt: "An ancient olive tree at sunset on a Mediterranean hillside",
          },
          {
            year: "19th century",
            title: "The olive forest of Sfax",
            text: "Around Sfax, olive trees are planted in wide rows suited to the dry climate, until the plain becomes one of the largest olive forests in the world.",
            alt: "Endless rows of olive trees across the plain of Sfax",
          },
          {
            year: "Today",
            title: "A world leader",
            text: "With more than 80 million olive trees, Tunisia ranks among the world's leading olive oil exporters. The harvest is still a family celebration.",
            alt: "A Tunisian woman in traditional dress sifting freshly picked olives at the harvest",
          },
        ],
      },
      house: {
        text: "For millennia, Tunisia has been a cradle of olive oil. Olived carries this legacy forward. We follow each lot from the grove to the bottle, for full traceability and consistent quality, year after year.",
        storyTag: "Our story",
        chapters: [
          {
            year: "1916",
            title: "A family of olive growers",
            text: "Our family's olive heritage begins. Each harvest passes the know-how on, over four generations.",
            alt: "A grower on a ladder picking olives by hand into a basket",
          },
          {
            year: "2006",
            title: "OLIVED is founded",
            text: "OLIVED is founded in the Sfax region and our Tunisian extra virgin olive oil starts to travel. One house for the whole chain: harvest, cold extraction, controlled storage and export.",
            alt: "A trailer full of freshly picked olives in the grove",
          },
          {
            year: "Today",
            title: "From Sfax to more than 40 countries",
            text: "1,500 ha of plantations, 3,000 t of olive oil a year and 180 t of extraction a day, for importers, distributors and private labels.",
            alt: "A bottle of ORZETA extra virgin olive oil on crates of olives in the grove",
          },
        ],
      },
      offer: {
        cards: [
          { title: "Bulk olive oil", text: "Extra virgin, conventional and organic. From barrels and IBC totes to flexitanks." },
          { title: "ORZETA, our brand", text: "One origin, three expressions: Sun for cooking, Grove for finishing, Organic." },
          { title: "Private label", text: "The same oil in glass, PET or tin, bottled under your own label." },
        ],
        photoAlts: [
          "Shipping containers for bulk olive oil export",
          "The three ORZETA bottles: Sun, Grove and Organic",
          "Three olive oil bottles with blank labels, ready for your brand",
        ],
      },
      process: {
        steps: [
          {
            name: "Harvest",
            title: "Picked by hand, at optimal ripeness.",
            text: "Manual harvest, then fast transport in ventilated crates to keep the fruit fresh.",
          },
          { name: "Mill", title: "Cold milled within hours.", text: "Milling at 27 °C or below, hours after harvest, to preserve the aromas." },
          {
            name: "Store",
            title: "Kept in stainless steel.",
            text: "900 t of tanks in a temperature-controlled atmosphere, with gentle filtration.",
          },
          {
            name: "Verify",
            title: "Tested by accredited laboratories.",
            text: "An IOC-recognised laboratory, and SGS analysis of every product before export.",
          },
          { name: "Ship", title: "Traceable from plot to bottle.", text: "Bottled or in bulk, with export documentation and full traceability." },
        ],
      },
      range: {
        useLabel: "Use",
        rows: [
          {
            name: "ORZETA Sun Signature",
            role: "Everyday essential",
            use: "For cooking",
            text: "100% Tunisian extra virgin olive oil, cold extracted. Solar, generous and Mediterranean: the oil for the pan, the roast and the oven. Cook with the sun.",
            detail: "Pan-frying, roasting, oven-baked vegetables",
          },
          {
            name: "ORZETA Grove Signature",
            role: "Finishing essential",
            use: "For finishing raw",
            text: "100% Tunisian extra virgin olive oil, cold extracted. Elegant, fresh and aromatic: the last drizzle that completes the dish. Finish with the grove.",
            detail: "Salads, burrata, hummus, bread",
          },
          {
            name: "ORZETA Organic Signature",
            role: "Organic essential",
            use: "Certified organic",
            text: "100% Tunisian extra virgin olive oil, certified organic (EU and USDA) and cold extracted. Made for organic retail, health-food shelves and everyday cooking.",
            detail: "Attentive everyday cooking",
          },
        ],
      },
    },
    cta: {
      title: "Tell Us What You Need",
      text: "Share your product, estimated volume and destination. Our export team will respond within 24 business hours.",
    },
  },

  maison: {
    hero: {
      eyebrow: "Notre Maison",
      title: "A Tunisian House.\n*For the World's Finest Tables.*",
      scroll: "Discover the Maison",
    },
    intro: {
      label: "Groupe OLIVED",
      title: "A House Built\n*Over Generations*",
      body: "Founded in 2006 in the Sfax region, OLIVED has built a fully integrated, single-source model over four generations — from our own groves to extraction, controlled storage and global distribution.",
    },
    figures: ["Founded", "Generations", "Hectares", "Countries"],
    heritage: {
      imageAlt: "Millennial olive trees — Sfax Region, Tunisia",
      caption: "Sfax Region · Tunisia · Since Antiquity",
      label: "Patrimoine Tunisien",
      title: "A Land of\n*Civilisation*",
      poem: "For over millennia,\nthe olive tree has shaped this land.\n\nNot as agriculture —\nbut as culture.",
      varieties: "Chemlali · Chetoui · Oueslati · Zarazi · Picholine Tunisienne",
      facts: [
        "Tunisia is among the world's leading olive oil exporters.",
        "Over **80 million olive trees** across the country.",
        "Nearly **30%** of cultivable land dedicated to olive groves.",
        "**Chemlali** — mildness and aromatic richness, with a high polyphenol content.",
        "**Chetoui** — elegant bitterness, also high in polyphenols.",
      ],
    },
    philosophy: {
      eyebrow: "Single-Source Philosophy",
      title: "When Origin Is Known,\n*Everything Else Follows.*",
      sub: "We follow each lot from harvest to shipment, so every litre is traceable from grove to bottle.",
      primary: "Request a Presentation",
      secondary: "Discover Our Grades",
    },
    final: {
      stats: ["ha of Plantations", "MT Annual Production", "MT/Day Extraction"],
      title: "Work With\n*OLIVED*",
      sub: "For bulk buyers, distributors and brand partners.",
    },
  },

  quality: {
    hero: {
      eyebrow: "Certifications",
      title: "Quality Certifications & Standards",
      lead: "OLIVED adheres to the highest quality standards. Our laboratory is recognised by the International Olive Council (IOC), and all exported olive oil is verified and certified by the ONH. Our facilities are also registered with the FDA, ensuring the safety and quality of our products.",
    },
    lab: {
      imageAlt: "Laboratory sample analysis",
      eyebrow: "Laboratory Partners",
      title: "Commitment to Quality: Partnerships with Leading Laboratories",
      text: "At **OLIVED**, quality is non-negotiable. We have official partnerships with three highly recognized laboratories to ensure the highest standards for our olive oil. **SGS** conducts comprehensive analysis of all products before export, with sampling performed by third parties for impartiality. **Oléa Conseil** specializes in tasting and selecting our olive oils, confirming their exceptional flavor profiles. Additionally, **TTS Monastir** oversees all safety and security controls, ensuring every drop meets stringent quality and safety standards. These collaborations reflect our unwavering commitment to delivering premium olive oil you can trust.",
    },
    mills: {
      eyebrow: "Sourcing Network",
      title: "Collaborating with Trusted Oil Mill Partners",
      lead: "In addition to our own production, **OLIVED** collaborates with trusted oil mill partners who share our commitment to quality and sustainability. These partnerships allow us to expand our offerings while maintaining the same rigorous standards of traceability, authenticity, and excellence. By working closely with these mills, we ensure that every drop of olive oil bearing the **OLIVED** name reflects our dedication to tradition, innovation, and the unparalleled taste of Tunisia.",
      slides: [
        "Hand-picking freshly harvested olives from a harvest net",
        "Partner mill workers harvesting olives in the orchard",
        "Crate of freshly harvested olives ready for pressing",
        "Hand-selecting ripe olives on the branch",
      ],
    },
    process: {
      eyebrow: "Our Process",
      title: "A controlled process, from harvest to bottle",
      lead: "Each step of our production is carefully controlled to guarantee the quality of our olive oil, in accordance with the strictest international standards.",
      steps: [
        { title: "Harvest", text: "Manual harvest at optimal ripeness, to preserve the aromas and beneficial properties of the olive." },
        { title: "Olive transport", text: "Fast, careful transport in ventilated crates, to keep the fruit fresh and prevent oxidation." },
        { title: "Milling", text: "Cold milling (≤ 27 °C) within hours of harvest." },
        { title: "Stainless-steel storage", text: "Tanks in a temperature-controlled atmosphere, to preserve stability and taste." },
        { title: "Filtration", text: "Gentle filtration that removes impurities without altering the oil's natural components." },
        { title: "Bottling", text: "Bottling in a controlled environment, for hygiene, safety and quality." },
        { title: "Quality control", text: "Physicochemical analyses and regular tastings, to make sure the oil meets international standards." },
        { title: "Traceability", text: "From the plot to the bottle, through a secure digital system." },
      ],
    },
    certsLabel: "Certifications and international compliance",
    cta: {
      title: "Request our certification dossier",
      text: "IOC, ONH and FDA documentation and laboratory reports — sent within 24 business hours.",
      secondary: "Explore Grades",
    },
  },

  bulk: {
    hero: {
      eyebrow: "Select Your Oil",
      title: "Find the Right Olive Oil",
      lead: "Premium Tunisian extra virgin olive oil in bulk, conventional and organic — sourced from the heart of Tunisia's olive groves, with extensive storage capacity and flexible delivery solutions.",
    },
    tabsLabel: "Olive oil grade",
    conventional: {
      tab: "Conventional",
      title: "Extra Virgin Olive Oil",
      text: "Extra Virgin Olive Oil, compliant with IOC standards: naturally extracted, fruity and free from sensory defects, with acidity no higher than 0.8%.",
      appsLabel: "Main Applications",
      apps: "Premium bottling · Private label · Bulk",
      footnote: "Specification sheet, sample and batch documentation available on request.",
      imageAlt: "Conventional Extra Virgin Olive Oil",
    },
    organic: {
      tab: "Organic",
      title: "Organic Extra Virgin Olive Oil",
      text: "Organic Extra Virgin Olive Oil certified to EU Organic and USDA NOP standards, compliant with IOC criteria for acidity, purity and sensory quality.",
      certsLabel: "Certifications",
      footnote: "Organic certification, specification sheet, sample and batch documentation available on request.",
      imageAlt: "Organic Extra Virgin Olive Oil",
    },
    requestOil: "Request This Oil",
    formats: {
      eyebrow: "Shipment Formats",
      title: "Six ways to ship our olive oil",
      lead: "From a few barrels for a first order to a full vessel, every format carries the same oil, with the same analysis and documents.",
      ask: "Ask About This Format",
      labels: { capacity: "Capacity", pallet: "Per pallet", container: "Per 40′ container", best: "Best for" },
      items: [
        {
          name: "Carton totes",
          capacity: "999–1,041 L (264–275 gal)",
          pallet: "1 tote",
          container: "21 totes",
          best: "One-way shipments of medium volumes",
          text: "A cardboard tote with a food-grade inner bag. Light and recyclable, with no empty container to send back.",
          alt: "Carton tote on a pallet",
        },
        {
          name: "Barrels",
          capacity: "208–220 L (55–58 gal) each",
          pallet: "4 barrels",
          container: "120 barrels",
          best: "Trial orders and small volumes",
          text: "Food-grade barrels that are easy to move, store and open without pumping equipment.",
          alt: "Three food-grade barrels",
        },
        {
          name: "IBC totes",
          capacity: "999–1,041 L (264–275 gal)",
          pallet: "1 tote",
          container: "21 totes",
          best: "Regular supply of medium volumes",
          text: "A rigid tote in a steel cage with a bottom valve, for steady deliveries into your bottling line.",
          alt: "IBC tote on a pallet",
        },
        {
          name: "Flexitank",
          capacity: "20–23 t (22,000–25,000 L)",
          pallet: "Not applicable",
          container: "1 flexitank",
          best: "Full-container orders",
          text: "One large food-grade bag fills a 40′ container: the most oil per container and the least packaging per litre.",
          alt: "Flexitank inside a 40-foot container",
        },
        {
          name: "Road tanker",
          capacity: "About 28 t (30,000 L)",
          pallet: "Not applicable",
          container: "Road transport",
          best: "Deliveries by road",
          text: "A food-grade road tanker delivers straight to your storage tanks, with no packaging to handle.",
          alt: "Road tanker truck",
        },
        {
          name: "Bulk shipment",
          capacity: "500 t",
          pallet: "Not applicable",
          container: "Maritime bulk transport",
          best: "Large industrial volumes",
          text: "Maritime bulk transport for bottlers, blenders and refiners buying by the shipload.",
          alt: "Bulk carrier vessel",
        },
      ],
    },
    analysis: {
      eyebrow: "Choosing a format",
      title: "Which format for your volume?",
      lead: "The right format depends on how much you buy at a time, how you receive the oil and how you empty it. The chart compares how much oil each format carries in one load.",
      chartTitle: "Olive oil per load, in litres",
      chartNote: "A 40′ container for totes, barrels and flexitanks; one truck for the road tanker. Bars show the catalogue's range. A bulk shipment of 500 t, about {vessel} litres, is not drawn: it would be {times} times longer than the road tanker's bar.",
      tableCaption: "Olive oil per load",
      tableFormat: "Format",
      tableLitres: "Litres per load",
      guideTitle: "From your volume to a format",
      guide: [
        { volume: "Under 5 MT", format: "Barrels", why: "Buy only what you need, and handle it without pumps." },
        { volume: "5 – 20 MT", format: "IBC or carton totes", why: "About 1,000 L each, palletised: up to 21 in one container." },
        { volume: "20 – 100 MT", format: "Flexitanks", why: "20–23 t per container, with the least packaging per litre." },
        { volume: "100 – 500 MT", format: "Flexitanks or road tankers", why: "Several containers, or road deliveries of about 28 t." },
        { volume: "500 MT +", format: "Bulk shipment", why: "500 t by sea for the largest volumes." },
      ],
    },
    process: {
      eyebrow: "From Enquiry to Shipment",
      title: "A Clear Purchasing Process",
      steps: [
        { title: "Share Your Requirements", text: "Tell us the oil category, target specification, volume and destination." },
        { title: "Receive Our Proposal", text: "We confirm availability, suitable format and commercial terms." },
        { title: "Validate the Oil", text: "Review the specification, sample and applicable batch documentation." },
        { title: "Confirm Shipment", text: "The order is prepared according to the agreed terms and destination." },
      ],
    },
    faq: {
      eyebrow: "Before You Enquire",
      title: "Buyer FAQ",
      items: [
        {
          q: "Which olive oil grade is available?",
          a: "OLIVED supplies Extra Virgin olive oil, in conventional and certified organic. Availability can vary by season — our team will confirm current options for your request.",
        },
        {
          q: "Can OLIVED work with a target specification?",
          a: "Yes. Share your target specification and application, and we will confirm whether it can be met or propose the closest available match.",
        },
        {
          q: "Which bulk shipment formats are offered?",
          a: "Flexitank, IBC totes and barrels, as well as carton totes, road tanker (28 t) and maritime bulk shipment (500 t), depending on the volume and destination.",
        },
        {
          q: "How can I receive a sample and quotation?",
          a: "Submit the bulk enquiry form below with your requirements. Our export team will get back to you with the sample process and a tailored quotation.",
        },
      ],
    },
    cta: {
      title: "Request Your Bulk Offer",
      text: "Provide the essential details and our export team will prepare a tailored response.",
    },
  },

  packaged: {
    hero: {
      kicker: "The ORZETA range",
      titleSoft: "One origin.",
      titleStrong: "Three expressions.",
      primary: "Discover the Range",
      secondary: "Request the Price List",
      meta: [
        { label: "Signatures", value: "Sun · Grove · Organic" },
        { label: "Formats", value: "250 ml to 5 L" },
        { label: "Supply", value: "ORZETA brand or private label" },
      ],
    },
    collection: {
      eyebrow: "Our Products",
      title: "Three signatures, one label system",
      lead: "The colour of the label tells you how to use it.",
      sun: {
        imageAlt: "ORZETA Sun Signature extra virgin olive oil, 750 ml bottle with an orange label",
        kicker: "Everyday essential",
        title: "ORZETA Sun Signature",
        text: "For cooking: pan-frying, roasting, oven-baked vegetables and everyday cuisine.",
        chips: ["Solar", "Generous", "Everyday", "Mediterranean"],
        note: "Cook with the sun",
      },
      grove: {
        imageAlt: "ORZETA Grove Signature extra virgin olive oil, 1 L bottle with a deep green label",
        kicker: "Finishing essential",
        title: "ORZETA Grove Signature",
        text: "For finishing raw: salads, burrata, hummus, bread, or a drizzle over any dish.",
        chips: ["Elegant", "Fresh", "Aromatic", "Finishing"],
        note: "Finish with the grove",
      },
      organic: {
        imageAlt: "ORZETA Organic Signature extra virgin olive oil, 1 L bottle with a cream label",
        kicker: "Organic essential",
        title: "ORZETA Organic Signature",
        text: "Certified organic (EU and USDA), for organic retail, health-food shelves and everyday cooking.",
        chips: ["Organic", "Authentic", "Attentive", "Everyday"],
        note: "Certified organic",
      },
    },
    editorial: {
      eyebrow: "The ORZETA Signature",
      title: "Gold and the olive tree, in one name",
      text: "The name Orzeta joins or, gold, and the olive tree. Each bottle carries the light of Tunisian groves and the care of the hands that harvest them.",
      notes: [
        { title: "One origin", text: "100% Tunisian extra virgin olive oil, from a land where olive oil has been made since Phoenician times." },
        { title: "Cold extracted", text: "Milled cold, at 27 °C or below, within hours of harvest to keep the oil's aromas." },
        { title: "Single source", text: "Harvested, crushed, packaged and delivered by us, with full traceability from grove to bottle." },
        { title: "One label system", text: "From the smallest bottle to the largest tin, the range stays recognisable." },
      ],
    },
    formats: {
      eyebrow: "Available Formats",
      title: "Packaging solutions tailored to every market",
      lead: "From the table bottle to the kitchen tin, every format carries the same three labels: Sun, Grove and Organic.",
      cards: [
        {
          kicker: "Glass",
          title: "Marasca & Dorica",
          text: "Our premium format, for retail shelves, fine food and gifting.",
          items: [
            "Marasca: 250 ml, 500 ml, 750 ml and 1 L",
            "Dorica: 250 ml, 500 ml and 750 ml",
            "Cases of 6, 12 or 24 bottles",
          ],
        },
        {
          kicker: "PET",
          title: "Everyday PET",
          text: "Lightweight and shatter-resistant, for everyday use and high-volume retail.",
          items: ["1 L, 3 L and 5 L", "Cases of 6 (1 L) or 2 (3 L and 5 L)", "Sun, Grove and Organic labels"],
        },
        {
          kicker: "Tin",
          title: "Tin Can",
          text: "Protects the oil from light, for kitchens, food service and long-haul export.",
          items: ["1 L, 3 L and 5 L", "Cases of 6 (1 L) or 2 (3 L and 5 L)", "Sun, Grove and Organic labels"],
        },
      ],
    },
    viewer3d: {
      eyebrow: "See it in 3D",
      title: "Turn the bottle in your hands",
      lead: "Each ORZETA Signature, as it stands on the shelf. Drag to turn it, zoom in on the label and the cap, and switch from one oil to the next.",
      labels: {
        canvas: "{name}, a 3D model you can turn with the mouse, a finger or the arrow keys",
        hint: "Drag to turn",
        loading: "Loading the 3D bottle…",
        error: "The 3D view isn't available on this device. Here is the bottle.",
        left: "Turn left",
        right: "Turn right",
        zoomIn: "Zoom in",
        zoomOut: "Zoom out",
        reset: "Reset the view",
        pause: "Stop turning",
        play: "Turn by itself",
        shape: "Bottle",
        shapes: { marasca: "Marasca · 1 L", dorica: "Dorica · 750 ml" },
      },
    },
    website: {
      eyebrow: "The ORZETA website",
      title: "Meet ORZETA at home, on orzeta.com",
      text: "orzeta.com is the brand's own website. It presents the three Signatures in detail, shares Mediterranean recipes for each oil and tells the story behind the brand. It is in French, English and Arabic.",
      points: [
        "Sun, Grove and Organic, in Marasca and Dorica bottles from 250 ml to 1 L",
        "Nine Mediterranean recipes, each paired with the right oil",
        "The story of ORZETA: born in Tunisia, made for the world",
        "A partner page for distributors, restaurants, fine grocers and corporate gifts",
      ],
      button: "Visit orzeta.com",
      newTab: "opens in a new tab",
      alts: { sun: "ORZETA Sun Signature bottle", grove: "ORZETA Grove Signature bottle", organic: "ORZETA Organic Signature bottle" },
    },
    cta: {
      title: "Mix your order, ready to ship",
      text: "Formats and signatures can be combined on the same order, packed in export cases on standard pallets. Ask us for the price list or a quote by volume.",
      primary: "Request the Price List",
      secondary: "Ask for a Quote",
    },
  },

  privateLabel: {
    hero: {
      eyebrow: "Private Label",
      title: "Your brand.",
      titleStrong: "Our Tunisian olive oil.",
      lead: "We bottle our extra virgin olive oil under your own label, in glass, PET or tin, ready for the shelves of your market. You design the label in OLIVED Studio; we check it, produce it and ship it.",
      studio: "Design your label in OLIVED Studio",
      quote: "Request a quote",
      imageAlt: "Olive oil bottles with blank labels, ready for your brand",
    },
    why: {
      eyebrow: "Why private label with OLIVED",
      title: "One source behind your brand",
      items: [
        { title: "Oil you can trace", text: "Oil from all over Tunisia, stored and bottled by us in the Sfax region. Each lot is followed from the grove to your bottle." },
        { title: "Checked before it ships", text: "Every lot is analysed before export, with the documents your importer and your market ask for." },
        { title: "Labels built for your market", text: "Templates with the required wording for 25 countries, and checks for every mandatory statement, text size and barcode." },
        { title: "One partner for the whole run", text: "Bottle, label, case and shipment from one supplier, combined on the same order and packed on standard pallets." },
      ],
    },
    formats: {
      eyebrow: "Bottles and formats",
      title: "Choose the bottle for your shelf",
      cards: [
        { kicker: "Glass", title: "Marasca & Dorica", text: "For retail shelves, fine food and gifting.", items: ["Marasca: 250 ml, 500 ml, 750 ml and 1 L", "Dorica: 250 ml, 500 ml and 750 ml", "Cases of 6, 12 or 24 bottles"] },
        { kicker: "PET", title: "Everyday PET", text: "Light and shatter-resistant, for everyday use and high-volume retail.", items: ["1 L, 3 L and 5 L", "Cases of 6 (1 L) or 2 (3 L and 5 L)"] },
        { kicker: "Tin", title: "Tin can", text: "Keeps the oil from light, for kitchens, food service and long-haul export.", items: ["1 L, 3 L and 5 L", "Cases of 6 (1 L) or 2 (3 L and 5 L)"] },
      ],
    },
    steps: {
      title: "From your idea to your shelf, in five steps",
      items: [
        { title: "Choose the bottle", text: "Glass, PET or tin, the size and the oil: conventional or organic extra virgin." },
        { title: "Design the label", text: "In OLIVED Studio: your logo, colours and text, on the front and both sides." },
        { title: "Pass the market checks", text: "The Studio checks every mandatory statement for your market as you type." },
        { title: "OLIVED review", text: "Our team reviews the design with you before anything is printed." },
        { title: "Production and shipment", text: "We bottle, pack and ship with the export documents for your destination." },
      ],
    },
    studio: {
      eyebrow: "OLIVED Studio",
      title: "Design your label online, see it on the bottle",
      text: "OLIVED Studio is our online design tool for importers and distributors. Start from your market's template, make it yours, and send it to us for review.",
      points: [
        "Your market's required wording, ready to fill in",
        "Move, resize and restyle every block; add your logos",
        "Automatic checks for each mandatory statement, text size and barcode",
        "A 3D preview of the bottle from every side",
        "Messages with the OLIVED team on each design",
      ],
      button: "Open OLIVED Studio",
      account: "Create an account for your company in a minute.",
      shots: [
        { alt: "OLIVED Studio: choosing the brand, the product and the bottle, with the 3D preview", caption: "1 · Choose the brand, the product and the bottle" },
        { alt: "OLIVED Studio: designing the front of the label beside its 3D bottle", caption: "2 · Design the front and see it on the bottle" },
        { alt: "OLIVED Studio: the label's sides with the market checklist", caption: "3 · Complete the sides with the market checks" },
        { alt: "OLIVED Studio: the projects page with label previews and approval status", caption: "4 · Follow every project and its approval" },
      ],
    },
    cta: {
      title: "Ready to put your name on Tunisian olive oil?",
      text: "Design your label in the Studio, or tell us about your project and we prepare a quote.",
      studio: "Start in OLIVED Studio",
      quote: "Request a quote",
    },
  },
  contact: {
    hero: {
      title: "Contact OLIVED",
    },
    info: {
      email: "Email",
      phone: "Phone",
      location: "Location",
      responseTime: "Response Time",
      responseValue: "Within 24 business hours",
    },
    distributor: {
      eyebrow: "Distribution Network",
      title: "Become an OLIVED distributor",
      text: "We are actively building exclusive distribution agreements in key markets. If you are an established importer or distributor looking for a reliable, premium Tunisian olive oil source, we want to hear from you.",
      benefits: [
        { title: "Exclusive Territory Options", text: "Market exclusivity agreements available for qualified partners" },
        { title: "Marketing Support", text: "Sales materials, samples and dedicated account management" },
        { title: "Reliable Supply Chain", text: "Consistent volume, documentation and delivery across seasons" },
      ],
      imageAlt: "A hand sorting freshly picked olives at the harvest",
    },
  },

  carousel: {
    label: "Partner mills",
    previous: "Previous image",
    next: "Next image",
    slideOf: "{n} of {total}",
  },

  form: {
    variants: {
      contact: {
        submit: "Send Request",
        note: "We respond within 24 business hours · All enquiries treated with strict confidentiality",
      },
    },
    fullName: "Full Name",
    fullNamePlaceholder: "John Smith",
    company: "Company",
    companyPlaceholder: "Your company",
    email: "Business Email",
    emailPlaceholder: "you@company.com",
    phone: "Phone",
    phonePlaceholder: "+1 000 000 0000",
    country: "Country / Destination",
    destinationCountry: "Destination Country",
    countryPlaceholder: "e.g. Germany, UAE, USA…",
    interests: { bulk: "Bulk Olive Oil", packagedOrzeta: "Packaged / ORZETA", privateLabel: "Private Label", distributor: "Become a Distributor" },
    organicPreference: "Conventional or Organic",
    selectOption: "Select an option",
    preferredFormat: "Preferred Format",
    selectFormat: "Select a format",
    volume: "Estimated Volume",
    selectRange: "Select a range",
    targetSpec: "Target Specification or Application",
    targetSpecPlaceholder: "e.g. intended use or specification target",
    message: "Message",
    messagePlaceholder: "Tell us about your project, grade preferences or packaging requirements…",
    options: {
      "Extra Virgin Olive Oil": "Extra Virgin Olive Oil",
      "Not sure yet": "Not sure yet",
      Conventional: "Conventional",
      Organic: "Organic",
      "No preference": "No preference",
      Flexitank: "Flexitank",
      "IBC 1000L": "IBC 1000L",
      "Food-Grade Drums": "Food-Grade Drums",
      "Carton Totes": "Carton Totes",
      "Road Tanker": "Road Tanker",
      "Bulk Shipment": "Bulk Shipment",
      "Under 5 MT": "Under 5 MT",
      "5 – 20 MT": "5 – 20 MT",
      "20 – 100 MT": "20 – 100 MT",
      "100 – 500 MT": "100 – 500 MT",
      "500 MT +": "500 MT +",
    },
    sending: "Sending…",
    thanks: "Thank you — your enquiry has been received.",
    thanksText: "Our export team will respond within 24 business hours.",
    thanksTextPending: "We have saved your request. If you do not hear from us within 24 business hours, please email Contact@olived.tn.",
    another: "Send another enquiry",
    errors: {
      fullName: "Full name is required",
      company: "Company is required",
      email: "A valid email is required",
      country: "Country is required",
      interests: "Select at least one enquiry type",
      oilCategory: "Olive oil category is required",
      organicPreference: "Select conventional or organic",
      volume: "Estimated volume is required",
      format: "Preferred format is required",
      targetSpec: "Target specification is required",
      message: "Message is required",
      network: "We could not send your enquiry. Please try again, or email Contact@olived.tn.",
      server: "Please check the highlighted fields.",
      rateLimit: "Too many enquiries from this connection. Please try again later, or email Contact@olived.tn.",
      tooLong: "This text is too long. Please shorten it.",
    },
  },
};

export type Dictionary = typeof en;
export default en;

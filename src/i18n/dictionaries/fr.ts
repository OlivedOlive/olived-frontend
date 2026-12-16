import type { Dictionary } from "./en";

/** Français. Same shape as en.ts. */
const fr: Dictionary = {
  meta: {
    siteTitle: "OLIVED | Producteur d'huile d'olive tunisienne : vrac, ORZETA, marque privée",
    titleTemplate: "%s | OLIVED Tunisie",
    siteDescription:
      "Huile d'olive extra vierge pour importateurs, distributeurs et marques : en vrac, en bouteille sous la marque ORZETA ou sous votre étiquette.",
    ogImageAlt: "Oliveraies OLIVED à Sfax, Tunisie",
    home: {
      ogTitle: "OLIVED | Producteur d'huile d'olive tunisienne : vrac, ORZETA, marque privée",
      ogDescription:
        "Huile d'olive extra vierge pour importateurs, distributeurs et marques : en vrac, en bouteille sous la marque ORZETA ou sous votre étiquette.",
    },
    maison: {
      title: "Notre Maison — Héritage et vision | OLIVED, huile d'olive tunisienne",
      description:
        "Découvrez la Maison OLIVED — une maison tunisienne fondée sur un héritage millénaire, une philosophie mono-origine et l'excellence internationale.",
    },
    quality: {
      title: "Certifications et normes de qualité",
      description:
        "Certifications qualité OLIVED : Conseil oléicole international (COI), ONH, enregistrement FDA et partenariats de laboratoire avec SGS, Oléa Conseil et TTS Monastir.",
    },
    bulk: {
      title: "Huile d'olive en vrac pour acheteurs professionnels | OLIVED Tunisie",
      description:
        "Huile d'olive extra vierge tunisienne en vrac pour acheteurs professionnels — choisissez la spécification et le format d'expédition adaptés à votre activité : flexitank, IBC ou fûts.",
    },
    packaged: {
      title: "Huile d'olive ORZETA : vente en gros et distribution | OLIVED Tunisie",
      description: "ORZETA est la gamme de marque d'OLIVED : des huiles d'olive extra vierges tunisiennes, proposées à la vente en gros et à la distribution internationales, en verre, PET et bidon métallique.",
    },
    privateLabel: {
      title: "Huile d'olive en marque privée de Tunisie — Votre marque, notre huile | OLIVED",
      description: "Huile d'olive extra vierge tunisienne embouteillée sous votre marque, en verre, PET ou bidon métallique. Demandez d'abord un devis, envoyez votre création ou dessinez votre étiquette dans OLIVED Studio.",
    },
    contact: {
      title: "Contact et demande de devis | OLIVED — Huile d'olive tunisienne premium",
      description:
        "Contactez OLIVED pour l'huile d'olive en vrac, l'achat d'ORZETA en gros, la fabrication sous marque privée, un partenariat de distribution ou un échantillon.",
    },
  },

  notFound: {
    title: "Page introuvable",
    text: "La page que vous recherchez n'existe pas ou a été déplacée.",
    home: "Retour à l'accueil",
  },
  common: {
    nav: {
      home: "Accueil",
      solutions: "Nos solutions",
      export: "Export",
      maison: "L'entreprise",
      quality: "Qualité",
      bulk: "Huile d'olive en vrac",
      packaged: "Distribution ORZETA",
      privateLabel: "Fabrication sous marque privée",
      orzeta: "ORZETA",
      contact: "Contact",
    },
    mainNavigation: "Navigation principale",
    homeLink: "OLIVED — accueil",
    requestQuote: "Demander un devis",
    language: "Langue",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
    themeLabel: "Thème",
    themeLight: "Clair",
    themeDark: "Sombre",
    themeSystem: "Système",
    whatsapp: "Discuter avec OLIVED sur WhatsApp",
    address: "Rue Saltianya, Sfax, Tunisie",
    categories: {
      packaged: "ORZETA en gros",
      distributor: "Partenariat de distribution",
      sample: "Demander un échantillon",
      general: "Demande générale",
    },
    response: "Notre équipe export répondra à votre demande dans les meilleurs délais.",
  },

  footer: {
    tagline: "Producteur et exportateur d'huile d'olive vierge extra tunisienne. La maison de la marque ORZETA.",
    contact: "Contact",
    rights: "OLIVED. Tous droits réservés. Huile d'olive tunisienne premium.",
  },

  home: {
    stats: {
      labels: [
        "Hectares d'oliveraies",
        "t — Production annuelle",
        "t — Stockage en inox",
        "t/jour — Capacité d'extraction",
        "Héritage familial",
        "Export international",
      ],
    },
    fullbleed: {
      title: "De nos oliveraies tunisiennes aux marchés mondiaux — maîtrisé à chaque étape.",
    },
    journey: {
      eyebrow: "Traçabilité",
      title: "Une seule chaîne de traçabilité,\n*de l'oliveraie à l'expédition.*",
      steps: [
        { step: "Oliveraie", fact: "1 500 ha", text: "Récolte manuelle à maturité optimale, dans des plantations enracinées dans la région de Sfax, en Tunisie." },
        { step: "Extraction", fact: "180 t/jour", text: "Trituration à froid (≤ 27 °C) dans les heures qui suivent la récolte, complétée par des moulins partenaires de confiance." },
        { step: "Laboratoire", fact: "Reconnu par le COI", text: "Un laboratoire interne reconnu par le Conseil oléicole international." },
        { step: "Stockage", fact: "900 t", text: "Des cuves en inox sous atmosphère à température contrôlée, pour un approvisionnement stable et fiable." },
        { step: "Expédition", fact: "Vérifié SGS", text: "Analyse SGS et documentation export avant chaque expédition." },
      ],
    },
    solutions: {
      distributorQuestion: "Vous souhaitez représenter ORZETA sur votre marché ?",
    },
    export: {
      eyebrow: "Capacités export",
      lead: "Nous approvisionnons importateurs, distributeurs et marques de distributeur dans plus de 40 pays, en Amérique du Nord, en Europe, dans le Golfe, en Asie et en Océanie. Indiquez-nous le produit, le volume estimé et la destination : notre équipe préparera la réponse commerciale et export adaptée.",
      features: [
        "Solutions en vrac et conditionnées",
        "Flexitank, IBC et fûts",
        "Documentation export",
        "Analyse SGS avant expédition",
        "Devis sur mesure",
      ],
    },
    landing: {
      hero: {
        title: ["L'huile d'olive tunisienne,", "Terres anciennes, valeur infinie, chaque goutte."],
      },
      tunisia: {
        text: "L’histoire de l’olivier en Tunisie s’étend sur près de trois mille ans. De la Carthage phénicienne aux cités romaines et aux vastes oliveraies de Sfax, l’olivier a façonné sa terre, son économie et son peuple. Le pays compte aujourd’hui parmi les premiers producteurs d’huile d’olive au monde, mais ici l’huile n’a jamais été une simple culture : c’est un héritage, un savoir-faire et un art de vivre, transmis de génération en génération. OLIVED est né de cet héritage.",
        storyTag: "L’huile d’olive à travers les âges",
        chapters: [
          {
            year: "v. 800 av. J.-C.",
            title: "Les Phéniciens et Carthage",
            text: "Des marins phéniciens s’installent sur la côte et fondent Carthage. L’oléiculture se répand, et Magon de Carthage écrit un traité d’agriculture que Rome fera ensuite traduire en latin.",
            alt: "Une branche d’olivier chargée d’olives vertes au-dessus de la Méditerranée",
          },
          {
            year: "Époque romaine",
            title: "De l’huile pour Rome",
            text: "L’Afrique romaine devient l’une des grandes sources d’huile d’olive de l’empire. Sa richesse fait naître des villes comme Thysdrus, l’actuelle El Jem, et l’un des plus grands amphithéâtres du monde romain.",
            alt: "Un olivier ancien au coucher du soleil sur une colline méditerranéenne",
          },
          {
            year: "XIXᵉ siècle",
            title: "La forêt d’oliviers de Sfax",
            text: "Autour de Sfax, les oliviers sont plantés en larges rangées adaptées au climat sec, jusqu’à faire de la plaine l’une des plus grandes forêts d’oliviers du monde.",
            alt: "Des rangées d’oliviers à perte de vue dans la plaine de Sfax",
          },
          {
            year: "Aujourd’hui",
            title: "Un leader mondial",
            text: "Avec plus de 80 millions d’oliviers, la Tunisie compte parmi les premiers exportateurs d’huile d’olive au monde. La récolte reste une fête de famille.",
            alt: "Une Tunisienne en tenue traditionnelle tamise des olives fraîchement cueillies pendant la récolte",
          },
        ],
      },
      house: {
        text: "Depuis des millénaires, la Tunisie est un berceau de l'huile d'olive. Olived prolonge cet héritage. Nous suivons chaque lot de l'oliveraie à la bouteille, pour une traçabilité totale et une qualité constante, année après année.",
        storyTag: "Notre histoire",
        chapters: [
          {
            year: "1916",
            title: "Une famille d'oléiculteurs",
            text: "Notre héritage familial dans l'olivier commence. Chaque récolte transmet le savoir-faire, sur quatre générations.",
            alt: "Un oléiculteur sur une échelle cueille les olives à la main dans un panier",
          },
          {
            year: "2006",
            title: "Naissance d’OLIVED",
            text: "OLIVED naît dans la région de Sfax et notre huile d’olive extra vierge tunisienne commence à voyager. Une seule maison pour toute la chaîne : récolte, extraction à froid, stockage contrôlé et export.",
            alt: "Une remorque pleine d’olives fraîchement cueillies dans l’oliveraie",
          },
          {
            year: "Aujourd'hui",
            title: "De Sfax à plus de 40 pays",
            text: "1 500 ha de plantations, 3 000 t d'huile d'olive par an et 180 t d'extraction par jour, pour les importateurs, distributeurs et marques de distributeur.",
            alt: "Une bouteille d'huile d'olive vierge extra ORZETA sur des caisses d'olives dans l'oliveraie",
          },
        ],
      },
      offer: {
        photoAlts: [
          "Conteneurs pour l'export d'huile d'olive en vrac",
          "Les trois bouteilles ORZETA : Sun, Grove et Organic",
          "Trois bouteilles d'huile d'olive aux étiquettes vierges, prêtes pour votre marque",
        ],
      },
      process: {
        steps: [
          {
            name: "Récolte",
            title: "Cueillies à la main, à maturité optimale.",
            text: "Récolte manuelle, puis transport rapide en caisses ventilées pour garder la fraîcheur du fruit.",
          },
          {
            name: "Trituration",
            title: "Triturées à froid en quelques heures.",
            text: "Trituration à 27 °C au plus, dans les heures qui suivent la récolte, pour préserver les arômes.",
          },
          {
            name: "Stockage",
            title: "Conservée dans l'inox.",
            text: "900 t de cuves sous atmosphère à température contrôlée, avec une filtration douce.",
          },
          {
            name: "Contrôle",
            title: "Analysée par des laboratoires accrédités.",
            text: "Un laboratoire reconnu par le COI, et une analyse SGS de chaque produit avant l'export.",
          },
          {
            name: "Expédition",
            title: "Traçable de la parcelle à la bouteille.",
            text: "En bouteille ou en vrac, avec la documentation export et une traçabilité totale.",
          },
        ],
      },
      range: {
        useLabel: "Usage",
        rows: [
          {
            name: "ORZETA Sun Signature",
            role: "L'essentiel du quotidien",
            use: "Pour cuire",
            text: "Huile d'olive vierge extra 100 % tunisienne, extraite à froid. Solaire, généreuse et méditerranéenne : l'huile de la poêle, du rôti et du four. Cuisinez avec le soleil.",
            detail: "Poêlées, rôtis, légumes au four",
          },
          {
            name: "ORZETA Grove Signature",
            role: "L'essentiel à table",
            use: "Pour finir à cru",
            text: "Huile d'olive vierge extra 100 % tunisienne, extraite à froid. Élégante, fraîche et aromatique : le dernier trait qui achève le plat.",
            detail: "Salades, burrata, houmous, pain",
          },
          {
            name: "ORZETA Organic Signature",
            role: "L'essentiel bio",
            use: "Certifiée biologique",
            text: "Huile d'olive vierge extra 100 % tunisienne, certifiée biologique (UE et USDA) et extraite à froid. Pensée pour les enseignes bio, les rayons santé et la cuisine de tous les jours.",
            detail: "Une cuisine attentive au quotidien",
          },
        ],
      },
    },
    cta: {
      title: "Dites-nous ce dont vous avez besoin",
      text: "Indiquez votre produit, la quantité estimée et la destination. Notre équipe export prépare la réponse.",
    },
  },

  maison: {
    hero: {
      eyebrow: "Notre Maison",
      title: "Une maison tunisienne.\n*Pour les plus belles tables du monde.*",
      scroll: "Découvrir la Maison",
    },
    intro: {
      label: "Groupe OLIVED",
      title: "Une maison bâtie\n*au fil des générations*",
      body: "Fondée en 2006 dans la région de Sfax, OLIVED a bâti un modèle intégré et mono-origine sur quatre générations — de nos propres oliveraies à l'extraction, au stockage maîtrisé et à la distribution mondiale.",
    },
    figures: ["Fondation", "Générations", "Hectares", "Pays"],
    heritage: {
      imageAlt: "Oliviers millénaires — région de Sfax, Tunisie",
      caption: "Région de Sfax · Tunisie · Depuis l'Antiquité",
      label: "Patrimoine tunisien",
      title: "Une terre de\n*civilisation*",
      poem: "Depuis des millénaires,\nl'olivier façonne cette terre.\n\nNon comme une agriculture —\nmais comme une culture.",
      varieties: "Chemlali · Chetoui · Oueslati · Zarazi · Picholine tunisienne",
      facts: [
        "La Tunisie compte parmi les premiers exportateurs mondiaux d'huile d'olive.",
        "Plus de **80 millions d'oliviers** dans tout le pays.",
        "Près de **30 %** des terres cultivables consacrées aux oliveraies.",
        "**Chemlali** — douceur et richesse aromatique, haute teneur en polyphénols.",
        "**Chetoui** — amertume élégante, haute teneur en polyphénols.",
      ],
    },
    philosophy: {
      eyebrow: "Philosophie mono-origine",
      title: "Quand l'origine est connue,\n*tout le reste suit.*",
      sub: "Nous suivons chaque lot de la récolte à l'expédition : chaque litre est traçable de l'oliveraie à la bouteille.",
      primary: "Demander une présentation",
      secondary: "Découvrir nos qualités",
    },
    final: {
      stats: ["ha de plantations", "t de production annuelle", "t/jour d'extraction"],
      title: "Travailler avec\n*OLIVED*",
      sub: "Pour les acheteurs en vrac, les distributeurs et les partenaires de marque.",
    },
  },

  quality: {
    hero: {
      eyebrow: "Certifications",
      title: "Certifications et normes de qualité",
      lead: "OLIVED applique les plus hautes exigences de qualité. Notre laboratoire est reconnu par le Conseil oléicole international (COI), et toute l'huile d'olive exportée est vérifiée et certifiée par l'ONH. Nos installations sont également enregistrées auprès de la FDA, garantissant la sécurité et la qualité de nos produits.",
    },
    lab: {
      imageAlt: "Analyse d'échantillons en laboratoire",
      eyebrow: "Laboratoires partenaires",
      title: "L'engagement qualité : des partenariats avec des laboratoires de référence",
      text: "Chez **OLIVED**, la qualité n'est pas négociable. Nous avons des partenariats officiels avec trois laboratoires hautement reconnus afin de garantir les plus hautes exigences pour notre huile d'olive. **SGS** réalise une analyse complète de tous les produits avant l'export, avec un échantillonnage effectué par des tiers pour garantir l'impartialité. **Oléa Conseil** est spécialisé dans la dégustation et la sélection de nos huiles, confirmant leur profil aromatique exceptionnel. Enfin, **TTS Monastir** supervise l'ensemble des contrôles de sécurité, afin que chaque goutte réponde à des normes strictes de qualité et de sécurité. Ces collaborations traduisent notre engagement constant à fournir une huile d'olive premium digne de confiance.",
    },
    mills: {
      eyebrow: "Réseau d'approvisionnement",
      title: "Une collaboration avec des moulins partenaires de confiance",
      lead: "En complément de notre propre production, **OLIVED** collabore avec des moulins partenaires de confiance qui partagent notre engagement en faveur de la qualité et de la durabilité. Ces partenariats nous permettent d'élargir notre offre tout en maintenant les mêmes exigences rigoureuses de traçabilité, d'authenticité et d'excellence. En travaillant étroitement avec ces moulins, nous veillons à ce que chaque goutte d'huile portant le nom **OLIVED** reflète notre attachement à la tradition, à l'innovation et au goût incomparable de la Tunisie.",
      slides: [
        "Tri manuel d'olives fraîchement récoltées sur un filet",
        "Équipes d'un moulin partenaire récoltant les olives dans le verger",
        "Caisse d'olives fraîchement récoltées, prêtes pour le pressage",
        "Sélection à la main d'olives mûres sur la branche",
      ],
    },
    process: {
      eyebrow: "Notre processus",
      title: "Un processus maîtrisé, de la récolte à la bouteille",
      lead: "Chaque étape de notre production est soigneusement contrôlée pour garantir la qualité de notre huile d'olive, conformément aux normes internationales les plus strictes.",
      steps: [
        { title: "Récolte", text: "Récolte manuelle à maturité optimale, pour préserver les arômes et les bienfaits de l'olive." },
        { title: "Transport", text: "Transport rapide et soigné en caisses ventilées, pour garder la fraîcheur du fruit et éviter l'oxydation." },
        { title: "Trituration", text: "Trituration à froid (≤ 27 °C) dans les heures qui suivent la récolte." },
        { title: "Stockage inox", text: "Des cuves sous atmosphère à température contrôlée, pour préserver la stabilité et le goût." },
        { title: "Filtration", text: "Une filtration douce qui retire les impuretés sans altérer les composants naturels de l'huile." },
        { title: "Mise en bouteille", text: "Mise en bouteille en environnement contrôlé, pour l'hygiène, la sécurité et la qualité." },
        {
          title: "Contrôle qualité",
          text: "Analyses physico-chimiques et dégustations régulières, pour vérifier la conformité aux normes internationales.",
        },
        { title: "Traçabilité", text: "De la parcelle à la bouteille, grâce à un système numérique sécurisé." },
      ],
    },
    certsLabel: "Certifications et conformité internationale",
    cta: {
      title: "Demandez notre dossier de certification",
      text: "Documentation COI et ONH et rapports de laboratoire, envoyés sur demande.",
      secondary: "Découvrir nos qualités",
    },
  },

  bulk: {
    hero: {
      eyebrow: "Choisissez votre huile",
      title: "Trouvez la bonne huile d'olive",
      lead: "Huile d'olive vierge extra tunisienne en vrac, conventionnelle et biologique — au cœur des oliveraies tunisiennes, avec une grande capacité de stockage et des solutions de livraison flexibles.",
    },
    tabsLabel: "Qualité d'huile d'olive",
    conventional: {
      tab: "Conventionnelle",
      title: "Huile d'olive extra vierge",
      text: "Huile d'olive extra vierge conforme aux normes du COI : extraite naturellement, fruitée et exempte de défauts sensoriels, avec une acidité ne dépassant pas 0,8 %.",
      appsLabel: "Principales applications",
      apps: "Embouteillage premium · Marque de distributeur · Vrac",
      footnote: "Fiche de spécification, échantillon et documentation de lot disponibles sur demande.",
      imageAlt: "Huile d'olive extra vierge conventionnelle",
    },
    organic: {
      tab: "Biologique",
      title: "Huile d'olive extra vierge biologique",
      text: "Huile d'olive extra vierge biologique certifiée selon les normes EU Organic et USDA NOP, conforme aux critères du COI en matière d'acidité, de pureté et de qualité sensorielle.",
      certsLabel: "Certifications",
      footnote: "Certificat biologique, fiche de spécification, échantillon et documentation de lot disponibles sur demande.",
      imageAlt: "Huile d'olive extra vierge biologique",
    },
    requestOil: "Demander cette huile",
    formats: {
      eyebrow: "Formats d'expédition",
      title: "Six façons d'expédier notre huile d'olive",
      lead: "De quelques fûts pour une première commande à un navire complet, chaque format transporte la même huile, avec les mêmes analyses et documents.",
      ask: "Se renseigner sur ce format",
      labels: { capacity: "Capacité", pallet: "Par palette", container: "Par conteneur 40′", best: "Idéal pour" },
      items: [
        {
          name: "Cubitainers carton",
          capacity: "999–1 041 L (264–275 gal)",
          pallet: "1 cubitainer",
          container: "21 cubitainers",
          best: "Les envois sans retour de volumes moyens",
          text: "Un conteneur en carton avec une poche intérieure alimentaire. Léger et recyclable, sans emballage vide à renvoyer.",
          alt: "Cubitainer carton sur palette",
        },
        {
          name: "Fûts",
          capacity: "208–220 L (55–58 gal) chacun",
          pallet: "4 fûts",
          container: "120 fûts",
          best: "Les commandes d'essai et les petits volumes",
          text: "Des fûts alimentaires faciles à déplacer, à stocker et à ouvrir sans équipement de pompage.",
          alt: "Trois fûts alimentaires",
        },
        {
          name: "Cuves IBC",
          capacity: "999–1 041 L (264–275 gal)",
          pallet: "1 cuve",
          container: "21 cuves",
          best: "L'approvisionnement régulier de volumes moyens",
          text: "Une cuve rigide dans une cage en acier, avec vanne de vidange, pour des livraisons régulières vers votre ligne de conditionnement.",
          alt: "Cuve IBC sur palette",
        },
        {
          name: "Flexitank",
          capacity: "20–23 t (22 000–25 000 L)",
          pallet: "Sans objet",
          container: "1 flexitank",
          best: "Les commandes au conteneur complet",
          text: "Une grande poche alimentaire remplit un conteneur 40′ : le plus d'huile par conteneur et le moins d'emballage par litre.",
          alt: "Flexitank dans un conteneur de 40 pieds",
        },
        {
          name: "Camion-citerne",
          capacity: "Environ 28 t (30 000 L)",
          pallet: "Sans objet",
          container: "Transport routier",
          best: "Les livraisons par la route",
          text: "Un camion-citerne alimentaire livre directement dans vos cuves de stockage, sans emballage à manipuler.",
          alt: "Camion-citerne",
        },
        {
          name: "Vrac maritime",
          capacity: "500 t",
          pallet: "Sans objet",
          container: "Transport maritime en vrac",
          best: "Les grands volumes industriels",
          text: "Le transport maritime en vrac pour les conditionneurs, assembleurs et raffineurs qui achètent par cargaison.",
          alt: "Navire vraquier",
        },
      ],
    },
    analysis: {
      eyebrow: "Choisir un format",
      title: "Quel format pour votre volume ?",
      lead: "Le bon format dépend de la quantité achetée à chaque fois, de la manière dont vous recevez l'huile et dont vous la videz. Le graphique compare la quantité d'huile transportée par chargement.",
      chartTitle: "Huile d'olive par chargement, en litres",
      chartNote: "Un conteneur 40′ pour les cubitainers, fûts et flexitanks ; un camion pour la citerne. Les barres montrent la fourchette du catalogue. Un vrac maritime de 500 t, environ {vessel} litres, n'est pas dessiné : sa barre serait {times} fois plus longue que celle du camion-citerne.",
      tableCaption: "Huile d'olive par chargement",
      tableFormat: "Format",
      tableLitres: "Litres par chargement",
      guideTitle: "De votre volume au bon format",
      guide: [
        { volume: "Moins de 5 t", format: "Fûts", why: "Achetez seulement ce qu'il vous faut, et manipulez-le sans pompe." },
        { volume: "5 – 20 t", format: "Cuves IBC ou cubitainers carton", why: "Environ 1 000 L chacun, sur palette : jusqu'à 21 par conteneur." },
        { volume: "20 – 100 t", format: "Flexitanks", why: "20–23 t par conteneur, avec le moins d'emballage par litre." },
        { volume: "100 – 500 t", format: "Flexitanks ou camions-citernes", why: "Plusieurs conteneurs, ou des livraisons routières d'environ 28 t." },
        { volume: "500 t et plus", format: "Vrac maritime", why: "500 t par mer pour les plus grands volumes." },
      ],
    },
    process: {
      eyebrow: "De la demande à l'expédition",
      title: "Un processus d'achat clair",
      steps: [
        { title: "Partagez vos besoins", text: "Indiquez la catégorie d'huile, la spécification visée, le volume et la destination." },
        { title: "Recevez notre proposition", text: "Nous confirmons la disponibilité, le format adapté et les conditions commerciales." },
        { title: "Validez l'huile", text: "Examinez la spécification, l'échantillon et la documentation de lot applicable." },
        { title: "Confirmez l'expédition", text: "La commande est préparée selon les conditions et la destination convenues." },
      ],
    },
    faq: {
      eyebrow: "Avant votre demande",
      title: "FAQ acheteurs",
      items: [
        {
          q: "Quelle qualité d'huile d'olive est disponible ?",
          a: "OLIVED fournit de l'huile d'olive extra vierge, en conventionnel et en biologique certifié. La disponibilité peut varier selon la saison — notre équipe confirmera les options actuelles pour votre demande.",
        },
        {
          q: "OLIVED peut-il travailler sur une spécification cible ?",
          a: "Oui. Indiquez votre spécification cible et votre application, et nous confirmerons si elle peut être respectée ou proposerons l'option disponible la plus proche.",
        },
        {
          q: "Quels formats d'expédition en vrac proposez-vous ?",
          a: "Flexitank, conteneurs IBC et fûts, ainsi que caisses-outres en carton, camion-citerne (28 t) et expédition maritime en vrac (500 t), selon le volume et la destination.",
        },
        {
          q: "Comment recevoir un échantillon et un devis ?",
          a: "Envoyez le formulaire de demande vrac ci-dessous avec vos besoins. Notre équipe export reviendra vers vous avec la procédure d'échantillonnage et un devis sur mesure.",
        },
      ],
    },
    cta: {
      title: "Demandez votre offre en vrac",
      text: "Indiquez les informations essentielles et notre équipe export préparera une réponse sur mesure.",
    },
  },

  packaged: {
    hero: {
      kicker: "La gamme ORZETA",
      titleSoft: "Une origine.",
      titleStrong: "Trois expressions.",
      meta: [
        { label: "Signatures", value: "Sun · Grove · Organic" },
        { label: "Formats", value: "De 250 ml à 5 L" },
        { label: "Offre", value: "Marque ORZETA ou marque de distributeur" },
      ],
    },
    collection: {
      eyebrow: "Nos produits",
      title: "Trois signatures, un seul système d'étiquettes",
      lead: "Trois produits, chacun avec sa place en rayon, reconnaissables à la couleur de l'étiquette.",
      sun: {
        imageAlt: "Huile d'olive vierge extra ORZETA Sun Signature, bouteille de 750 ml à étiquette orange",
        kicker: "L'essentiel du quotidien",
        title: "ORZETA Sun Signature",
        text: "L'huile de cuisson quotidienne de la gamme, pour les rayons des supermarchés et épiceries et les cuisines professionnelles.",
        chips: ["Solaire", "Généreuse", "Quotidienne", "Méditerranéenne"],
        note: "Cuisinez avec le soleil",
      },
      grove: {
        imageAlt: "Huile d'olive vierge extra ORZETA Grove Signature, bouteille de 1 L à étiquette vert profond",
        kicker: "L'essentiel à table",
        title: "ORZETA Grove Signature",
        text: "L'huile de finition de la gamme, pour les épiceries fines, les traiteurs et les tables de restaurant.",
        chips: ["Élégante", "Fraîche", "Aromatique", "Finition"],
        note: "La touche finale de l'oliveraie",
      },
      organic: {
        imageAlt: "Huile d'olive vierge extra ORZETA Organic Signature, bouteille de 1 L à étiquette crème",
        kicker: "L'essentiel bio",
        title: "ORZETA Organic Signature",
        text: "L'huile certifiée biologique de la gamme (UE et USDA), pour les magasins bio et diététiques.",
        chips: ["Bio", "Authentique", "Attentive", "Quotidienne"],
        note: "Certifiée biologique",
      },
    },
    editorial: {
      eyebrow: "La signature ORZETA",
      title: "Une marque facile à reconnaître en rayon",
      text: "Le nom Orzeta réunit l'or et l'olivier. Un même système d'étiquettes couvre toutes les bouteilles et tous les bidons : la gamme est simple à référencer, à présenter et à réapprovisionner.",
      notes: [
        {
          title: "Une origine",
          text: "Huile d'olive vierge extra 100 % tunisienne, d'une terre où l'on produit de l'huile depuis l'époque phénicienne.",
        },
        { title: "Extraction à froid", text: "Triturée à froid, à 27 °C au plus, dans les heures qui suivent la récolte pour préserver les arômes." },
        {
          title: "Traçable par lot",
          text: "Chaque lot est suivi de la récolte à la bouteille, avec son analyse et ses documents d'export.",
        },
        { title: "Un seul système d'étiquettes", text: "Du plus petit flacon au plus grand bidon, la gamme reste reconnaissable." },
      ],
    },
    formats: {
      eyebrow: "Formats disponibles",
      title: "Des solutions d'emballage adaptées à chaque marché",
      lead: "Du flacon de table au bidon de cuisine, chaque format porte les trois mêmes étiquettes : Sun, Grove et Organic.",
      cards: [
        {
          kicker: "Verre",
          title: "Marasca et Dorica",
          text: "Notre format premium, pour les rayons, l'épicerie fine et les cadeaux.",
          items: [
            "Marasca : 250 ml, 500 ml, 750 ml et 1 L",
            "Dorica : 250 ml, 500 ml et 750 ml",
            "Cartons de 6, 12 ou 24 bouteilles",
          ],
        },
        {
          kicker: "Plastique PET",
          title: "PET du quotidien",
          text: "Léger et incassable, pour l'usage quotidien et la grande distribution.",
          items: ["1 L, 3 L et 5 L", "Cartons de 6 (1 L) ou de 2 (3 L et 5 L)", "Étiquettes Sun, Grove et Organic"],
        },
        {
          kicker: "Bidon métallique",
          title: "Bidon métallique",
          text: "Protège l'huile de la lumière, pour les cuisines, la restauration et l'export longue distance.",
          items: ["1 L, 3 L et 5 L", "Cartons de 6 (1 L) ou de 2 (3 L et 5 L)", "Étiquettes Sun, Grove et Organic"],
        },
      ],
    },
    viewer3d: {
      eyebrow: "En 3D",
      title: "Tournez la bouteille entre vos mains",
      lead: "Chaque Signature ORZETA, telle qu'elle se présente en rayon. Faites-la tourner, approchez-vous de l'étiquette et du bouchon, et passez d'une huile à l'autre.",
      labels: {
        canvas: "{name}, modèle 3D à faire tourner avec la souris, le doigt ou les flèches du clavier",
        hint: "Faites glisser pour tourner",
        loading: "Chargement de la bouteille en 3D…",
        error: "La vue 3D n'est pas disponible sur cet appareil. Voici la bouteille.",
        left: "Tourner à gauche",
        right: "Tourner à droite",
        zoomIn: "Zoomer",
        zoomOut: "Dézoomer",
        reset: "Revenir à la vue de départ",
        pause: "Arrêter la rotation",
        play: "Rotation automatique",
        shape: "Bouteille",
        shapes: { marasca: "Marasca · 1 L", dorica: "Dorica · 750 ml" },
      },
    },
    website: {
      eyebrow: "Le site ORZETA",
      title: "Le site de la marque, orzeta.com",
      text: "orzeta.com présente les trois Signatures aux consommateurs et propose une page pour les partenaires professionnels : la marque est déjà expliquée quand le produit arrive sur votre marché. En français, anglais et arabe.",
      points: [
        "Sun, Grove et Organic, en bouteilles Marasca et Dorica de 250 ml à 1 L",
        "Des recettes qui indiquent aux consommateurs quelle huile choisir",
        "L'histoire d'ORZETA : née en Tunisie, faite pour le monde",
        "Un espace partenaires pour les distributeurs, restaurants, épiceries fines et cadeaux d'entreprise",
      ],
      button: "Visiter orzeta.com",
      newTab: "s'ouvre dans un nouvel onglet",
      alts: { sun: "Bouteille ORZETA Sun Signature", grove: "Bouteille ORZETA Grove Signature", organic: "Bouteille ORZETA Organic Signature" },
    },
    cta: {
      title: "Composez votre commande, prête à expédier",
      text: "Formats et signatures peuvent être combinés sur une même commande, conditionnée en cartons export sur palettes standard. Demandez-nous la liste de prix ou un devis au volume.",
      primary: "Demander un devis de gros",
      secondary: "Découvrir les possibilités de distribution",
      catalogue: "Télécharger le catalogue commercial",
      samples: "Demander des échantillons",
    },
    data: {
      title: "Informations commerciales",
      sizes: "Matériaux et contenances",
      cartons: "Unités par carton",
      codes: "Codes SKU et EAN",
      dimensions: "Dimensions et poids des bouteilles et cartons",
      pallets: "Plan de palettisation",
      shelfLife: "Durée de conservation et conditions de stockage",
      markets: "Marchés disponibles",
    },
  },

  privateLabel: {
    hero: {
      eyebrow: "Fabrication sous marque privée",
      title: "Votre marque.",
      titleStrong: "Notre huile d'olive tunisienne.",
      lead: "Nous embouteillons notre huile d'olive extra vierge sous votre marque, en verre, PET ou bidon métallique. Demandez d'abord un devis, envoyez votre création existante ou dessinez une étiquette dans OLIVED Studio. Notre équipe vérifie les exigences techniques avant la production.",
      studio: "Créer votre étiquette dans OLIVED Studio",
      quote: "Demander un devis",
      imageAlt: "Bouteilles d'huile d'olive aux étiquettes vierges, prêtes pour votre marque",
    },
    why: {
      eyebrow: "Pourquoi la marque privée avec OLIVED",
      title: "Une seule source derrière votre marque",
      items: [
        { title: "Une huile traçable", text: "Une huile de toute la Tunisie, stockée et conditionnée par nos soins dans la région de Sfax. Chaque lot est suivi de l'oliveraie à votre bouteille." },
        { title: "Contrôlée avant l'expédition", text: "Chaque lot est analysé avant l'export, avec les documents que demandent votre importateur et votre marché." },
        { title: "Des étiquettes conçues pour votre marché", text: "Des modèles pour 25 pays et des contrôles automatiques vous aident à préparer l'étiquette. Ce n'est pas une validation juridique : votre importateur confirme le texte final." },
        { title: "Un seul partenaire pour toute la série", text: "Bouteille, étiquette, carton et expédition chez un seul fournisseur, combinés sur la même commande et sur palettes standard." },
      ],
    },
    formats: {
      eyebrow: "Bouteilles et formats",
      title: "Choisissez la bouteille de votre rayon",
      cards: [
        { kicker: "Verre", title: "Marasca & Dorica", text: "Pour les rayons, l'épicerie fine et les cadeaux.", items: ["Marasca : 250 ml, 500 ml, 750 ml et 1 L", "Dorica : 250 ml, 500 ml et 750 ml", "Cartons de 6, 12 ou 24 bouteilles"] },
        { kicker: "PET", title: "PET du quotidien", text: "Léger et incassable, pour l'usage quotidien et la grande distribution.", items: ["1 L, 3 L et 5 L", "Cartons de 6 (1 L) ou 2 (3 L et 5 L)"] },
        { kicker: "Métal", title: "Bidon métal", text: "Protège l'huile de la lumière, pour la cuisine, la restauration et l'export lointain.", items: ["1 L, 3 L et 5 L", "Cartons de 6 (1 L) ou 2 (3 L et 5 L)"] },
      ],
    },
    steps: {
      title: "De votre idée à votre rayon, en cinq étapes",
      items: [
        { title: "Choisissez l'huile et l'emballage", text: "Extra vierge conventionnelle ou biologique, en verre, PET ou bidon, avec la quantité et le marché. Cela suffit pour un devis." },
        { title: "Préparez l'étiquette", text: "Envoyez votre création existante ou créez un nouveau design dans OLIVED Studio. Le Studio est facultatif." },
        { title: "Vérification technique", text: "Notre équipe vérifie que l'étiquette convient à la bouteille et peut être imprimée, et vous signale ce qui manque." },
        { title: "Votre accord", text: "Rien n'est imprimé avant votre accord sur l'étiquette finale." },
        { title: "Production et expédition", text: "Nous conditionnons, emballons et expédions avec les documents d'export de votre destination." },
      ],
    },
    studio: {
      eyebrow: "OLIVED Studio",
      title: "Créez votre étiquette en ligne, voyez-la sur la bouteille",
      text: "OLIVED Studio est notre outil de création en ligne, facultatif, pour importateurs et distributeurs. Partez du modèle de votre marché, personnalisez-le et envoyez-le-nous pour vérification technique.",
      points: [
        "Les mentions obligatoires de votre marché, prêtes à remplir",
        "Déplacez, redimensionnez et stylisez chaque bloc ; ajoutez vos logos",
        "Des contrôles automatiques de chaque mention, taille de texte et code-barres",
        "Un aperçu 3D de la bouteille sous tous les angles",
        "Des échanges avec l'équipe OLIVED sur chaque création",
      ],
      button: "Ouvrir OLIVED Studio",
      account: "Le Studio demande un compte d'entreprise. Vous pouvez demander un devis sans compte.",
      shots: [
        { alt: "OLIVED Studio : choix de la marque, du produit et de la bouteille, avec l'aperçu 3D", caption: "1 · Choisissez la marque, le produit et la bouteille" },
        { alt: "OLIVED Studio : création de la face avant de l'étiquette à côté de sa bouteille 3D", caption: "2 · Créez la face avant et voyez-la sur la bouteille" },
        { alt: "OLIVED Studio : les côtés de l'étiquette avec la liste de contrôle du marché", caption: "3 · Complétez les côtés avec les contrôles du marché" },
        { alt: "OLIVED Studio : la page des projets avec les aperçus d'étiquettes et leur statut de validation", caption: "4 · Suivez chaque projet et sa validation" },
      ],
    },
    cta: {
      title: "Prêt à mettre votre nom sur une huile d'olive tunisienne ?",
      text: "Demandez un devis avant de préparer votre étiquette, envoyez votre création existante ou dessinez-la dans OLIVED Studio.",
      studio: "Commencer dans OLIVED Studio",
      quote: "Demander un devis",
    },
  },
  contact: {
    hero: {
      title: "Contacter OLIVED",
    },
    info: {
      email: "E-mail",
      phone: "Téléphone",
      location: "Adresse",
      responseTime: "Réponse",
    },
    distributor: {
      eyebrow: "Réseau de distribution",
      title: "Représentez ORZETA sur votre territoire",
      text: "Pour les entreprises qui souhaitent représenter et distribuer ORZETA sur un territoire. Indiquez-nous le territoire, vos canaux de vente et vos activités actuelles. Pour acheter des produits ORZETA à revendre, choisissez ORZETA en gros.",
      benefits: [
        { title: "Options d'exclusivité territoriale", text: "Accords d'exclusivité de marché possibles pour les partenaires qualifiés" },
        { title: "Soutien marketing", text: "Supports de vente, échantillons et gestion de compte dédiée" },
        { title: "Chaîne d'approvisionnement fiable", text: "Volumes, documentation et livraisons constants d'une saison à l'autre" },
      ],
      imageAlt: "Une main trie des olives fraîchement cueillies à la récolte",
    },
  },

  carousel: {
    label: "Moulins partenaires",
    previous: "Image précédente",
    next: "Image suivante",
    slideOf: "{n} sur {total}",
  },

  form: {
    variants: {
      contact: {
        submit: "Envoyer la demande",
        note: "Toutes les demandes sont traitées en toute confidentialité.",
      },
    },
    fullName: "Nom complet",
    fullNamePlaceholder: "Jean Dupont",
    company: "Entreprise",
    companyPlaceholder: "Votre entreprise",
    email: "E-mail professionnel",
    emailPlaceholder: "vous@entreprise.com",
    phone: "Téléphone",
    phonePlaceholder: "+33 6 00 00 00 00",
    country: "Votre pays",
    destinationCountry: "Pays de destination",
    countryPlaceholder: "ex. Allemagne, Émirats, États-Unis…",
    organicPreference: "Catégorie d'huile d'olive",
    selectOption: "Choisissez une option",
    preferredFormat: "Format souhaité",
    selectFormat: "Choisissez un format",
    targetSpec: "Spécification cible ou application",
    targetSpecPlaceholder: "ex. usage prévu ou spécification visée",
    message: "Message",
    messagePlaceholder: "Parlez-nous de votre projet, de vos qualités préférées ou de vos besoins d'emballage…",
    options: {
      "Extra Virgin Olive Oil": "Huile d'olive extra vierge",
      "Not sure yet": "Je ne sais pas encore",
      Conventional: "Conventionnelle",
      Organic: "Biologique",
      "No preference": "Pas de préférence",
      Flexitank: "Flexitank",
      "IBC 1000L": "IBC 1000 L",
      "Food-Grade Drums": "Fûts alimentaires",
      "Carton Totes": "Cubitainers carton",
      "Road Tanker": "Camion-citerne",
      "Bulk Shipment": "Vrac maritime",
    },
    sending: "Envoi…",
    thanks: "Merci — votre demande a bien été reçue.",
    thanksTextPending: "Votre demande est bien enregistrée. Si vous n'avez pas de nouvelles, écrivez-nous à Contact@olived.tn.",
    another: "Envoyer une autre demande",
    errors: {
      fullName: "Le nom complet est obligatoire",
      company: "L'entreprise est obligatoire",
      email: "Une adresse e-mail valide est obligatoire",
      country: "Le pays est obligatoire",
      interests: "Choisissez au moins un type de demande",
      oilCategory: "La catégorie d'huile est obligatoire",
      organicPreference: "Choisissez conventionnelle ou biologique",
      volume: "Le volume estimé est obligatoire",
      format: "Le format souhaité est obligatoire",
      targetSpec: "La spécification cible est obligatoire",
      message: "Le message est obligatoire",
      network: "Nous n'avons pas pu envoyer votre demande. Veuillez réessayer ou écrire à Contact@olived.tn.",
      server: "Veuillez vérifier les champs signalés.",
      rateLimit: "Trop de demandes depuis cette connexion. Veuillez réessayer plus tard ou écrire à Contact@olived.tn.",
      tooLong: "Ce texte est trop long. Veuillez le raccourcir.",
      artwork: "Joignez un fichier PDF, PNG ou JPEG de 10 Mo maximum.",
    },
    additional: "Exigences supplémentaires",
  },
};

export default fr;

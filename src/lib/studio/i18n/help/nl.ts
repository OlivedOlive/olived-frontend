import type { HelpMessages } from "./en";

const helpNl: HelpMessages = {
  meta: "Hulp",
  kicker: "OLIVED Studio · Hulp",
  title: "Zo ontwerpt u uw etiket",
  intro: "Van het eerste idee tot een etiket dat is goedgekeurd voor druk: alles in de Studio, stap voor stap. Vast? [Vraag het OLIVED-team](#contact).",
  tocLabel: "Op deze pagina",
  toc: {
    quickStart: "Snel aan de slag",
    products: "ORZETA, Oussoul of eigen merk",
    steps: "De vijf stappen",
    editor: "De etiketeditor gebruiken",
    logos: "Logo’s en afbeeldingen",
    barcode: "Barcodes",
    after: "Na het indienen",
    account: "Uw account",
    faq: "Vragen",
    contact: "Vraag het OLIVED-team",
  },
  quickTitle: "Snel aan de slag",
  quick: [
    { title: "Kies het product", text: "ORZETA, Oussoul of uw eigen merk, de fles en de markt." },
    { title: "Vul de gegevens in", text: "Merk, productbenaming, oorsprong, inhoud, importeur, data en barcode." },
    { title: "Ontwerp de voorkant", text: "Logo, merk en productbenaming: de kant die de koper ziet." },
    { title: "Ontwerp de zijkanten", text: "Ingrediënten, importeur en barcode links; voedingswaarden rechts." },
    { title: "Controleer in 3D en dien in", text: "Draai de fles, werk de checklist af en stuur hem naar OLIVED." },
    { title: "Beoordeling en goedkeuring", text: "OLIVED keurt hem goed voor druk of vraagt om wijzigingen, ook per e-mail." },
  ],
  startNew: "Nieuw ontwerp beginnen",
  products: {
    eyebrow: "Voordat u begint",
    title: "ORZETA, Oussoul of uw eigen merk",
    lead: "De eerste keuze in een nieuw ontwerp. Die bepaalt waarmee het etiket begint en wat u kunt wijzigen.",
    items: [
      {
        name: "Eigen merk",
        sub: "Uw merk, uw ontwerp",
        points: [
          "Olijfolie van OLIVED onder **uw eigen merk**: uw naam, uw logo, uw kleuren.",
          "Begin met het sjabloon van de markt en wijzig alles: tekst, lettertypen, kleuren, blokken, afbeeldingen.",
          "Upload uw logo in **Logo’s en afbeeldingen** en plaats het op de voorkant.",
          "De barcode is **van u**: die komt van het GS1-kantoor in uw land (zie [Barcodes](#barcode)).",
          "Vul uw bedrijf in als importeur, met het volledige adres, voor de markt.",
        ],
      },
      {
        name: "ORZETA",
        sub: "Sun, Grove en Organic",
        points: [
          "Het eigen merk van OLIVED. Kies de lijn: **Sun** (oranje), **Grove** (groen) of **Organic** (crème).",
          "Het etiket begint met het echte ORZETA-ontwerp en de kleuren, met het logo al op zijn plaats.",
          "U voegt toe wat uw markt vraagt: de teksten in de talen, de importeur, de data en de partij.",
          "De barcode komt van **OLIVED** (GS1 Tunesië, begint met 619): vraag het team om het nummer.",
        ],
      },
      {
        name: "Oussoul / أصول",
        sub: "De zwart-gouden collectie",
        points: [
          "Het erfgoedmerk van OLIVED, in zwart en goud, met het merkteken al op het etiket.",
          "Behoud de uitstraling van het merk; vul de marktteksten, importeur, data en partij aan.",
          "Ook deze barcode komt van **OLIVED** (GS1 Tunesië, 619).",
        ],
      },
    ],
  },
  steps: {
    eyebrow: "Stap voor stap",
    title: "De vijf stappen van een ontwerp",
    lead: "De stappenbalk bovenaan een ontwerp toont waar u bent. Uw werk wordt opgeslagen als u naar een andere stap gaat, en u kunt altijd teruggaan.",
    product: {
      title: "1 · Product: kies wat u ontwerpt",
      points: [
        "Klik op **Nieuw ontwerp** (bovenaan de pagina).",
        "Kies **ORZETA**, **Oussoul** of **Eigen merk**, dan het product en de fles (bijvoorbeeld Marasca-glas, 250 ml).",
        "Kies de **markt**: het land waar de fles wordt verkocht. De Studio kent dan de talen en etiketteringsregels.",
        "Geef het ontwerp een herkenbare naam en vermeld waar het wordt verkocht (stad of regio) en hoe (winkels, online…).",
      ],
    },
    details: {
      title: "2 · Gegevens: de tekst die de wet vraagt",
      points: [
        "Elk veld laat zien waarvoor het dient. Klik op de **?** naast een veld om te zien wat u invult; **Deze tekst gebruiken** zet de sjabloontekst van de markt erin.",
        "Tekst tussen vierkante haken, zoals `[XXXXX]` of `[DD/MM/JJJJ]`, is een plaatshouder. Typ de echte waarde in het gele vak **Invullen** onder het veld en klik op **Invoegen**.",
        "Een groen **✓ In orde voor** de markt betekent dat het veld goed is; rode tekst vertelt wat er ontbreekt.",
      ],
    },
    front: {
      title: "3 · Voorkant: de kant die de koper ziet",
      points: [
        "De voorkant bevat het merk of logo, de productbenaming in de talen van de markt, de oorsprong en de netto-inhoud.",
        "Klik op een blok op het etiket om het te verplaatsen, te schalen of de stijl te wijzigen. De instellingen openen in het tabblad **Blok** van het zijpaneel.",
        "Wijzig de achtergrondkleur in het tabblad **Kleuren en vormen**.",
      ],
    },
    sides: {
      title: "4 · Linker- en rechterzijde: informatie en voedingswaarden",
      points: [
        "**Linkerzijde:** ingrediënten, bewaaradvies, producent, importeur, houdbaarheidsdatum, partij en barcode.",
        "**Rechterzijde:** de categorievermelding en de voedingswaardetabel.",
        "Kies de zijde bij **Toevoegen aan** in de werkbalk voordat u tekst, een logo of een vorm toevoegt.",
        "Om een blok naar de andere zijde te verplaatsen, gebruikt u **Verplaatsen naar de linker-/rechterzijde** in het tabblad Blok.",
      ],
    },
    review: {
      title: "5 · 3D-controle en indienen",
      points: [
        "Draai de fles om elke kant te zien, zoals hij in het schap staat.",
        "De **checklist** toont wat de markt nog nodig heeft. Klik op een punt om naar het veld te gaan; **Aan etiket toevoegen** zet een verwijderd blok terug, en een maatcorrectie maakt kleine tekst groot genoeg.",
        "Optioneel: ontwerp de **verkoopdoos** en **verzenddoos**, en pas de hoogte van het etiket op de fles aan.",
        "Is de checklist compleet, klik dan op **Indienen ter beoordeling**. Het OLIVED-team krijgt direct een melding.",
      ],
    },
  },
  editor: {
    eyebrow: "Hulpmiddelen",
    title: "De etiketeditor gebruiken",
    topics: [
      {
        title: "De werkbalk boven het etiket",
        points: [
          "**Toevoegen aan:** de zijde waarop het volgende blok komt.",
          "**+ Tekst** voegt uw eigen tekst toe; **+ Veld** voegt een blok toe dat een van de formuliervelden drukt (het verandert mee met het veld).",
          "**+ Logo / afbeelding** opent uw bibliotheek met logo’s en afbeeldingen.",
          "**Rechthoek**, **Ellips** en **Lijn** voegen vormen toe: kaders, banden, scheidingslijnen.",
          "**Ongedaan maken / Opnieuw**, zoom **− / +**, en **Hulplijnen** om de vouwen en veiligheidsmarges te tonen.",
          "Klik met rechts op het etiket voor dezelfde acties op die plek.",
        ],
      },
      {
        title: "Het zijpaneel: Blok, Tekst, Kleuren en Lagen",
        points: [
          "**Tekst:** de formuliervelden van deze stap.",
          "**Kleuren en vormen:** de achtergrond van elke zijde, en ‘Kleur van de voorkant op alle zijden gebruiken’.",
          "**Lagen:** alle blokken op de zijde. Klik op een blok om het te bewerken; ● verbergt het, 🔓 vergrendelt het zodat het niet kan bewegen.",
          "**Blok:** opent als u op een blok klikt: tekst, lettertype, grootte, dikte, kleuren, positie, rotatie, uitlijning, volgorde, vergrendelen, dupliceren en verwijderen.",
        ],
      },
      {
        title: "Blokken nauwkeurig verplaatsen",
        points: [
          "Sleep om te verplaatsen; sleep de grepen om te schalen of te draaien. Blokken lijnen uit op de hulplijnen en op elkaar.",
          "Pijltoetsen verplaatsen het geselecteerde blok 0,5 mm, met [[Shift]] 5 mm. Houd [[Alt]] ingedrukt om uitlijnen uit te zetten.",
          "[[Ctrl]] + [[D]] dupliceert het geselecteerde blok.",
          "Houd verplichte tekst binnen de veiligheidsmarges en weg van de vouwen: de checklist waarschuwt u.",
        ],
      },
    ],
  },
  logos: {
    eyebrow: "Uw merk",
    title: "Logo’s en afbeeldingen",
    points: [
      "Klik op **+ Logo / afbeelding** en upload uw bestand. Het blijft in de bibliotheek van uw bedrijf, voor al uw ontwerpen.",
      "Gebruik **PNG, JPEG, WebP of SVG**, tot 5 MB. Voor druk werkt een grote PNG met transparante achtergrond of een eenvoudige SVG het best.",
      "Een SVG met scripts of links naar andere bestanden wordt geweigerd: exporteer hem opnieuw als eenvoudige SVG.",
      "Om het logo van een ontwerp te wijzigen, klikt u erop op het etiket en daarna op **Afbeelding vervangen…** in het tabblad Blok.",
      "Alleen uw bedrijf en het OLIVED-team kunnen uw bestanden zien.",
    ],
  },
  barcode: {
    eyebrow: "GTIN",
    title: "Barcodes",
    points: [
      "Typ het volledige nummer in het barcodeveld: de Studio tekent de barcode op het etiket.",
      "De meeste markten scannen **EAN-13** (13 cijfers); de VS en Canada gebruiken ook **UPC-A** (12 cijfers). Het veld vertelt welke uw markt verwacht.",
      "**Eigen merk:** het nummer is van de merkeigenaar. Word lid van het GS1-kantoor in uw land voor een bedrijfsprefix.",
      "**ORZETA en Oussoul:** het nummer komt van het GS1 Tunesië-lidmaatschap van OLIVED (begint met 619). Vraag het team.",
      "Eén nummer per product en flesmaat. Het laatste cijfer is een controlecijfer: de Studio controleert het en biedt aan het toe te voegen als het ontbreekt.",
      "Onder **Zo krijgt u de juiste barcode** in het barcodeveld staat een stappenplan voor uw markt.",
    ],
  },
  after: {
    eyebrow: "Beoordeling",
    title: "Nadat u het ontwerp hebt ingediend",
    points: [
      "Het OLIVED-team ontvangt uw ontwerp, met een afbeelding van het etiket, en controleert het.",
      "Het wordt **goedgekeurd voor druk**, of het team **vraagt om wijzigingen** met een opmerking.",
      "U krijgt een melding in de Studio (de bel bovenaan) en **per e-mail**.",
      "Wijzigingen gevraagd? Open het ontwerp, breng ze aan en dien het opnieuw in.",
      "Vragen over een ontwerp: schrijf in de **berichten** bij de laatste stap (3D-controle en indienen). Het team antwoordt daar en u krijgt een e-mail.",
    ],
    note: "De Studio controleert de etiketteringsregels die hij kent voor uw markt. Goedkeuring door de regelgever in het land van bestemming blijft nodig vóór het drukken.",
  },
  account: {
    eyebrow: "Instellingen",
    title: "Uw account",
    points: [
      "Open [Uw account](/studio/account) (uw naam, bovenaan de pagina).",
      "Voeg een **profielfoto** of uw logo toe: kies ‘Helemaal tonen’ voor een logo, ‘Kader vullen’ voor een foto.",
      "Kies een **gebruikersnaam** om in te loggen zonder uw e-mailadres te typen.",
      "De beheerder van uw bedrijf houdt de **bedrijfsgegevens** bij: statutaire naam, btw-nummer, adres, telefoon en website.",
      "Wijzig daar uw wachtwoord; vergeten? Gebruik ‘Wachtwoord vergeten?’ op de inlogpagina.",
      "Wijzig de taal van de Studio met de **taalknop** bovenaan elke pagina. Uw keuze wordt onthouden.",
    ],
  },
  faq: {
    eyebrow: "Veelgestelde vragen",
    title: "Vragen die mensen stellen",
    items: [
      { q: "Kan ik een ontwerp wijzigen nadat ik het heb ingediend?", a: "Tijdens de beoordeling is het vergrendeld. Als het team om wijzigingen vraagt, gaat het weer open; u kunt ook in de berichten erom vragen." },
      { q: "Wordt mijn werk opgeslagen?", a: "Ja: het wordt opgeslagen als u naar een andere stap gaat of op Opslaan klikt. Uw ontwerpen staan onder [Mijn ontwerpen](/studio/designs)." },
      { q: "De checklist zegt dat een tekst te klein is. Wat doe ik?", a: "Klik op het punt: de Studio biedt aan het groot genoeg te maken. Elke markt heeft een minimale letterhoogte." },
      { q: "Welke talen heb ik nodig op het etiket?", a: "De talen van de markt liggen vast in de regels; de stap Gegevens toont ze, en de sjabloontekst staat al in die talen. De taal van de Studio verandert het etiket niet." },
      { q: "Wie ziet mijn ontwerpen?", a: "De mensen van uw bedrijf en het OLIVED-team. Geen ander bedrijf kan ze zien." },
    ],
  },
  contact: {
    eyebrow: "Contact",
    title: "Vraag het OLIVED-team",
    lead: "Een vraag, een probleem, iets onduidelijk? Stuur het hier: het gaat naar **contact@olived.tn**, en het antwoord komt in uw e-mail.",
  },
};

export default helpNl;

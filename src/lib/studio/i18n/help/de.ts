import type { HelpMessages } from "./en";

const helpDe: HelpMessages = {
  meta: "Hilfe",
  kicker: "OLIVED Studio · Hilfe",
  title: "So gestalten Sie Ihr Etikett",
  intro: "Von der ersten Idee bis zum druckfreigegebenen Etikett: alles im Studio, Schritt für Schritt. Nicht weitergekommen? [Fragen Sie das OLIVED-Team](#contact).",
  tocLabel: "Auf dieser Seite",
  toc: {
    quickStart: "Schnellstart",
    products: "ORZETA, Oussoul oder Eigenmarke",
    steps: "Die fünf Schritte",
    editor: "Der Etiketteneditor",
    logos: "Logos und Bilder",
    barcode: "Strichcodes",
    after: "Nach dem Einreichen",
    account: "Ihr Konto",
    faq: "Fragen",
    contact: "Das OLIVED-Team fragen",
  },
  quickTitle: "Schnellstart",
  quick: [
    { title: "Produkt wählen", text: "ORZETA, Oussoul oder Ihre eigene Marke, die Flasche und der Markt." },
    { title: "Details ausfüllen", text: "Marke, Produktname, Herkunft, Füllmenge, Importeur, Daten und Strichcode." },
    { title: "Vorderseite gestalten", text: "Logo, Marke und Produktname: die Seite, die der Kunde sieht." },
    { title: "Seiten gestalten", text: "Zutaten, Importeur und Strichcode links; Nährwerte rechts." },
    { title: "In 3D prüfen und einreichen", text: "Flasche drehen, Checkliste abarbeiten und an OLIVED senden." },
    { title: "Prüfung und Freigabe", text: "OLIVED gibt den Druck frei oder bittet um Änderungen, auch per E-Mail." },
  ],
  startNew: "Neuen Entwurf beginnen",
  products: {
    eyebrow: "Bevor Sie beginnen",
    title: "ORZETA, Oussoul oder Ihre eigene Marke",
    lead: "Die erste Wahl bei einem neuen Entwurf. Sie bestimmt, womit das Etikett beginnt und was Sie ändern können.",
    items: [
      {
        name: "Eigenmarke",
        sub: "Ihre Marke, Ihr Design",
        points: [
          "Olivenöl von OLIVED unter **Ihrer eigenen Marke**: Ihr Name, Ihr Logo, Ihre Farben.",
          "Beginnen Sie mit der Vorlage des Marktes und ändern Sie alles: Texte, Schriften, Farben, Blöcke, Bilder.",
          "Laden Sie Ihr Logo unter **Logos und Bilder** hoch und platzieren Sie es auf der Vorderseite.",
          "Der Strichcode gehört **Ihnen**: Er kommt von der GS1-Organisation Ihres Landes (siehe [Strichcodes](#barcode)).",
          "Tragen Sie Ihr Unternehmen mit vollständiger Anschrift als Importeur für den Markt ein.",
        ],
      },
      {
        name: "ORZETA",
        sub: "Sun, Grove und Organic",
        points: [
          "Die Marke von OLIVED. Wählen Sie die Linie: **Sun** (orange), **Grove** (grün) oder **Organic** (creme).",
          "Das Etikett beginnt mit dem echten ORZETA-Design und seinen Farben, das Logo ist schon platziert.",
          "Sie ergänzen, was Ihr Markt verlangt: die Angaben in seinen Sprachen, den Importeur, die Daten und die Los-Nummer.",
          "Der Strichcode kommt von **OLIVED** (GS1 Tunesien, beginnt mit 619): Fragen Sie das Team nach der Nummer.",
        ],
      },
      {
        name: "Oussoul / أصول",
        sub: "Die Kollektion in Schwarz und Gold",
        points: [
          "Die Traditionsmarke von OLIVED in Schwarz und Gold, ihr Zeichen ist schon auf dem Etikett.",
          "Behalten Sie den Markenauftritt; ergänzen Sie die Marktangaben, den Importeur, die Daten und die Los-Nummer.",
          "Auch hier kommt der Strichcode von **OLIVED** (GS1 Tunesien, 619).",
        ],
      },
    ],
  },
  steps: {
    eyebrow: "Schritt für Schritt",
    title: "Die fünf Schritte eines Entwurfs",
    lead: "Die Schrittleiste oben im Entwurf zeigt, wo Sie sind. Ihre Arbeit wird beim Wechsel zu einem anderen Schritt gespeichert, und Sie können jederzeit zurückgehen.",
    product: {
      title: "1 · Produkt: wählen, was Sie gestalten",
      points: [
        "Klicken Sie auf **Neuer Entwurf** (oben auf der Seite).",
        "Wählen Sie **ORZETA**, **Oussoul** oder **Eigenmarke**, dann das Produkt und die Flasche (zum Beispiel Marasca aus Glas, 250 ml).",
        "Wählen Sie den **Markt**: das Land, in dem die Flasche verkauft wird. Das Studio kennt dann seine Sprachen und Kennzeichnungsregeln.",
        "Geben Sie dem Entwurf einen gut erkennbaren Namen und sagen Sie, wo (Stadt oder Region) und wie (Geschäfte, online…) er verkauft wird.",
      ],
    },
    details: {
      title: "2 · Details: die gesetzlich verlangten Angaben",
      points: [
        "Jedes Feld zeigt, wofür es da ist. Klicken Sie auf das **?** neben einem Feld, um zu sehen, was hineingehört; **Diesen Text verwenden** fügt den Vorlagentext des Marktes für Sie ein.",
        "Text in eckigen Klammern wie `[XXXXX]` oder `[TT/MM/JJJJ]` ist ein Platzhalter. Tippen Sie den echten Wert in das gelbe Feld **Ausfüllen** unter dem Feld und klicken Sie auf **Einsetzen**.",
        "Ein grünes **✓ In Ordnung für** den Markt heißt, das Feld passt; roter Text sagt, was fehlt.",
      ],
    },
    front: {
      title: "3 · Vorderseite: die Seite, die der Kunde sieht",
      points: [
        "Die Vorderseite trägt Marke oder Logo, den Produktnamen in den Sprachen des Marktes, die Herkunft und die Füllmenge.",
        "Klicken Sie auf einen Block des Etiketts, um ihn zu verschieben, zu skalieren oder zu gestalten. Seine Einstellungen öffnen sich im Tab **Block** der Seitenleiste.",
        "Die Hintergrundfarbe ändern Sie im Tab **Farben**.",
      ],
    },
    sides: {
      title: "4 · Linke und rechte Seite: Informationen und Nährwerte",
      points: [
        "**Linke Seite:** Zutaten, Lagerung, Hersteller, Importeur, Mindesthaltbarkeitsdatum, Los-Nummer und Strichcode.",
        "**Rechte Seite:** die Kategorieangabe und die Nährwerttabelle.",
        "Wählen Sie die Seite unter **Hinzufügen zu** in der Werkzeugleiste, bevor Sie Text, ein Logo oder eine Form hinzufügen.",
        "Um einen Block auf die andere Seite zu bringen, nutzen Sie **Auf linke / rechte Seite verschieben** im Tab Block.",
      ],
    },
    review: {
      title: "5 · 3D-Prüfung und Einreichen",
      points: [
        "Drehen Sie die Flasche, um jede Seite so zu sehen, wie sie im Regal steht.",
        "Die **Checkliste** zeigt, was der Markt noch verlangt. Klicken Sie auf einen Punkt, um zum Feld zu springen; **Zum Etikett hinzufügen** stellt einen gelöschten Block wieder her, und eine Größenkorrektur macht zu kleinen Text groß genug.",
        "Optional: Gestalten Sie die **Faltschachtel** und den **Versandkarton** und passen Sie die Etikettenhöhe auf der Flasche an.",
        "Wenn die Checkliste vollständig ist, klicken Sie auf **Zur Prüfung einreichen**. Das OLIVED-Team wird sofort benachrichtigt.",
      ],
    },
  },
  editor: {
    eyebrow: "Werkzeuge",
    title: "Den Etiketteneditor nutzen",
    topics: [
      {
        title: "Die Werkzeugleiste über dem Etikett",
        points: [
          "**Hinzufügen zu:** die Seite, auf die der nächste Block kommt.",
          "**+ Text** fügt eigenen Text hinzu; **+ Feld** fügt einen Block hinzu, der ein Formularfeld anzeigt (er ändert sich, wenn sich das Feld ändert).",
          "**+ Logo / Bild** öffnet Ihre Bibliothek mit Logos und Bildern.",
          "**Rechteck**, **Ellipse** und **Linie** fügen Formen hinzu: Rahmen, Bänder, Trennlinien.",
          "**Rückgängig / Wiederholen**, Zoom **− / +** und **Hilfslinien** für Falzlinien und Sicherheitsränder.",
          "Ein Rechtsklick auf das Etikett bietet dieselben Aktionen an der angeklickten Stelle.",
        ],
      },
      {
        title: "Die Seitenleiste: Block, Text, Farben und Ebenen",
        points: [
          "**Text:** die Formularfelder dieses Schritts.",
          "**Farben:** der Hintergrund jeder Fläche und „Farbe der Vorderseite überall verwenden“.",
          "**Ebenen:** alle Blöcke dieser Seite. Klicken Sie auf einen, um ihn zu bearbeiten; ● blendet ihn aus, 🔓 sperrt ihn, damit er sich nicht bewegt.",
          "**Block:** öffnet sich, wenn Sie einen Block anklicken: Text, Schrift, Größe, Stärke, Farben, Position, Drehung, Ausrichtung, Reihenfolge, Sperre, Duplizieren und Löschen.",
        ],
      },
      {
        title: "Blöcke genau platzieren",
        points: [
          "Ziehen zum Verschieben; an den Griffen ziehen zum Skalieren oder Drehen. Blöcke rasten an Hilfslinien und aneinander ein.",
          "Pfeiltasten verschieben den gewählten Block um 0,5 mm, mit [[Umschalt]] um 5 mm. Halten Sie [[Alt]], um das Einrasten auszuschalten.",
          "[[Strg]] + [[D]] dupliziert den gewählten Block.",
          "Halten Sie Pflichtangaben innerhalb der Sicherheitsränder und fern von den Falzen: Die Checkliste warnt Sie.",
        ],
      },
    ],
  },
  logos: {
    eyebrow: "Ihre Marke",
    title: "Logos und Bilder",
    points: [
      "Klicken Sie auf **+ Logo / Bild** und laden Sie Ihre Datei hoch. Sie bleibt in der Bibliothek Ihres Unternehmens, für alle Ihre Entwürfe.",
      "Verwenden Sie **PNG, JPEG, WebP oder SVG**, bis 5 MB. Für den Druck eignet sich ein großes PNG mit transparentem Hintergrund oder ein einfaches SVG am besten.",
      "Ein SVG mit Skripten oder Verweisen auf andere Dateien wird abgelehnt: Exportieren Sie es erneut als einfaches SVG.",
      "Um das Logo eines Entwurfs zu ändern, klicken Sie es auf dem Etikett an und dann auf **Bild ersetzen…** im Tab Block.",
      "Nur Ihr Unternehmen und das OLIVED-Team sehen Ihre Dateien.",
    ],
  },
  barcode: {
    eyebrow: "GTIN",
    title: "Strichcodes",
    points: [
      "Tippen Sie die vollständige Nummer in das Strichcode-Feld: Das Studio zeichnet den Strichcode auf das Etikett.",
      "Die meisten Märkte scannen **EAN-13** (13 Ziffern); die USA und Kanada nutzen auch **UPC-A** (12 Ziffern). Das Feld zeigt, welchen Ihr Markt erwartet.",
      "**Eigenmarke:** Die Nummer gehört dem Markeninhaber. Werden Sie Mitglied bei GS1 in Ihrem Land, um ein Firmenpräfix zu erhalten.",
      "**ORZETA und Oussoul:** Die Nummer stammt aus der GS1-Tunesien-Mitgliedschaft von OLIVED (sie beginnt mit 619). Fragen Sie das Team.",
      "Eine Nummer pro Produkt und Flaschengröße. Die letzte Ziffer ist eine Prüfziffer: Das Studio prüft sie und bietet an, sie zu ergänzen, wenn sie fehlt.",
      "Unter **So erhalten Sie den richtigen Strichcode** im Strichcode-Feld finden Sie eine Schritt-für-Schritt-Anleitung für Ihren Markt.",
    ],
  },
  after: {
    eyebrow: "Prüfung",
    title: "Nachdem Sie den Entwurf eingereicht haben",
    points: [
      "Das OLIVED-Team erhält Ihren Entwurf mit einem Bild des Etiketts und prüft ihn.",
      "Er wird **für den Druck freigegeben**, oder das Team **bittet um Änderungen** mit einem Kommentar.",
      "Sie werden im Studio (die Glocke oben) und **per E-Mail** benachrichtigt.",
      "Änderungen erbeten? Öffnen Sie den Entwurf, nehmen Sie sie vor und reichen Sie ihn erneut ein.",
      "Fragen zu einem Entwurf: Schreiben Sie in seine **Nachrichten** im letzten Schritt (3D-Prüfung und Einreichen). Das Team antwortet dort, und Sie erhalten eine E-Mail.",
    ],
    note: "Das Studio prüft die Kennzeichnungsregeln, die es für Ihren Markt kennt. Die behördliche Freigabe im Zielland ist vor dem Druck trotzdem nötig.",
  },
  account: {
    eyebrow: "Einstellungen",
    title: "Ihr Konto",
    points: [
      "Öffnen Sie [Ihr Konto](/studio/account) (Ihr Name, oben auf der Seite).",
      "Fügen Sie ein **Profilbild** oder Ihr Logo hinzu: „Ganz zeigen“ für ein Logo, „Rahmen füllen“ für ein Foto.",
      "Wählen Sie einen **Benutzernamen**, um sich ohne E-Mail anzumelden.",
      "Der Admin Ihres Unternehmens hält die **Unternehmensdaten** aktuell: Firmenname, USt-IdNr., Anschrift, Telefon und Website.",
      "Dort ändern Sie auch Ihr Passwort; vergessen? Nutzen Sie „Passwort vergessen?“ auf der Anmeldeseite.",
      "Ändern Sie die Sprache des Studios mit der **Sprachschaltfläche** oben auf jeder Seite. Ihre Wahl wird gespeichert.",
    ],
  },
  faq: {
    eyebrow: "FAQ",
    title: "Häufige Fragen",
    items: [
      { q: "Kann ich einen Entwurf nach dem Einreichen ändern?", a: "Während der Prüfung ist er gesperrt. Bittet das Team um Änderungen, wird er wieder geöffnet; Sie können auch in seinen Nachrichten danach fragen." },
      { q: "Wird meine Arbeit gespeichert?", a: "Ja: beim Wechsel zu einem anderen Schritt oder beim Klick auf Speichern. Ihre Entwürfe finden Sie unter [Meine Entwürfe](/studio/designs)." },
      { q: "Die Checkliste sagt, ein Text sei zu klein. Was tun?", a: "Klicken Sie auf den Punkt: Das Studio bietet an, ihn groß genug zu machen. Jeder Markt hat eine Mindestschrifthöhe." },
      { q: "Welche Sprachen brauche ich auf dem Etikett?", a: "Die Sprachen legt der Markt mit seinen Regeln fest; der Schritt Details zeigt sie, und der Vorlagentext ist schon in diesen Sprachen. Die Sprache des Studios ändert das Etikett nicht." },
      { q: "Wer sieht meine Entwürfe?", a: "Die Personen Ihres Unternehmens und das OLIVED-Team. Kein anderes Unternehmen kann sie sehen." },
    ],
  },
  contact: {
    eyebrow: "Kontakt",
    title: "Das OLIVED-Team fragen",
    lead: "Eine Frage, ein Problem, etwas unklar? Senden Sie es hier: Es geht an **contact@olived.tn**, und die Antwort kommt per E-Mail.",
  },
};

export default helpDe;

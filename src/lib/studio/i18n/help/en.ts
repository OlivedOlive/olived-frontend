/**
 * The Help page in English: the reference for the other languages (same keys, checked by TypeScript).
 * Light markup, drawn by <Rich>: **bold**, `code`, [[key]] for a keyboard key, [text](#section or /path) for a link.
 * Names of Studio buttons in bold are written exactly as the Studio shows them in that language.
 */
const helpEn = {
  meta: "Help",
  kicker: "OLIVED Studio · Help",
  title: "How to design your label",
  intro: "From the first idea to a label approved for printing: everything in the Studio, step by step. Stuck? [Ask the OLIVED team](#contact).",
  tocLabel: "On this page",
  toc: {
    quickStart: "Quick start",
    products: "ORZETA, Oussoul or private label",
    steps: "The five steps",
    editor: "Using the label editor",
    logos: "Logos and images",
    barcode: "Barcodes",
    after: "After you send",
    account: "Your account",
    faq: "Questions",
    contact: "Ask the OLIVED team",
  },
  quickTitle: "Quick start",
  quick: [
    { title: "Choose the product", text: "ORZETA, Oussoul or your own private label, the bottle and the market." },
    { title: "Fill in the details", text: "Brand, product name, origin, quantity, importer, dates and barcode." },
    { title: "Design the front", text: "Logo, brand and product name: the side that faces the shopper." },
    { title: "Design the sides", text: "Ingredients, importer and barcode on the left; nutrition on the right." },
    { title: "Check in 3D and send", text: "Turn the bottle, clear the checklist, then send it to OLIVED." },
    { title: "Review and approval", text: "OLIVED approves it for printing or asks for changes, by email too." },
  ],
  startNew: "Start a new design",
  products: {
    eyebrow: "Before you start",
    title: "ORZETA, Oussoul or your own private label",
    lead: "The first choice in a new design. It decides what the label starts from and what you can change.",
    items: [
      {
        name: "Private label",
        sub: "Your brand, your design",
        points: [
          "Olive oil from OLIVED under **your own brand**: your name, your logo, your colours.",
          "Start from the market’s template and change anything: text, typefaces, colours, blocks, images.",
          "Upload your logo in **Logos and images** and place it on the front.",
          "The barcode is **yours**: it comes from the GS1 office of your country (see [Barcodes](#barcode)).",
          "Fill in your company as the importer, with its full address, for the market.",
        ],
      },
      {
        name: "ORZETA",
        sub: "Sun, Grove and Organic",
        points: [
          "OLIVED’s own brand. Pick the signature: **Sun** (orange), **Grove** (green) or **Organic** (cream).",
          "The label starts from the real ORZETA design and colours, with its logo already in place.",
          "You add what your market needs: the wording in its languages, the importer, the dates and the lot.",
          "The barcode comes from **OLIVED** (GS1 Tunisia, starting with 619): ask the team for the number.",
        ],
      },
      {
        name: "Oussoul / أصول",
        sub: "The black and gold collection",
        points: [
          "OLIVED’s heritage brand, in black and gold, with its mark already on the label.",
          "Keep the brand look; complete the market wording, importer, dates and lot.",
          "The barcode also comes from **OLIVED** (GS1 Tunisia, 619).",
        ],
      },
    ],
  },
  steps: {
    eyebrow: "Step by step",
    title: "The five steps of a design",
    lead: "The step bar at the top of a design shows where you are. Your work is saved when you move to another step, and you can go back at any time.",
    product: {
      title: "1 · Product: choose what you are designing",
      points: [
        "Click **New design** (at the top of the page).",
        "Choose **ORZETA**, **Oussoul** or **Private label**, then the product and the bottle (for example Marasca glass, 250 ml).",
        "Choose the **market**: the country where the bottle is sold. The Studio then knows its languages and its labelling rules.",
        "Give the design a name you will recognise, and say where it is sold (city or region) and how (shops, online…).",
      ],
    },
    details: {
      title: "2 · Details: the text the law asks for",
      points: [
        "Each field shows what it is for. Click the **?** next to a field to see what to write; **Use this wording** puts the market’s template text in for you.",
        "Text in square brackets, like `[XXXXX]` or `[DD/MM/YYYY]`, is a placeholder. Type the real value in the yellow **Fill in** box under the field and click **Put in**.",
        "A green **✓ OK for** the market means the field is fine; red text tells you what is missing.",
      ],
    },
    front: {
      title: "3 · Front: the side the shopper sees",
      points: [
        "The front holds the brand or logo, the product name in the market’s languages, the origin and the net quantity.",
        "Click a block on the label to move it, resize it or change its style. Its settings open in the **Block** tab of the side panel.",
        "Change the background colour in the **Colours** tab.",
      ],
    },
    sides: {
      title: "4 · Left and right sides: information and nutrition",
      points: [
        "**Left side:** ingredients, storage, producer, importer, best-before date, lot and barcode.",
        "**Right side:** the category statement and the nutrition table.",
        "Pick the side under **Add to** in the toolbar before adding text, a logo or a shape.",
        "To move a block to the other side, use **Move to left / right side** in its Block tab.",
      ],
    },
    review: {
      title: "5 · 3D check and send",
      points: [
        "Turn the bottle to see every side, as it will stand on the shelf.",
        "The **checklist** shows what the market still needs. Click an item to jump to the field; **Add to label** puts back a block you deleted, and a size fix makes small text big enough.",
        "Optional: design the **retail box** and **shipping case**, and adjust the label height on the bottle.",
        "When the checklist is complete, click **Submit for review**. The OLIVED team is told at once.",
      ],
    },
  },
  editor: {
    eyebrow: "Tools",
    title: "Using the label editor",
    topics: [
      {
        title: "The toolbar above the label",
        points: [
          "**Add to:** the side the next block goes on.",
          "**+ Text** adds your own text; **+ Field** adds a block that prints one of the form’s fields (it changes when the field changes).",
          "**+ Logo / image** opens your library of logos and images.",
          "**Box**, **Ellipse** and **Line** add shapes: frames, bands, separators.",
          "**Undo / Redo**, zoom **− / +**, and **Guides** to show the folds and safe margins.",
          "Right-click the label for the same actions where you clicked.",
        ],
      },
      {
        title: "The side panel: Block, Text, Colours and Layers",
        points: [
          "**Text:** the form fields of this step.",
          "**Colours:** the background of each panel, and “Use the front colour on all panels”.",
          "**Layers:** every block on the side. Click one to edit it; ● hides it, 🔓 locks it so it cannot move.",
          "**Block:** opens when you click a block: text, typeface, size, weight, colours, position, rotation, alignment, order, lock, duplicate and delete.",
        ],
      },
      {
        title: "Moving blocks precisely",
        points: [
          "Drag to move; drag the handles to resize or rotate. Blocks snap to the guides and to each other.",
          "Arrow keys move the selected block by 0.5 mm, with [[Shift]] by 5 mm. Hold [[Alt]] to stop snapping.",
          "[[Ctrl]] + [[D]] duplicates the selected block.",
          "Keep required text inside the safe margins and away from the folds: the checklist warns you.",
        ],
      },
    ],
  },
  logos: {
    eyebrow: "Your brand",
    title: "Logos and images",
    points: [
      "Click **+ Logo / image**, then upload your file. It is kept in your company’s library, for all your designs.",
      "Use **PNG, JPEG, WebP or SVG**, up to 5 MB. For print, a large PNG with a transparent background or a plain SVG works best.",
      "An SVG with scripts or links to other files is refused: export it again as a plain SVG.",
      "To change the logo of a design, click it on the label, then **Replace image…** in the Block tab.",
      "Only your company and the OLIVED team can see your files.",
    ],
  },
  barcode: {
    eyebrow: "GTIN",
    title: "Barcodes",
    points: [
      "Type the full barcode number in the barcode field: the Studio draws the barcode on the label.",
      "Most markets scan **EAN-13** (13 digits); the United States and Canada also use **UPC-A** (12 digits). The field tells you which one your market expects.",
      "**Private label:** the number belongs to the brand owner. Join the GS1 office of your own country to get a company prefix.",
      "**ORZETA and Oussoul:** the number comes from OLIVED’s GS1 Tunisia membership (it starts with 619). Ask the team.",
      "One number per product and bottle size. The last digit is a check digit: the Studio checks it, and offers to add it if it is missing.",
      "Under **How to get the right barcode** in the barcode field there is a step-by-step guide for your market.",
    ],
  },
  after: {
    eyebrow: "Review",
    title: "After you send the design",
    points: [
      "The OLIVED team gets your design, with a picture of the label, and checks it.",
      "It is **approved for printing**, or the team **asks for changes** with a comment.",
      "You are told in the Studio (the bell at the top) and **by email**.",
      "Changes asked? Open the design, make them, and send it again.",
      "Questions about a design: write in its **messages** on the last step (3D check and submit). The team answers there, and you get an email.",
    ],
    note: "The Studio checks the labelling rules it knows for your market. The destination’s regulatory sign-off is still needed before printing.",
  },
  account: {
    eyebrow: "Settings",
    title: "Your account",
    points: [
      "Open [Your account](/studio/account) (your name, at the top of the page).",
      "Add a **profile picture** or your logo: choose “Show it whole” for a logo, “Fill the frame” for a photo.",
      "Pick a **username** to log in without typing your email.",
      "Your company’s admin keeps the **company details** up to date: legal name, VAT number, address, phone and website.",
      "Change your password there; forgot it? Use “Forgot password?” on the login page.",
      "Change the Studio’s language with the **language button** at the top of every page. Your choice is remembered.",
    ],
  },
  faq: {
    eyebrow: "FAQ",
    title: "Questions people ask",
    items: [
      { q: "Can I change a design after sending it?", a: "While it is being reviewed it is locked. If the team asks for changes, it opens again; you can also write in its messages to ask." },
      { q: "Is my work saved?", a: "Yes: it is saved when you move to another step or click Save. Your designs are under [My designs](/studio/designs)." },
      { q: "The checklist says a text is too small. What do I do?", a: "Click the item: the Studio offers to make it big enough. Each market has a minimum letter height." },
      { q: "Which languages do I need on the label?", a: "The market’s languages are set by its rules; the Details step shows them, and the template wording is already in those languages. The Studio’s own language does not change the label." },
      { q: "Who sees my designs?", a: "The people of your company and the OLIVED team. No other company can see them." },
    ],
  },
  contact: {
    eyebrow: "Contact",
    title: "Ask the OLIVED team",
    lead: "A question, a problem, something unclear? Send it here: it goes to **contact@olived.tn**, and the answer comes to your email.",
  },
};

export default helpEn;
export type HelpMessages = typeof helpEn;

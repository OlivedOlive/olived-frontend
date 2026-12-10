import type { HelpMessages } from "./en";

const helpIt: HelpMessages = {
  meta: "Aiuto",
  kicker: "OLIVED Studio · Aiuto",
  title: "Come progettare la vostra etichetta",
  intro: "Dalla prima idea a un’etichetta approvata per la stampa: tutto lo Studio, passo dopo passo. Bloccati? [Chiedete al team OLIVED](#contact).",
  tocLabel: "In questa pagina",
  toc: {
    quickStart: "Avvio rapido",
    products: "ORZETA, Oussoul o marchio privato",
    steps: "I cinque passi",
    editor: "Usare l’editor di etichette",
    logos: "Loghi e immagini",
    barcode: "Codici a barre",
    after: "Dopo l’invio",
    account: "Il vostro account",
    faq: "Domande",
    contact: "Chiedete al team OLIVED",
  },
  quickTitle: "Avvio rapido",
  quick: [
    { title: "Scegliete il prodotto", text: "ORZETA, Oussoul o il vostro marchio privato, la bottiglia e il mercato." },
    { title: "Compilate i dati", text: "Marchio, denominazione, origine, quantità, importatore, date e codice a barre." },
    { title: "Progettate il fronte", text: "Logo, marchio e denominazione: il lato rivolto all’acquirente." },
    { title: "Progettate i lati", text: "Ingredienti, importatore e codice a barre a sinistra; valori nutrizionali a destra." },
    { title: "Controllate in 3D e inviate", text: "Girate la bottiglia, completate la lista, poi inviatela a OLIVED." },
    { title: "Revisione e approvazione", text: "OLIVED la approva per la stampa o chiede modifiche, anche per e-mail." },
  ],
  startNew: "Inizia un nuovo progetto",
  products: {
    eyebrow: "Prima di iniziare",
    title: "ORZETA, Oussoul o il vostro marchio privato",
    lead: "La prima scelta di un nuovo progetto. Decide da cosa parte l’etichetta e cosa potete cambiare.",
    items: [
      {
        name: "Marchio privato",
        sub: "Il vostro marchio, il vostro design",
        points: [
          "Olio d’oliva di OLIVED con **il vostro marchio**: il vostro nome, il vostro logo, i vostri colori.",
          "Partite dal modello del mercato e cambiate tutto: testo, caratteri, colori, blocchi, immagini.",
          "Caricate il vostro logo in **Loghi e immagini** e posizionatelo sul fronte.",
          "Il codice a barre è **vostro**: lo rilascia l’ufficio GS1 del vostro paese (vedete [Codici a barre](#barcode)).",
          "Indicate la vostra azienda come importatore, con l’indirizzo completo, per il mercato.",
        ],
      },
      {
        name: "ORZETA",
        sub: "Sun, Grove e Organic",
        points: [
          "Il marchio di OLIVED. Scegliete la linea: **Sun** (arancione), **Grove** (verde) o **Organic** (crema).",
          "L’etichetta parte dal vero design e dai colori di ORZETA, con il logo già al suo posto.",
          "Aggiungete ciò che serve al vostro mercato: le diciture nelle sue lingue, l’importatore, le date e il lotto.",
          "Il codice a barre lo fornisce **OLIVED** (GS1 Tunisia, inizia con 619): chiedete il numero al team.",
        ],
      },
      {
        name: "Oussoul / أصول",
        sub: "La collezione nero e oro",
        points: [
          "Il marchio storico di OLIVED, in nero e oro, con il suo segno già sull’etichetta.",
          "Mantenete lo stile del marchio; completate diciture del mercato, importatore, date e lotto.",
          "Anche il codice a barre lo fornisce **OLIVED** (GS1 Tunisia, 619).",
        ],
      },
    ],
  },
  steps: {
    eyebrow: "Passo dopo passo",
    title: "I cinque passi di un progetto",
    lead: "La barra dei passi in alto in un progetto mostra dove siete. Il lavoro viene salvato quando passate a un altro passo, e potete tornare indietro in qualsiasi momento.",
    product: {
      title: "1 · Prodotto: scegliete cosa progettare",
      points: [
        "Cliccate **Nuovo progetto** (in alto nella pagina).",
        "Scegliete **ORZETA**, **Oussoul** o **Marchio privato**, poi il prodotto e la bottiglia (ad esempio vetro Marasca, 250 ml).",
        "Scegliete il **mercato**: il paese in cui si vende la bottiglia. Lo Studio conosce così le sue lingue e le sue regole di etichettatura.",
        "Date al progetto un nome riconoscibile e indicate dove si vende (città o regione) e come (negozi, online…).",
      ],
    },
    details: {
      title: "2 · Dati: il testo richiesto dalla legge",
      points: [
        "Ogni campo indica a cosa serve. Cliccate il **?** accanto a un campo per sapere cosa scrivere; **Usa questo testo** inserisce il testo del modello del mercato.",
        "Il testo tra parentesi quadre, come `[XXXXX]` o `[GG/MM/AAAA]`, è un segnaposto. Scrivete il valore reale nel riquadro giallo **Compila** sotto il campo e cliccate **Inserisci**.",
        "Un **✓ Va bene per** il mercato in verde significa che il campo è a posto; il testo rosso indica cosa manca.",
      ],
    },
    front: {
      title: "3 · Fronte: il lato che vede l’acquirente",
      points: [
        "Il fronte contiene il marchio o il logo, la denominazione nelle lingue del mercato, l’origine e la quantità netta.",
        "Cliccate un blocco sull’etichetta per spostarlo, ridimensionarlo o cambiarne lo stile. Le sue impostazioni si aprono nella scheda **Blocco** del pannello laterale.",
        "Cambiate il colore di sfondo nella scheda **Colori e forme**.",
      ],
    },
    sides: {
      title: "4 · Lati sinistro e destro: informazioni e valori nutrizionali",
      points: [
        "**Lato sinistro:** ingredienti, conservazione, produttore, importatore, termine minimo di conservazione, lotto e codice a barre.",
        "**Lato destro:** la dicitura di categoria e la tabella nutrizionale.",
        "Scegliete il lato in **Aggiungi a** nella barra degli strumenti prima di aggiungere testo, un logo o una forma.",
        "Per spostare un blocco sull’altro lato, usate **Sposta su lato sinistro / destro** nella sua scheda Blocco.",
      ],
    },
    review: {
      title: "5 · Controllo 3D e invio",
      points: [
        "Girate la bottiglia per vedere ogni lato, come starà sullo scaffale.",
        "La **lista di controllo** mostra cosa serve ancora al mercato. Cliccate una voce per andare al campo; **Aggiungi all’etichetta** rimette un blocco eliminato, e la correzione della dimensione ingrandisce il testo piccolo quanto basta.",
        "Facoltativo: progettate la **scatola di vendita** e il **cartone di spedizione**, e regolate l’altezza dell’etichetta sulla bottiglia.",
        "Quando la lista è completa, cliccate **Invia in revisione**. Il team OLIVED viene avvisato subito.",
      ],
    },
  },
  editor: {
    eyebrow: "Strumenti",
    title: "Usare l’editor di etichette",
    topics: [
      {
        title: "La barra degli strumenti sopra l’etichetta",
        points: [
          "**Aggiungi a:** il lato su cui va il prossimo blocco.",
          "**+ Testo** aggiunge un vostro testo; **+ Campo** aggiunge un blocco che stampa uno dei campi del modulo (cambia quando cambia il campo).",
          "**+ Logo / immagine** apre la vostra libreria di loghi e immagini.",
          "**Rettangolo**, **Ellisse** e **Linea** aggiungono forme: cornici, fasce, separatori.",
          "**Annulla / Ripeti**, zoom **− / +**, e **Guide** per mostrare pieghe e margini di sicurezza.",
          "Clic destro sull’etichetta per le stesse azioni nel punto cliccato.",
        ],
      },
      {
        title: "Il pannello laterale: Blocco, Testo, Colori e Livelli",
        points: [
          "**Testo:** i campi del modulo di questo passo.",
          "**Colori e forme:** lo sfondo di ogni lato e «Usa il colore del fronte su tutti i lati».",
          "**Livelli:** tutti i blocchi del lato. Cliccatene uno per modificarlo; ● lo nasconde, 🔓 lo blocca così non si sposta.",
          "**Blocco:** si apre quando cliccate un blocco: testo, carattere, dimensione, peso, colori, posizione, rotazione, allineamento, ordine, blocco, duplica ed elimina.",
        ],
      },
      {
        title: "Spostare i blocchi con precisione",
        points: [
          "Trascinate per spostare; trascinate le maniglie per ridimensionare o ruotare. I blocchi si agganciano alle guide e tra loro.",
          "Le frecce spostano il blocco selezionato di 0,5 mm, con [[Maiusc]] di 5 mm. Tenete premuto [[Alt]] per disattivare l’aggancio.",
          "[[Ctrl]] + [[D]] duplica il blocco selezionato.",
          "Tenete il testo obbligatorio dentro i margini di sicurezza e lontano dalle pieghe: la lista vi avvisa.",
        ],
      },
    ],
  },
  logos: {
    eyebrow: "Il vostro marchio",
    title: "Loghi e immagini",
    points: [
      "Cliccate **+ Logo / immagine**, poi caricate il file. Resta nella libreria della vostra azienda, per tutti i vostri progetti.",
      "Usate **PNG, JPEG, WebP o SVG**, fino a 5 MB. Per la stampa, un PNG grande con sfondo trasparente o un SVG semplice è l’ideale.",
      "Un SVG con script o collegamenti ad altri file viene rifiutato: esportatelo di nuovo come SVG semplice.",
      "Per cambiare il logo di un progetto, cliccatelo sull’etichetta, poi **Sostituisci l’immagine…** nella scheda Blocco.",
      "Solo la vostra azienda e il team OLIVED possono vedere i vostri file.",
    ],
  },
  barcode: {
    eyebrow: "GTIN",
    title: "Codici a barre",
    points: [
      "Scrivete il numero completo nel campo del codice a barre: lo Studio disegna il codice sull’etichetta.",
      "La maggior parte dei mercati legge **EAN-13** (13 cifre); Stati Uniti e Canada usano anche **UPC-A** (12 cifre). Il campo vi dice quale si aspetta il vostro mercato.",
      "**Marchio privato:** il numero appartiene al titolare del marchio. Aderite all’ufficio GS1 del vostro paese per ottenere un prefisso aziendale.",
      "**ORZETA e Oussoul:** il numero proviene dall’adesione di OLIVED a GS1 Tunisia (inizia con 619). Chiedetelo al team.",
      "Un numero per prodotto e formato di bottiglia. L’ultima cifra è di controllo: lo Studio la verifica e propone di aggiungerla se manca.",
      "In **Come ottenere il codice a barre giusto** nel campo c’è una guida passo passo per il vostro mercato.",
    ],
  },
  after: {
    eyebrow: "Revisione",
    title: "Dopo l’invio del progetto",
    points: [
      "Il team OLIVED riceve il progetto, con un’immagine dell’etichetta, e lo controlla.",
      "Viene **approvato per la stampa**, oppure il team **chiede modifiche** con un commento.",
      "Venite avvisati nello Studio (la campanella in alto) e **per e-mail**.",
      "Modifiche richieste? Aprite il progetto, apportatele e inviatelo di nuovo.",
      "Domande su un progetto: scrivete nei suoi **messaggi** all’ultimo passo (controllo 3D e invio). Il team risponde lì e ricevete un’e-mail.",
    ],
    note: "Lo Studio controlla le regole di etichettatura che conosce per il vostro mercato. L’approvazione normativa nel paese di destinazione resta necessaria prima della stampa.",
  },
  account: {
    eyebrow: "Impostazioni",
    title: "Il vostro account",
    points: [
      "Aprite [Il vostro account](/studio/account) (il vostro nome, in alto nella pagina).",
      "Aggiungete una **foto del profilo** o il vostro logo: scegliete «Mostrala intera» per un logo, «Riempi la cornice» per una foto.",
      "Scegliete un **nome utente** per accedere senza digitare l’e-mail.",
      "L’amministratore della vostra azienda tiene aggiornati i **dati aziendali**: ragione sociale, partita IVA, indirizzo, telefono e sito web.",
      "Cambiate lì la password; dimenticata? Usate «Password dimenticata?» nella pagina di accesso.",
      "Cambiate la lingua dello Studio con il **pulsante della lingua** in alto in ogni pagina. La scelta viene ricordata.",
    ],
  },
  faq: {
    eyebrow: "FAQ",
    title: "Domande frequenti",
    items: [
      { q: "Posso cambiare un progetto dopo averlo inviato?", a: "Durante la revisione è bloccato. Se il team chiede modifiche, si riapre; potete anche scrivere nei suoi messaggi per chiederlo." },
      { q: "Il mio lavoro viene salvato?", a: "Sì: viene salvato quando passate a un altro passo o cliccate Salva. I vostri progetti sono in [I miei progetti](/studio/designs)." },
      { q: "La lista dice che un testo è troppo piccolo. Cosa faccio?", a: "Cliccate la voce: lo Studio propone di ingrandirlo quanto basta. Ogni mercato ha un’altezza minima delle lettere." },
      { q: "Quali lingue servono sull’etichetta?", a: "Le lingue del mercato sono fissate dalle sue regole; il passo Dati le mostra, e il testo del modello è già in quelle lingue. La lingua dello Studio non cambia l’etichetta." },
      { q: "Chi vede i miei progetti?", a: "Le persone della vostra azienda e il team OLIVED. Nessun’altra azienda può vederli." },
    ],
  },
  contact: {
    eyebrow: "Contatti",
    title: "Chiedete al team OLIVED",
    lead: "Una domanda, un problema, qualcosa di poco chiaro? Inviatelo qui: arriva a **contact@olived.tn**, e la risposta arriva alla vostra e-mail.",
  },
};

export default helpIt;

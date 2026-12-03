import type { HelpMessages } from "./en";

const helpFr: HelpMessages = {
  meta: "Aide",
  kicker: "OLIVED Studio · Aide",
  title: "Comment créer votre étiquette",
  intro: "De la première idée à l’étiquette validée pour l’impression : tout le Studio, étape par étape. Bloqué ? [Demandez à l’équipe OLIVED](#contact).",
  tocLabel: "Sur cette page",
  toc: {
    quickStart: "Démarrage rapide",
    products: "ORZETA, Oussoul ou marque propre",
    steps: "Les cinq étapes",
    editor: "L’éditeur d’étiquettes",
    logos: "Logos et images",
    barcode: "Codes-barres",
    after: "Après l’envoi",
    account: "Votre compte",
    faq: "Questions",
    contact: "Contacter l’équipe OLIVED",
  },
  quickTitle: "Démarrage rapide",
  quick: [
    { title: "Choisir le produit", text: "ORZETA, Oussoul ou votre propre marque, la bouteille et le marché." },
    { title: "Remplir les détails", text: "Marque, nom du produit, origine, quantité, importateur, dates et code-barres." },
    { title: "Créer la face avant", text: "Logo, marque et nom du produit : la face que voit l’acheteur." },
    { title: "Créer les côtés", text: "Ingrédients, importateur et code-barres à gauche ; valeurs nutritionnelles à droite." },
    { title: "Contrôler en 3D et envoyer", text: "Faites tourner la bouteille, terminez la liste de contrôle, puis envoyez à OLIVED." },
    { title: "Validation", text: "OLIVED valide l’impression ou demande des modifications, aussi par e-mail." },
  ],
  startNew: "Commencer une nouvelle création",
  products: {
    eyebrow: "Avant de commencer",
    title: "ORZETA, Oussoul ou votre propre marque",
    lead: "Le premier choix d’une nouvelle création. Il décide du point de départ de l’étiquette et de ce que vous pouvez modifier.",
    items: [
      {
        name: "Marque propre",
        sub: "Votre marque, votre design",
        points: [
          "L’huile d’olive d’OLIVED sous **votre propre marque** : votre nom, votre logo, vos couleurs.",
          "Partez du modèle du marché et modifiez tout : textes, polices, couleurs, blocs, images.",
          "Importez votre logo dans **Logos et images** et placez-le sur la face avant.",
          "Le code-barres est **le vôtre** : il vient du bureau GS1 de votre pays (voir [Codes-barres](#barcode)).",
          "Indiquez votre entreprise comme importateur, avec son adresse complète, pour le marché.",
        ],
      },
      {
        name: "ORZETA",
        sub: "Sun, Grove et Organic",
        points: [
          "La marque d’OLIVED. Choisissez la signature : **Sun** (orange), **Grove** (vert) ou **Organic** (crème).",
          "L’étiquette part du vrai design ORZETA et de ses couleurs, logo déjà en place.",
          "Vous ajoutez ce que votre marché exige : les mentions dans ses langues, l’importateur, les dates et le lot.",
          "Le code-barres vient d’**OLIVED** (GS1 Tunisie, commençant par 619) : demandez le numéro à l’équipe.",
        ],
      },
      {
        name: "Oussoul / أصول",
        sub: "La collection noir et or",
        points: [
          "La marque patrimoniale d’OLIVED, en noir et or, avec son emblème déjà sur l’étiquette.",
          "Gardez l’identité de la marque ; complétez les mentions du marché, l’importateur, les dates et le lot.",
          "Le code-barres vient aussi d’**OLIVED** (GS1 Tunisie, 619).",
        ],
      },
    ],
  },
  steps: {
    eyebrow: "Étape par étape",
    title: "Les cinq étapes d’une création",
    lead: "La barre d’étapes en haut d’une création indique où vous en êtes. Votre travail est enregistré à chaque changement d’étape, et vous pouvez revenir en arrière à tout moment.",
    product: {
      title: "1 · Produit : choisir ce que vous créez",
      points: [
        "Cliquez sur **Nouvelle création** (en haut de la page).",
        "Choisissez **ORZETA**, **Oussoul** ou **Marque propre**, puis le produit et la bouteille (par exemple Marasca en verre, 250 ml).",
        "Choisissez le **marché** : le pays où la bouteille est vendue. Le Studio connaît alors ses langues et ses règles d’étiquetage.",
        "Donnez à la création un nom facile à reconnaître, et indiquez où elle est vendue (ville ou région) et comment (magasins, en ligne…).",
      ],
    },
    details: {
      title: "2 · Détails : les mentions exigées par la loi",
      points: [
        "Chaque champ indique à quoi il sert. Cliquez sur le **?** à côté d’un champ pour savoir quoi écrire ; **Utiliser ce texte** insère pour vous le texte du modèle du marché.",
        "Un texte entre crochets, comme `[XXXXX]` ou `[JJ/MM/AAAA]`, est à remplacer. Saisissez la vraie valeur dans la case jaune **À compléter** sous le champ, puis cliquez sur **Insérer**.",
        "Un **✓ Conforme pour** vert signifie que le champ convient au marché ; un texte rouge indique ce qui manque.",
      ],
    },
    front: {
      title: "3 · Face avant : ce que voit l’acheteur",
      points: [
        "La face avant porte la marque ou le logo, le nom du produit dans les langues du marché, l’origine et la quantité nette.",
        "Cliquez sur un bloc de l’étiquette pour le déplacer, le redimensionner ou changer son style. Ses réglages s’ouvrent dans l’onglet **Bloc** du panneau latéral.",
        "Changez la couleur de fond dans l’onglet **Couleurs**.",
      ],
    },
    sides: {
      title: "4 · Côtés gauche et droit : informations et nutrition",
      points: [
        "**Côté gauche :** ingrédients, conservation, producteur, importateur, date de durabilité minimale, lot et code-barres.",
        "**Côté droit :** la mention de catégorie et le tableau nutritionnel.",
        "Choisissez le côté sous **Ajouter à** dans la barre d’outils avant d’ajouter un texte, un logo ou une forme.",
        "Pour déplacer un bloc vers l’autre côté, utilisez **Déplacer vers le côté gauche / droit** dans son onglet Bloc.",
      ],
    },
    review: {
      title: "5 · Contrôle 3D et envoi",
      points: [
        "Faites tourner la bouteille pour voir chaque face, comme en rayon.",
        "La **liste de contrôle** montre ce que le marché exige encore. Cliquez sur un point pour aller au champ ; **Ajouter à l’étiquette** remet un bloc supprimé, et une correction de taille agrandit un texte trop petit.",
        "Facultatif : créez l’**étui** et le **carton d’expédition**, et ajustez la hauteur de l’étiquette sur la bouteille.",
        "Quand la liste de contrôle est complète, cliquez sur **Envoyer pour validation**. L’équipe OLIVED est prévenue immédiatement.",
      ],
    },
  },
  editor: {
    eyebrow: "Outils",
    title: "Utiliser l’éditeur d’étiquettes",
    topics: [
      {
        title: "La barre d’outils au-dessus de l’étiquette",
        points: [
          "**Ajouter à :** le côté où ira le prochain bloc.",
          "**+ Texte** ajoute votre propre texte ; **+ Champ** ajoute un bloc qui affiche un champ du formulaire (il change quand le champ change).",
          "**+ Logo / image** ouvre votre bibliothèque de logos et d’images.",
          "**Rectangle**, **Ellipse** et **Ligne** ajoutent des formes : cadres, bandeaux, séparateurs.",
          "**Annuler / Rétablir**, le zoom **− / +**, et **Repères** pour afficher les plis et les marges de sécurité.",
          "Un clic droit sur l’étiquette propose les mêmes actions à l’endroit cliqué.",
        ],
      },
      {
        title: "Le panneau latéral : Bloc, Texte, Couleurs et Calques",
        points: [
          "**Texte :** les champs du formulaire de cette étape.",
          "**Couleurs :** le fond de chaque face, et « Utiliser la couleur de la face avant partout ».",
          "**Calques :** tous les blocs du côté. Cliquez sur l’un d’eux pour le modifier ; ● le masque, 🔓 le verrouille pour qu’il ne bouge plus.",
          "**Bloc :** s’ouvre quand vous cliquez sur un bloc : texte, police, taille, graisse, couleurs, position, rotation, alignement, ordre, verrouillage, duplication et suppression.",
        ],
      },
      {
        title: "Placer les blocs avec précision",
        points: [
          "Faites glisser pour déplacer ; tirez les poignées pour redimensionner ou faire pivoter. Les blocs s’alignent sur les repères et entre eux.",
          "Les flèches du clavier déplacent le bloc sélectionné de 0,5 mm, avec [[Maj]] de 5 mm. Maintenez [[Alt]] pour désactiver l’alignement automatique.",
          "[[Ctrl]] + [[D]] duplique le bloc sélectionné.",
          "Gardez les mentions obligatoires dans les marges de sécurité et loin des plis : la liste de contrôle vous prévient.",
        ],
      },
    ],
  },
  logos: {
    eyebrow: "Votre marque",
    title: "Logos et images",
    points: [
      "Cliquez sur **+ Logo / image**, puis importez votre fichier. Il est conservé dans la bibliothèque de votre entreprise, pour toutes vos créations.",
      "Utilisez du **PNG, JPEG, WebP ou SVG**, jusqu’à 5 Mo. Pour l’impression, un grand PNG à fond transparent ou un SVG simple donne le meilleur résultat.",
      "Un SVG contenant des scripts ou des liens vers d’autres fichiers est refusé : exportez-le de nouveau en SVG simple.",
      "Pour changer le logo d’une création, cliquez dessus sur l’étiquette, puis sur **Remplacer l’image…** dans l’onglet Bloc.",
      "Seuls votre entreprise et l’équipe OLIVED voient vos fichiers.",
    ],
  },
  barcode: {
    eyebrow: "GTIN",
    title: "Codes-barres",
    points: [
      "Saisissez le numéro complet dans le champ du code-barres : le Studio dessine le code-barres sur l’étiquette.",
      "La plupart des marchés lisent l’**EAN-13** (13 chiffres) ; les États-Unis et le Canada utilisent aussi l’**UPC-A** (12 chiffres). Le champ indique celui qu’attend votre marché.",
      "**Marque propre :** le numéro appartient au propriétaire de la marque. Adhérez au bureau GS1 de votre pays pour obtenir un préfixe d’entreprise.",
      "**ORZETA et Oussoul :** le numéro vient de l’adhésion d’OLIVED à GS1 Tunisie (il commence par 619). Demandez-le à l’équipe.",
      "Un numéro par produit et par taille de bouteille. Le dernier chiffre est une clé de contrôle : le Studio la vérifie et propose de l’ajouter si elle manque.",
      "Sous **Comment obtenir le bon code-barres**, dans le champ du code-barres, un guide pas à pas est prévu pour votre marché.",
    ],
  },
  after: {
    eyebrow: "Validation",
    title: "Après l’envoi de la création",
    points: [
      "L’équipe OLIVED reçoit votre création, avec une image de l’étiquette, et la vérifie.",
      "Elle est **validée pour l’impression**, ou l’équipe **demande des modifications** avec un commentaire.",
      "Vous êtes prévenu dans le Studio (la cloche en haut) et **par e-mail**.",
      "Des modifications demandées ? Ouvrez la création, faites-les et envoyez-la de nouveau.",
      "Une question sur une création : écrivez dans ses **messages**, à la dernière étape (contrôle 3D et envoi). L’équipe y répond, et vous recevez un e-mail.",
    ],
    note: "Le Studio vérifie les règles d’étiquetage qu’il connaît pour votre marché. La validation réglementaire du pays de destination reste nécessaire avant l’impression.",
  },
  account: {
    eyebrow: "Réglages",
    title: "Votre compte",
    points: [
      "Ouvrez [Votre compte](/studio/account) (votre nom, en haut de la page).",
      "Ajoutez une **photo de profil** ou votre logo : choisissez « En entier » pour un logo, « Remplir le cadre » pour une photo.",
      "Choisissez un **nom d’utilisateur** pour vous connecter sans saisir votre e-mail.",
      "L’administrateur de votre entreprise tient à jour les **informations de l’entreprise** : raison sociale, numéro de TVA, adresse, téléphone et site web.",
      "Changez-y votre mot de passe ; oublié ? Utilisez « Mot de passe oublié ? » sur la page de connexion.",
      "Changez la langue du Studio avec le **bouton de langue** en haut de chaque page. Votre choix est mémorisé.",
    ],
  },
  faq: {
    eyebrow: "FAQ",
    title: "Questions fréquentes",
    items: [
      { q: "Puis-je modifier une création après l’avoir envoyée ?", a: "Pendant la validation, elle est verrouillée. Si l’équipe demande des modifications, elle s’ouvre de nouveau ; vous pouvez aussi écrire dans ses messages pour le demander." },
      { q: "Mon travail est-il enregistré ?", a: "Oui : il est enregistré quand vous changez d’étape ou cliquez sur Enregistrer. Vos créations sont dans [Mes créations](/studio/designs)." },
      { q: "La liste de contrôle indique qu’un texte est trop petit. Que faire ?", a: "Cliquez sur le point : le Studio propose de l’agrandir suffisamment. Chaque marché impose une hauteur minimale de caractères." },
      { q: "Quelles langues faut-il sur l’étiquette ?", a: "Les langues sont fixées par les règles du marché ; l’étape Détails les indique, et le texte du modèle est déjà dans ces langues. La langue du Studio ne change pas l’étiquette." },
      { q: "Qui voit mes créations ?", a: "Les personnes de votre entreprise et l’équipe OLIVED. Aucune autre entreprise ne peut les voir." },
    ],
  },
  contact: {
    eyebrow: "Contact",
    title: "Contacter l’équipe OLIVED",
    lead: "Une question, un problème, quelque chose de flou ? Envoyez-le ici : il arrive à **contact@olived.tn**, et la réponse vous parvient par e-mail.",
  },
};

export default helpFr;

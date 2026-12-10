import type { HelpMessages } from "./en";

const helpEs: HelpMessages = {
  meta: "Ayuda",
  kicker: "OLIVED Studio · Ayuda",
  title: "Cómo diseñar su etiqueta",
  intro: "De la primera idea a una etiqueta aprobada para imprimir: todo el Studio, paso a paso. ¿Atascado? [Pregunte al equipo OLIVED](#contact).",
  tocLabel: "En esta página",
  toc: {
    quickStart: "Inicio rápido",
    products: "ORZETA, Oussoul o marca propia",
    steps: "Los cinco pasos",
    editor: "Usar el editor de etiquetas",
    logos: "Logotipos e imágenes",
    barcode: "Códigos de barras",
    after: "Después del envío",
    account: "Su cuenta",
    faq: "Preguntas",
    contact: "Preguntar al equipo OLIVED",
  },
  quickTitle: "Inicio rápido",
  quick: [
    { title: "Elija el producto", text: "ORZETA, Oussoul o su propia marca, la botella y el mercado." },
    { title: "Rellene los datos", text: "Marca, denominación, origen, cantidad, importador, fechas y código de barras." },
    { title: "Diseñe el frontal", text: "Logotipo, marca y denominación: la cara que ve el comprador." },
    { title: "Diseñe los laterales", text: "Ingredientes, importador y código de barras a la izquierda; nutrición a la derecha." },
    { title: "Revise en 3D y envíe", text: "Gire la botella, complete la lista y envíela a OLIVED." },
    { title: "Revisión y aprobación", text: "OLIVED la aprueba para imprimir o pide cambios, también por correo." },
  ],
  startNew: "Empezar un nuevo diseño",
  products: {
    eyebrow: "Antes de empezar",
    title: "ORZETA, Oussoul o su propia marca",
    lead: "La primera elección de un nuevo diseño. Decide de qué parte la etiqueta y qué puede cambiar.",
    items: [
      {
        name: "Marca propia",
        sub: "Su marca, su diseño",
        points: [
          "Aceite de oliva de OLIVED con **su propia marca**: su nombre, su logotipo, sus colores.",
          "Parta de la plantilla del mercado y cambie lo que quiera: texto, tipografías, colores, bloques, imágenes.",
          "Suba su logotipo en **Logotipos e imágenes** y colóquelo en el frontal.",
          "El código de barras es **suyo**: lo da la oficina GS1 de su país (vea [Códigos de barras](#barcode)).",
          "Indique su empresa como importador, con la dirección completa, para el mercado.",
        ],
      },
      {
        name: "ORZETA",
        sub: "Sun, Grove y Organic",
        points: [
          "La marca propia de OLIVED. Elija la firma: **Sun** (naranja), **Grove** (verde) u **Organic** (crema).",
          "La etiqueta parte del diseño y los colores reales de ORZETA, con su logotipo ya colocado.",
          "Usted añade lo que pide su mercado: los textos en sus idiomas, el importador, las fechas y el lote.",
          "El código de barras lo da **OLIVED** (GS1 Túnez, empieza por 619): pida el número al equipo.",
        ],
      },
      {
        name: "Oussoul / أصول",
        sub: "La colección negro y oro",
        points: [
          "La marca patrimonial de OLIVED, en negro y oro, con su sello ya en la etiqueta.",
          "Mantenga la imagen de marca; complete los textos del mercado, el importador, las fechas y el lote.",
          "El código de barras también lo da **OLIVED** (GS1 Túnez, 619).",
        ],
      },
    ],
  },
  steps: {
    eyebrow: "Paso a paso",
    title: "Los cinco pasos de un diseño",
    lead: "La barra de pasos en la parte superior de un diseño muestra dónde está. Su trabajo se guarda al pasar a otro paso, y puede volver atrás en cualquier momento.",
    product: {
      title: "1 · Producto: elija lo que va a diseñar",
      points: [
        "Haga clic en **Nuevo diseño** (arriba en la página).",
        "Elija **ORZETA**, **Oussoul** o **Marca propia**, luego el producto y la botella (por ejemplo, vidrio Marasca, 250 ml).",
        "Elija el **mercado**: el país donde se vende la botella. El Studio conoce entonces sus idiomas y sus normas de etiquetado.",
        "Dé al diseño un nombre que reconozca, e indique dónde se vende (ciudad o región) y cómo (tiendas, en línea…).",
      ],
    },
    details: {
      title: "2 · Datos: el texto que exige la ley",
      points: [
        "Cada campo indica para qué sirve. Haga clic en el **?** junto a un campo para ver qué escribir; **Usar este texto** pone el texto de plantilla del mercado.",
        "El texto entre corchetes, como `[XXXXX]` o `[DD/MM/AAAA]`, es un marcador. Escriba el valor real en el recuadro amarillo **Rellenar** bajo el campo y haga clic en **Insertar**.",
        "Un **✓ Correcto para** el mercado en verde significa que el campo está bien; el texto rojo indica lo que falta.",
      ],
    },
    front: {
      title: "3 · Frontal: la cara que ve el comprador",
      points: [
        "El frontal lleva la marca o el logotipo, la denominación en los idiomas del mercado, el origen y la cantidad neta.",
        "Haga clic en un bloque de la etiqueta para moverlo, redimensionarlo o cambiar su estilo. Sus ajustes se abren en la pestaña **Bloque** del panel lateral.",
        "Cambie el color de fondo en la pestaña **Colores y formas**.",
      ],
    },
    sides: {
      title: "4 · Laterales izquierdo y derecho: información y nutrición",
      points: [
        "**Lateral izquierdo:** ingredientes, conservación, productor, importador, fecha de consumo preferente, lote y código de barras.",
        "**Lateral derecho:** la mención de categoría y la tabla nutricional.",
        "Elija la cara en **Añadir a** en la barra de herramientas antes de añadir texto, un logotipo o una forma.",
        "Para mover un bloque a la otra cara, use **Mover hacia el lateral izquierdo / derecho** en su pestaña Bloque.",
      ],
    },
    review: {
      title: "5 · Control 3D y envío",
      points: [
        "Gire la botella para ver cada cara, tal como estará en el estante.",
        "La **lista de control** muestra lo que aún necesita el mercado. Haga clic en un punto para ir al campo; **Añadir a la etiqueta** recupera un bloque eliminado, y la corrección de tamaño agranda el texto pequeño lo suficiente.",
        "Opcional: diseñe la **caja de venta** y la **caja de envío**, y ajuste la altura de la etiqueta en la botella.",
        "Cuando la lista esté completa, haga clic en **Enviar a revisión**. El equipo OLIVED recibe el aviso al instante.",
      ],
    },
  },
  editor: {
    eyebrow: "Herramientas",
    title: "Usar el editor de etiquetas",
    topics: [
      {
        title: "La barra de herramientas sobre la etiqueta",
        points: [
          "**Añadir a:** la cara donde irá el siguiente bloque.",
          "**+ Texto** añade su propio texto; **+ Campo** añade un bloque que imprime uno de los campos del formulario (cambia cuando cambia el campo).",
          "**+ Logotipo / imagen** abre su biblioteca de logotipos e imágenes.",
          "**Rectángulo**, **Elipse** y **Línea** añaden formas: marcos, bandas, separadores.",
          "**Deshacer / Rehacer**, zoom **− / +**, y **Guías** para mostrar los pliegues y márgenes de seguridad.",
          "Clic derecho en la etiqueta para las mismas acciones donde ha hecho clic.",
        ],
      },
      {
        title: "El panel lateral: Bloque, Texto, Colores y Capas",
        points: [
          "**Texto:** los campos del formulario de este paso.",
          "**Colores y formas:** el fondo de cada cara, y «Usar el color del frontal en todas las caras».",
          "**Capas:** todos los bloques de la cara. Haga clic en uno para editarlo; ● lo oculta, 🔓 lo bloquea para que no se mueva.",
          "**Bloque:** se abre al hacer clic en un bloque: texto, tipografía, tamaño, grosor, colores, posición, rotación, alineación, orden, bloqueo, duplicar y eliminar.",
        ],
      },
      {
        title: "Mover bloques con precisión",
        points: [
          "Arrastre para mover; arrastre los tiradores para redimensionar o girar. Los bloques se ajustan a las guías y entre sí.",
          "Las flechas mueven el bloque seleccionado 0,5 mm, con [[Mayús]] 5 mm. Mantenga [[Alt]] para desactivar el ajuste.",
          "[[Ctrl]] + [[D]] duplica el bloque seleccionado.",
          "Mantenga el texto obligatorio dentro de los márgenes de seguridad y lejos de los pliegues: la lista le avisa.",
        ],
      },
    ],
  },
  logos: {
    eyebrow: "Su marca",
    title: "Logotipos e imágenes",
    points: [
      "Haga clic en **+ Logotipo / imagen** y suba su archivo. Se guarda en la biblioteca de su empresa, para todos sus diseños.",
      "Use **PNG, JPEG, WebP o SVG**, hasta 5 MB. Para imprimir, lo mejor es un PNG grande con fondo transparente o un SVG simple.",
      "Un SVG con scripts o enlaces a otros archivos se rechaza: expórtelo de nuevo como SVG simple.",
      "Para cambiar el logotipo de un diseño, haga clic en él en la etiqueta y luego en **Sustituir la imagen…** en la pestaña Bloque.",
      "Solo su empresa y el equipo OLIVED pueden ver sus archivos.",
    ],
  },
  barcode: {
    eyebrow: "GTIN",
    title: "Códigos de barras",
    points: [
      "Escriba el número completo en el campo del código de barras: el Studio dibuja el código en la etiqueta.",
      "La mayoría de los mercados escanean **EAN-13** (13 dígitos); EE. UU. y Canadá también usan **UPC-A** (12 dígitos). El campo le dice cuál espera su mercado.",
      "**Marca propia:** el número pertenece al propietario de la marca. Afíliese a la oficina GS1 de su país para obtener un prefijo de empresa.",
      "**ORZETA y Oussoul:** el número procede de la afiliación de OLIVED a GS1 Túnez (empieza por 619). Pídalo al equipo.",
      "Un número por producto y tamaño de botella. El último dígito es de control: el Studio lo comprueba y ofrece añadirlo si falta.",
      "En **Cómo obtener el código de barras correcto** dentro del campo hay una guía paso a paso para su mercado.",
    ],
  },
  after: {
    eyebrow: "Revisión",
    title: "Después de enviar el diseño",
    points: [
      "El equipo OLIVED recibe su diseño, con una imagen de la etiqueta, y lo revisa.",
      "Queda **aprobado para imprimir**, o el equipo **pide cambios** con un comentario.",
      "Recibe el aviso en el Studio (la campana de arriba) y **por correo**.",
      "¿Le piden cambios? Abra el diseño, hágalos y envíelo de nuevo.",
      "Preguntas sobre un diseño: escriba en sus **mensajes** en el último paso (control 3D y envío). El equipo responde allí y usted recibe un correo.",
    ],
    note: "El Studio comprueba las normas de etiquetado que conoce para su mercado. La validación reglamentaria en destino sigue siendo necesaria antes de imprimir.",
  },
  account: {
    eyebrow: "Ajustes",
    title: "Su cuenta",
    points: [
      "Abra [Su cuenta](/studio/account) (su nombre, arriba en la página).",
      "Añada una **foto de perfil** o su logotipo: elija «Mostrarla entera» para un logotipo, «Rellenar el marco» para una foto.",
      "Elija un **nombre de usuario** para entrar sin escribir su correo.",
      "El administrador de su empresa mantiene al día los **datos de la empresa**: razón social, NIF/IVA, dirección, teléfono y web.",
      "Cambie allí su contraseña; ¿la ha olvidado? Use «¿Ha olvidado su contraseña?» en la página de inicio de sesión.",
      "Cambie el idioma del Studio con el **botón de idioma** arriba en cada página. Su elección se recuerda.",
    ],
  },
  faq: {
    eyebrow: "Preguntas frecuentes",
    title: "Lo que la gente pregunta",
    items: [
      { q: "¿Puedo cambiar un diseño después de enviarlo?", a: "Mientras se revisa queda bloqueado. Si el equipo pide cambios, se vuelve a abrir; también puede escribir en sus mensajes para pedirlo." },
      { q: "¿Se guarda mi trabajo?", a: "Sí: se guarda al pasar a otro paso o al hacer clic en Guardar. Sus diseños están en [Mis diseños](/studio/designs)." },
      { q: "La lista dice que un texto es demasiado pequeño. ¿Qué hago?", a: "Haga clic en el punto: el Studio ofrece agrandarlo lo suficiente. Cada mercado tiene una altura mínima de letra." },
      { q: "¿Qué idiomas necesito en la etiqueta?", a: "Los idiomas del mercado los fijan sus normas; el paso Datos los muestra, y el texto de plantilla ya está en esos idiomas. El idioma del Studio no cambia la etiqueta." },
      { q: "¿Quién ve mis diseños?", a: "Las personas de su empresa y el equipo OLIVED. Ninguna otra empresa puede verlos." },
    ],
  },
  contact: {
    eyebrow: "Contacto",
    title: "Preguntar al equipo OLIVED",
    lead: "¿Una pregunta, un problema, algo poco claro? Envíelo aquí: va a **contact@olived.tn**, y la respuesta llega a su correo.",
  },
};

export default helpEs;

import type { HelpMessages } from "./en";

const helpPt: HelpMessages = {
  meta: "Ajuda",
  kicker: "OLIVED Studio · Ajuda",
  title: "Como criar o seu rótulo",
  intro: "Da primeira ideia a um rótulo aprovado para impressão: todo o Studio, passo a passo. Com dúvidas? [Pergunte à equipa OLIVED](#contact).",
  tocLabel: "Nesta página",
  toc: {
    quickStart: "Início rápido",
    products: "ORZETA, Oussoul ou marca própria",
    steps: "Os cinco passos",
    editor: "Usar o editor de rótulos",
    logos: "Logótipos e imagens",
    barcode: "Códigos de barras",
    after: "Depois de enviar",
    account: "A sua conta",
    faq: "Perguntas",
    contact: "Perguntar à equipa OLIVED",
  },
  quickTitle: "Início rápido",
  quick: [
    { title: "Escolha o produto", text: "ORZETA, Oussoul ou a sua marca própria, a garrafa e o mercado." },
    { title: "Preencha os dados", text: "Marca, denominação, origem, quantidade, importador, datas e código de barras." },
    { title: "Crie a frente", text: "Logótipo, marca e denominação: o lado virado para o comprador." },
    { title: "Crie os lados", text: "Ingredientes, importador e código de barras à esquerda; nutrição à direita." },
    { title: "Verifique em 3D e envie", text: "Rode a garrafa, complete a lista e envie-a à OLIVED." },
    { title: "Revisão e aprovação", text: "A OLIVED aprova-a para impressão ou pede alterações, também por e-mail." },
  ],
  startNew: "Começar um novo projeto",
  products: {
    eyebrow: "Antes de começar",
    title: "ORZETA, Oussoul ou a sua marca própria",
    lead: "A primeira escolha num novo projeto. Decide de onde parte o rótulo e o que pode alterar.",
    items: [
      {
        name: "Marca própria",
        sub: "A sua marca, o seu design",
        points: [
          "Azeite da OLIVED com **a sua própria marca**: o seu nome, o seu logótipo, as suas cores.",
          "Parta do modelo do mercado e altere tudo: texto, tipos de letra, cores, blocos, imagens.",
          "Carregue o seu logótipo em **Logótipos e imagens** e coloque-o na frente.",
          "O código de barras é **seu**: vem do escritório GS1 do seu país (veja [Códigos de barras](#barcode)).",
          "Indique a sua empresa como importador, com a morada completa, para o mercado.",
        ],
      },
      {
        name: "ORZETA",
        sub: "Sun, Grove e Organic",
        points: [
          "A marca própria da OLIVED. Escolha a assinatura: **Sun** (laranja), **Grove** (verde) ou **Organic** (creme).",
          "O rótulo parte do design e das cores reais da ORZETA, com o logótipo já colocado.",
          "Acrescenta o que o seu mercado exige: os textos nas suas línguas, o importador, as datas e o lote.",
          "O código de barras vem da **OLIVED** (GS1 Tunísia, começa por 619): peça o número à equipa.",
        ],
      },
      {
        name: "Oussoul / أصول",
        sub: "A coleção preto e dourado",
        points: [
          "A marca de herança da OLIVED, em preto e dourado, com o seu símbolo já no rótulo.",
          "Mantenha o visual da marca; complete os textos do mercado, importador, datas e lote.",
          "O código de barras também vem da **OLIVED** (GS1 Tunísia, 619).",
        ],
      },
    ],
  },
  steps: {
    eyebrow: "Passo a passo",
    title: "Os cinco passos de um projeto",
    lead: "A barra de passos no topo de um projeto mostra onde está. O seu trabalho é guardado quando passa para outro passo, e pode voltar atrás a qualquer momento.",
    product: {
      title: "1 · Produto: escolha o que vai criar",
      points: [
        "Clique em **Novo projeto** (no topo da página).",
        "Escolha **ORZETA**, **Oussoul** ou **Marca própria**, depois o produto e a garrafa (por exemplo, vidro Marasca, 250 ml).",
        "Escolha o **mercado**: o país onde a garrafa é vendida. O Studio fica a conhecer as suas línguas e regras de rotulagem.",
        "Dê ao projeto um nome que reconheça e indique onde é vendido (cidade ou região) e como (lojas, online…).",
      ],
    },
    details: {
      title: "2 · Dados: o texto exigido por lei",
      points: [
        "Cada campo indica para que serve. Clique no **?** junto a um campo para ver o que escrever; **Usar este texto** insere o texto do modelo do mercado.",
        "O texto entre parênteses retos, como `[XXXXX]` ou `[DD/MM/AAAA]`, é um marcador. Escreva o valor real na caixa amarela **Preencher** sob o campo e clique em **Inserir**.",
        "Um **✓ Correto para** o mercado a verde significa que o campo está bem; o texto a vermelho diz o que falta.",
      ],
    },
    front: {
      title: "3 · Frente: o lado que o comprador vê",
      points: [
        "A frente tem a marca ou o logótipo, a denominação nas línguas do mercado, a origem e a quantidade líquida.",
        "Clique num bloco do rótulo para o mover, redimensionar ou alterar o estilo. As definições abrem no separador **Bloco** do painel lateral.",
        "Altere a cor de fundo no separador **Cores e formas**.",
      ],
    },
    sides: {
      title: "4 · Lados esquerdo e direito: informação e nutrição",
      points: [
        "**Lado esquerdo:** ingredientes, conservação, produtor, importador, data de durabilidade mínima, lote e código de barras.",
        "**Lado direito:** a menção de categoria e a tabela nutricional.",
        "Escolha o lado em **Adicionar a** na barra de ferramentas antes de adicionar texto, um logótipo ou uma forma.",
        "Para mover um bloco para o outro lado, use **Mover para lado esquerdo / direito** no separador Bloco.",
      ],
    },
    review: {
      title: "5 · Controlo 3D e envio",
      points: [
        "Rode a garrafa para ver cada lado, tal como ficará na prateleira.",
        "A **lista de verificação** mostra o que o mercado ainda precisa. Clique num ponto para ir ao campo; **Adicionar ao rótulo** repõe um bloco eliminado, e a correção de tamanho aumenta o texto pequeno o suficiente.",
        "Opcional: crie a **caixa de venda** e a **caixa de transporte**, e ajuste a altura do rótulo na garrafa.",
        "Quando a lista estiver completa, clique em **Enviar para revisão**. A equipa OLIVED é avisada de imediato.",
      ],
    },
  },
  editor: {
    eyebrow: "Ferramentas",
    title: "Usar o editor de rótulos",
    topics: [
      {
        title: "A barra de ferramentas sobre o rótulo",
        points: [
          "**Adicionar a:** o lado onde vai o próximo bloco.",
          "**+ Texto** adiciona o seu próprio texto; **+ Campo** adiciona um bloco que imprime um dos campos do formulário (muda quando o campo muda).",
          "**+ Logótipo / imagem** abre a sua biblioteca de logótipos e imagens.",
          "**Retângulo**, **Elipse** e **Linha** adicionam formas: molduras, faixas, separadores.",
          "**Anular / Refazer**, zoom **− / +**, e **Guias** para mostrar as dobras e as margens de segurança.",
          "Clique com o botão direito no rótulo para as mesmas ações no ponto clicado.",
        ],
      },
      {
        title: "O painel lateral: Bloco, Texto, Cores e Camadas",
        points: [
          "**Texto:** os campos do formulário deste passo.",
          "**Cores e formas:** o fundo de cada lado, e «Usar a cor da frente em todos os lados».",
          "**Camadas:** todos os blocos do lado. Clique num para o editar; ● oculta-o, 🔓 bloqueia-o para não se mover.",
          "**Bloco:** abre quando clica num bloco: texto, tipo de letra, tamanho, peso, cores, posição, rotação, alinhamento, ordem, bloqueio, duplicar e eliminar.",
        ],
      },
      {
        title: "Mover blocos com precisão",
        points: [
          "Arraste para mover; arraste as pegas para redimensionar ou rodar. Os blocos alinham-se pelas guias e entre si.",
          "As setas movem o bloco selecionado 0,5 mm, com [[Shift]] 5 mm. Mantenha [[Alt]] premido para desligar o alinhamento.",
          "[[Ctrl]] + [[D]] duplica o bloco selecionado.",
          "Mantenha o texto obrigatório dentro das margens de segurança e longe das dobras: a lista avisa-o.",
        ],
      },
    ],
  },
  logos: {
    eyebrow: "A sua marca",
    title: "Logótipos e imagens",
    points: [
      "Clique em **+ Logótipo / imagem** e carregue o ficheiro. Fica na biblioteca da sua empresa, para todos os seus projetos.",
      "Use **PNG, JPEG, WebP ou SVG**, até 5 MB. Para impressão, o melhor é um PNG grande com fundo transparente ou um SVG simples.",
      "Um SVG com scripts ou ligações a outros ficheiros é recusado: exporte-o novamente como SVG simples.",
      "Para mudar o logótipo de um projeto, clique nele no rótulo e depois em **Substituir a imagem…** no separador Bloco.",
      "Só a sua empresa e a equipa OLIVED podem ver os seus ficheiros.",
    ],
  },
  barcode: {
    eyebrow: "GTIN",
    title: "Códigos de barras",
    points: [
      "Escreva o número completo no campo do código de barras: o Studio desenha o código no rótulo.",
      "A maioria dos mercados lê **EAN-13** (13 algarismos); os EUA e o Canadá também usam **UPC-A** (12 algarismos). O campo diz-lhe qual o seu mercado espera.",
      "**Marca própria:** o número pertence ao titular da marca. Adira ao escritório GS1 do seu país para obter um prefixo de empresa.",
      "**ORZETA e Oussoul:** o número vem da adesão da OLIVED à GS1 Tunísia (começa por 619). Peça-o à equipa.",
      "Um número por produto e tamanho de garrafa. O último algarismo é de controlo: o Studio verifica-o e propõe acrescentá-lo se faltar.",
      "Em **Como obter o código de barras certo**, no campo, há um guia passo a passo para o seu mercado.",
    ],
  },
  after: {
    eyebrow: "Revisão",
    title: "Depois de enviar o projeto",
    points: [
      "A equipa OLIVED recebe o seu projeto, com uma imagem do rótulo, e verifica-o.",
      "É **aprovado para impressão**, ou a equipa **pede alterações** com um comentário.",
      "É avisado no Studio (o sino no topo) e **por e-mail**.",
      "Pediram alterações? Abra o projeto, faça-as e envie-o novamente.",
      "Perguntas sobre um projeto: escreva nas suas **mensagens** no último passo (controlo 3D e envio). A equipa responde aí e recebe um e-mail.",
    ],
    note: "O Studio verifica as regras de rotulagem que conhece para o seu mercado. A validação regulamentar no destino continua a ser necessária antes da impressão.",
  },
  account: {
    eyebrow: "Definições",
    title: "A sua conta",
    points: [
      "Abra [A sua conta](/studio/account) (o seu nome, no topo da página).",
      "Adicione uma **fotografia de perfil** ou o seu logótipo: escolha «Mostrar inteira» para um logótipo, «Preencher a moldura» para uma fotografia.",
      "Escolha um **nome de utilizador** para iniciar sessão sem escrever o e-mail.",
      "O administrador da sua empresa mantém os **dados da empresa** atualizados: denominação social, NIF, morada, telefone e site.",
      "Altere aí a palavra-passe; esqueceu-a? Use «Esqueceu a palavra-passe?» na página de início de sessão.",
      "Altere o idioma do Studio com o **botão de idioma** no topo de cada página. A sua escolha fica guardada.",
    ],
  },
  faq: {
    eyebrow: "Perguntas frequentes",
    title: "O que as pessoas perguntam",
    items: [
      { q: "Posso alterar um projeto depois de o enviar?", a: "Enquanto está em revisão fica bloqueado. Se a equipa pedir alterações, volta a abrir; também pode escrever nas suas mensagens para pedir." },
      { q: "O meu trabalho fica guardado?", a: "Sim: é guardado quando passa para outro passo ou clica em Guardar. Os seus projetos estão em [Os meus projetos](/studio/designs)." },
      { q: "A lista diz que um texto é demasiado pequeno. O que faço?", a: "Clique no ponto: o Studio propõe aumentá-lo o suficiente. Cada mercado tem uma altura mínima de letra." },
      { q: "Que línguas preciso no rótulo?", a: "As línguas do mercado são definidas pelas suas regras; o passo Dados mostra-as, e o texto do modelo já está nessas línguas. O idioma do Studio não altera o rótulo." },
      { q: "Quem vê os meus projetos?", a: "As pessoas da sua empresa e a equipa OLIVED. Nenhuma outra empresa os pode ver." },
    ],
  },
  contact: {
    eyebrow: "Contacto",
    title: "Perguntar à equipa OLIVED",
    lead: "Uma pergunta, um problema, algo pouco claro? Envie aqui: vai para **contact@olived.tn**, e a resposta chega ao seu e-mail.",
  },
};

export default helpPt;

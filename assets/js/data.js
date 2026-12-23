/* Rassi Pesca: dados do catálogo de demonstração.
   - STORE: dados da loja (tirados do Instagram @rassi_pesca em 22/12/2026) e regras de preço.
   - Preço "card" = preço no cartão; o preço no PIX e o parcelamento são calculados em main.js.
   - Os preços são ILUSTRATIVOS: servem só para a demonstração e devem ser trocados pelos da loja.
   - Fotos: as que começam com "assets/" são da própria Rassi (Instagram). As demais são fotos de
     fabricante usadas só como exemplo, até a loja enviar as suas. */

window.UF = window.UF || {};

UF.STORE = {
  name: "Rassi Pesca",
  fullName: "Rassi | Artigos para Pesca",
  tagline: "Tudo para sua pescaria em um único lugar",
  whatsapp: "5516992275756",              // número que recebe os pedidos (só dígitos, com 55 + DDD)
  whatsappLabel: "(16) 99227-5756",
  instagram: "rassi_pesca",
  address: "R. José Aissum, 191",
  city: "Ribeirão Preto – SP",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=R.+Jos%C3%A9+Aissum,+191,+Ribeir%C3%A3o+Preto+-+SP",
  hours: [["Segunda a sexta", "9h às 19h"], ["Sábado", "8h às 15h"]],
  logo: "assets/img/rassi/logo-rassi.jpg",
  pixDiscount: 0.05,   // 5% no PIX
  maxInstallments: 6,  // até 6x sem juros
  minInstallment: 20   // parcela mínima de R$ 20
};

UF.CDN = "https://universoartigospesca.cdn.magazord.com.br/img/";

/* Categorias: a contagem de produtos é calculada a partir da lista abaixo. */
UF.categories = [
  { slug: "varas", name: "Varas", img: "2025/10/produto/19213/7-0.jpg",
    desc: "Varas para carretilha e molinete, de ultra light a pesca pesada.",
    subs: ["Carretilha", "Molinete"], subLabel: "Varas de ", feature: "v-hammer" },
  { slug: "molinetes", name: "Molinetes", img: "2026/06/produto/24935/5.jpg",
    desc: "Molinetes para água doce e salgada, do 1000 ao 8000.",
    subs: ["Água doce", "Água salgada", "Ultra light"], feature: "m-safyre-1000" },
  { slug: "carretilhas", name: "Carretilhas", img: "2026/09/produto/25744/1.jpg",
    desc: "Carretilhas de perfil baixo com freio firme e recolhimento rápido.",
    subs: ["Perfil baixo", "Alta velocidade"], feature: "c-first-oc" },
  { slug: "iscas", name: "Iscas Artificiais", img: "assets/img/rassi/isca-stick-verde-rosa.jpg",
    desc: "Iscas de superfície, meia água e fundo. Muitas delas você vê de perto na nossa vitrine.",
    subs: ["Superfície", "Meia água", "Fundo"], feature: "r-stick" },
  { slug: "jigs", name: "Jigs", img: "2023/05/produto/7318/ubatuba-verde.jpg",
    desc: "Jumping jigs e micro jigs para pesca embarcada.",
    subs: ["Micro jigs", "Jumping jigs"], feature: "j-micro-ub-20" },
  { slug: "linhas", name: "Linhas", img: "2025/06/produto/16814/55lbs.jpg",
    desc: "Multifilamento, monofilamento e fluorcarbono.",
    subs: ["Multifilamento"], feature: "o-powerline" },
  { slug: "acessorios", name: "Acessórios", img: "2022/10/produto/400/1.jpg",
    desc: "Snaps, girador, anzóis e o que mais completar o seu equipamento.",
    subs: ["Snaps e girador"], feature: "o-snap" }
];

UF.products = [
  /* Vitrine Rassi: fotos reais da loja (Instagram). Nomes e preços ilustrativos. */
  { id: "r-stick", name: "Isca Stick de Superfície 12cm | Verde e Rosa", brand: "Vitrine Rassi", cat: "iscas", type: "Superfície", img: "assets/img/rassi/isca-stick-verde-rosa.jpg", list: 89.90, card: 69.90, tag: "Vitrine" },
  { id: "r-shad", name: "Isca Shad de Meia Água 9cm | Verde Limão", brand: "Vitrine Rassi", cat: "iscas", type: "Meia água", img: "assets/img/rassi/isca-shad-verde-limao.jpg", card: 59.90, tag: "Vitrine" },
  { id: "r-minnow", name: "Isca Minnow 13cm | Prata e Laranja", brand: "Vitrine Rassi", cat: "iscas", type: "Meia água", img: "assets/img/rassi/isca-minnow-prata-laranja.jpg", card: 74.90, tag: "Vitrine" },
  { id: "r-popper", name: "Isca Popper 8cm | Vermelho e Dourado", brand: "Vitrine Rassi", cat: "iscas", type: "Superfície", img: "assets/img/rassi/isca-popper-vermelho-dourado.jpg", list: 64.90, card: 49.90, tag: "Vitrine" },
  { id: "r-crank", name: "Isca Crank 6cm | Sardinha", brand: "Vitrine Rassi", cat: "iscas", type: "Fundo", img: "assets/img/rassi/isca-crank-sardinha.jpg", card: 44.90, tag: "Vitrine" },

  /* Iscas Rapala */
  { id: "i-xrap-20", name: "Isca Rapala X-Rap Magnum 20 | 14cm – 46g", brand: "Rapala", cat: "iscas", type: "Meia água", img: "2026/06/produto/24382/x-rap-magnum-14cm.jpg", list: 219.90, card: 99.90, tag: "Oferta" },
  { id: "i-bx-120", name: "Isca Rapala BX Swimmer 120 | 12cm – 22g", brand: "Rapala", cat: "iscas", type: "Meia água", img: "2026/06/produto/24489/1.jpg", list: 149.90, card: 79.90, tag: "Oferta" },
  { id: "i-xrap-15", name: "Isca Rapala X-Rap Magnum 15 | 12cm – 32g", brand: "Rapala", cat: "iscas", type: "Meia água", img: "2026/06/produto/24396/x-rap-magnum-12cm.jpg", list: 209.90, card: 109.90, tag: "Oferta" },
  { id: "i-jointed-90", name: "Isca Rapala Jointed 90 | 9cm – 7g", brand: "Rapala", cat: "iscas", type: "Superfície", img: "2026/06/produto/24646/1.jpg", list: 99.90, card: 54.90, tag: "Oferta" },
  { id: "i-ripstop-90", name: "Isca Rapala RipStop Minnow 90 | 9cm – 7g", brand: "Rapala", cat: "iscas", type: "Meia água", img: "2026/06/produto/24729/1.jpg", list: 139.90, card: 74.90, tag: "Oferta" },
  { id: "i-husky-130", name: "Isca Rapala Scatter Rap Husky 130 | 13cm – 12g", brand: "Rapala", cat: "iscas", type: "Meia água", img: "2026/06/produto/24778/1.jpg", list: 129.90, card: 74.90, tag: "Oferta" },
  { id: "i-elite-120", name: "Isca Rapala Floater Elite 120 | 12cm – 10g", brand: "Rapala", cat: "iscas", type: "Superfície", img: "2026/06/produto/24747/1.jpg", list: 119.90, card: 74.90, tag: "Oferta" },
  { id: "i-scatter-110", name: "Isca Rapala Scatter Rap Minnow 110 | 11cm – 6g", brand: "Rapala", cat: "iscas", type: "Meia água", img: "2026/06/produto/24795/1.jpg", list: 119.90, card: 74.90, tag: "Oferta" },
  { id: "o-verty", name: "Isca Crown Verty 140 | 14cm 34g Floating", brand: "Crown", cat: "iscas", type: "Superfície", img: "2025/03/produto/14813/capa-140.jpg", card: 69.90 },

  /* Varas */
  { id: "v-tuti-20", name: "Vara Artemis Tuti Especial II 7'0\" (2,13m) 7-28g 20lb – Molinete (2 partes)", brand: "Artemis", cat: "varas", type: "Molinete", parts: 2, len: 2.13, img: "2025/10/produto/19240/7-0-20-2.jpg", list: 379.90, card: 339.90 },
  { id: "v-distance-x", name: "Vara Rapala Distance X 7'0\" (2,13m) 30lb – Molinete", brand: "Rapala", cat: "varas", type: "Molinete", parts: 1, len: 2.13, img: "2025/10/produto/19213/7-0.jpg", card: 539.90 },
  { id: "v-snook-life", name: "Vara Albatroz Snook Life 6'3\" (1,90m) 6-12lb – Molinete (1 parte)", brand: "Albatroz", cat: "varas", type: "Molinete", parts: 1, len: 1.90, img: "2026/03/produto/21959/6-3-12lb-m.jpg", list: 349.90, card: 319.90 },
  { id: "v-all-bass", name: "Vara Saint All Bass 6'3\" (1,91m) 6-14lb – Carretilha", brand: "Saint", cat: "varas", type: "Carretilha", parts: 1, len: 1.91, img: "2026/09/produto/25797/c-all-bass-6-3-14lbs.jpg", card: 749.90, tag: "Novidade" },
  { id: "v-helios", name: "Vara Okuma Helios SX 6'7\" (2,00m) 4-8lb – Carretilha (1 parte)", brand: "Okuma", cat: "varas", type: "Carretilha", parts: 1, len: 2.00, img: "2025/10/produto/19347/6-7-8-1.jpg", list: 499.90, card: 289.90 },
  { id: "v-lottus", name: "Vara Rapala Lottus 6'0\" (1,82m) 10lb – Molinete", brand: "Rapala", cat: "varas", type: "Molinete", parts: 1, len: 1.82, img: "2024/04/produto/10741/1.jpg", card: 239.90 },
  { id: "v-nemesis", name: "Vara Okuma Nemesis 6'4\" (1,92m) 4-10lb – Carretilha (1 parte)", brand: "Okuma", cat: "varas", type: "Carretilha", parts: 1, len: 1.92, img: "2025/06/produto/16833/1.jpg", list: 399.90, card: 189.90 },
  { id: "v-snook-pro", name: "Vara Saint Snook Pro 6'3\" (1,91m) 16lb – Carretilha", brand: "Saint", cat: "varas", type: "Carretilha", parts: 1, len: 1.91, img: "2025/10/produto/19270/c16.jpg", card: 749.90 },
  { id: "v-hammer", name: "Vara Saint Hammer 7'0\" (2,13m) 30lb – Molinete, cabo inteiriço", brand: "Saint", cat: "varas", type: "Molinete", parts: 1, len: 2.13, img: "2025/10/produto/19747/m-cabo-inteiro-30lbs-7-0.jpg", card: 469.90 },
  { id: "v-stp-20", name: "Vara Saint STP 6'3\" (1,91m) 8-20lb – Molinete (1 parte)", brand: "Saint", cat: "varas", type: "Molinete", parts: 1, len: 1.91, img: "2026/09/produto/25923/6-3-20lbs.jpg", card: 409.90, tag: "Novidade" },
  { id: "v-black-widow", name: "Vara Pioneer Black Widow 6'3\" (1,90m) 8-14lb – Molinete PE 0.2-0.8", brand: "Pioneer", cat: "varas", type: "Molinete", parts: 1, len: 1.90, img: "2023/06/produto/8238/1.jpg", list: 879.90, card: 419.90 },
  { id: "v-stp-12c", name: "Vara Saint STP 6'3\" (1,91m) 5-12lb – Carretilha (1 parte)", brand: "Saint", cat: "varas", type: "Carretilha", parts: 1, len: 1.91, img: "2026/09/produto/25913/6-3-12lbs.jpg", card: 389.90, tag: "Novidade" },
  { id: "v-tuti-14", name: "Vara Artemis Tuti Especial II 7'0\" (2,13m) 5-20g 14lb – Molinete (2 partes)", brand: "Artemis", cat: "varas", type: "Molinete", parts: 2, len: 2.13, img: "2025/10/produto/19239/7-0-14-2.jpg", card: 369.90 },
  { id: "v-okinawa", name: "Vara Rapala Okinawa 6'4\" (1,93m) 6-12lb – Molinete", brand: "Rapala", cat: "varas", type: "Molinete", parts: 1, len: 1.93, img: "2025/10/produto/19463/1.jpg", list: 699.90, card: 319.90 },
  { id: "v-blast-20", name: "Vara Pioneer Blast 6'0\" (1,80m) 10-20lb – Carretilha (1 parte)", brand: "Pioneer", cat: "varas", type: "Carretilha", parts: 1, len: 1.80, img: "2025/10/produto/19232/6-0-20.jpg", list: 249.90, card: 109.90 },
  { id: "v-blast-17", name: "Vara Pioneer Blast 6'6\" (1,95m) 8-17lb – Carretilha (1 parte)", brand: "Pioneer", cat: "varas", type: "Carretilha", parts: 1, len: 1.95, img: "2025/10/produto/19234/6-6-17.jpg", list: 269.90, card: 109.90 },
  { id: "v-blast-12", name: "Vara Pioneer Blast 5'6\" (1,65m) 12lb – Carretilha (1 parte)", brand: "Pioneer", cat: "varas", type: "Carretilha", parts: 1, len: 1.65, img: "2025/10/produto/19231/5-6-12.jpg", list: 249.90, card: 109.90 },
  { id: "v-splus-20", name: "Vara Saint Plus STP 5'8\" (1,73m) 20lb – Carretilha", brand: "Saint", cat: "varas", type: "Carretilha", parts: 1, len: 1.73, img: "2022/12/produto/2420/5.jpg", list: 389.90, card: 299.90 },
  { id: "v-stp-14m", name: "Vara Saint Plus STP 6'3\" (1,90m) 6-14lb – Molinete (1 parte)", brand: "Saint", cat: "varas", type: "Molinete", parts: 1, len: 1.90, img: "2026/09/produto/25921/6-3-14lbs.jpg", card: 394.90 },

  /* Molinetes */
  { id: "m-safyre-1000", name: "Molinete Okuma Safyre SF-1000HA | 8 rol. 6.0:1 drag 5kg", brand: "Okuma", cat: "molinetes", type: "Água doce", img: "2026/06/produto/24935/5.jpg", list: 699.90, card: 629.90 },
  { id: "m-avenger-1000", name: "Molinete Okuma Avenger AV-1000B | 5 rol. 5.2:1 drag 5kg", brand: "Okuma", cat: "molinetes", type: "Ultra light", img: "2026/06/produto/24939/avenger-2500b-1.jpg", list: 459.90, card: 409.90 },
  { id: "m-avenger-5000", name: "Molinete Okuma Avenger AV-C5000B | 5 rol. 5.2:1 drag 9kg", brand: "Okuma", cat: "molinetes", type: "Água salgada", img: "2026/06/produto/24937/molinete-aveger-av-3000b-1.jpg", list: 529.90, card: 479.90 },
  { id: "m-salina-8000", name: "Molinete Okuma Salina SA-8000A | 5.4:1 drag 20kg, 7 rolamentos", brand: "Okuma", cat: "molinetes", type: "Água salgada", img: "2026/04/produto/22409/1.jpg", card: 1799.90 },
  { id: "m-revenger-8000", name: "Molinete Okuma Revenger RV-8000A | 1 rol. 4.4:1 drag 9kg", brand: "Okuma", cat: "molinetes", type: "Água salgada", img: "2026/03/produto/22104/01.jpg", card: 219.90 },
  { id: "m-revenger-3000", name: "Molinete Okuma Revenger RV-3000A | 1 rol. 5.0:1 drag 5kg", brand: "Okuma", cat: "molinetes", type: "Água doce", img: "2026/03/produto/22097/4.jpg", card: 139.90 },
  { id: "m-revenger-6000", name: "Molinete Okuma Revenger RV-6000A | 1 rol. 4.4:1 drag 9kg", brand: "Okuma", cat: "molinetes", type: "Água salgada", img: "2026/03/produto/22099/01.jpg", card: 179.90 },
  { id: "m-revenger-2000", name: "Molinete Okuma Revenger RV-C2000A | 1 rol. 4.8:1 drag 3kg", brand: "Okuma", cat: "molinetes", type: "Ultra light", img: "2026/03/produto/22093/5.jpg", card: 129.90 },
  { id: "m-safyre-5000", name: "Molinete Okuma Safyre SF-C5000XA | 8 rol. 6.2:1 drag 9kg", brand: "Okuma", cat: "molinetes", type: "Água salgada", img: "2025/10/produto/19355/c5000xa.jpg", card: 759.90 },

  /* Carretilhas */
  { id: "c-first-oc", name: "Carretilha Saint First OC | 7 rol. 8.1:1 drag 7kg", brand: "Saint", cat: "carretilhas", type: "Alta velocidade", img: "2026/09/produto/25744/1.jpg", card: 729.90, tag: "Novidade" },
  { id: "c-25anos", name: "Carretilha Saint 25 Anos | 8.1:1 6+1 rol. drag 5,5kg", brand: "Saint", cat: "carretilhas", type: "Alta velocidade", img: "2025/10/produto/19582/1.jpg", card: 909.90 },
  { id: "c-snook-pro", name: "Carretilha Saint Snook Pro | 7.6:1 6+1 rol. drag 4kg", brand: "Saint", cat: "carretilhas", type: "Perfil baixo", img: "2025/11/produto/20019/1.jpg", card: 729.90 },
  { id: "c-mizuchi", name: "Carretilha Daisen Mizuchi MZ 1000/1001HG | 9+2 rol. 6.3:1 drag 15kg", brand: "Daisen", cat: "carretilhas", type: "Perfil baixo", img: "2026/04/produto/22929/1.jpg", card: 2059.90 },

  /* Jigs */
  { id: "j-ubatuba-80", name: "Jumping Jig Cromer Ubatuba | Verde 80g", brand: "Cromer", cat: "jigs", type: "Jumping jigs", img: "2023/05/produto/7318/ubatuba-verde.jpg", card: 37.90 },
  { id: "j-calixto-45", name: "Jumping Jig Cromer Calixto | Roxo 45g", brand: "Cromer", cat: "jigs", type: "Jumping jigs", img: "2023/05/produto/7320/calixto-roxo.png", card: 27.90 },
  { id: "j-micro-ub-10", name: "Micro Jig Cromer Ubatuba | Verde 10g", brand: "Cromer", cat: "jigs", type: "Micro jigs", img: "2023/05/produto/7318/ubatuba-verde.jpg", card: 21.90 },
  { id: "j-micro-cal-10", name: "Micro Jig Cromer Calixto | Dourado 10g", brand: "Cromer", cat: "jigs", type: "Micro jigs", img: "2023/04/produto/6638/calixto-micro-dourado-total.jpg", card: 24.90 },
  { id: "j-micro-ub-20", name: "Micro Jig Cromer Ubatuba | Rosa 20g", brand: "Cromer", cat: "jigs", type: "Micro jigs", img: "2023/05/produto/7316/ubatuba-rosa.jpg", card: 23.90 },
  { id: "j-guanabara", name: "Jumping Jig Cromer Guanabara | Glow 500g", brand: "Cromer", cat: "jigs", type: "Jumping jigs", img: "2025/05/produto/16182/guanabara-glow-500-g.jpg", card: 249.90 },
  { id: "j-lula", name: "Jig Cromer Lula de Corrico | Cabeça Roxa 20g", brand: "Cromer", cat: "jigs", type: "Jumping jigs", img: "2024/11/produto/12855/capa-roxa.jpg", card: 41.90 },
  { id: "j-rio-12", name: "Micro Jig Cromer Rio | Rosa 12g", brand: "Cromer", cat: "jigs", type: "Micro jigs", img: "2023/05/produto/7836/rio-rosa.jpg", card: 21.90 },

  /* Linhas e acessórios */
  { id: "o-powerline", name: "Linha Multifilamento Powerline Stamina 4x Green 150m 0,35mm 55lb", brand: "Powerline", cat: "linhas", type: "Multifilamento", img: "2025/06/produto/16814/55lbs.jpg", card: 44.90 },
  { id: "o-snap", name: "Snap Mampituba Reforçado – 10 unidades", brand: "Mampituba", cat: "acessorios", type: "Snaps e girador", img: "2022/10/produto/400/1.jpg", card: 16.90 }
];

/* Vitrines da home e listas usadas nas páginas. */
UF.collections = {
  vitrine: ["r-stick", "r-shad", "r-minnow", "r-popper", "r-crank", "o-verty", "i-jointed-90", "i-elite-120"],
  ofertas: ["i-xrap-20", "i-bx-120", "i-xrap-15", "i-jointed-90", "v-okinawa", "v-black-widow", "v-nemesis", "v-blast-12"],
  maisVendidos: ["v-tuti-20", "o-snap", "m-revenger-3000", "v-hammer", "j-micro-ub-20", "o-powerline", "c-snook-pro", "v-blast-17"],
  molinetes: ["m-safyre-1000", "m-avenger-1000", "m-avenger-5000", "m-salina-8000", "m-revenger-8000", "m-revenger-3000", "m-revenger-6000", "m-revenger-2000"],
  lancamentos: ["v-all-bass", "c-first-oc", "v-stp-20", "v-stp-12c", "c-25anos", "c-mizuchi", "v-stp-14m"],
  jigs: ["j-ubatuba-80", "j-calixto-45", "j-micro-ub-10", "j-micro-cal-10", "j-micro-ub-20", "j-guanabara", "j-lula", "j-rio-12"]
};

UF.brands = ["Rapala", "Okuma", "Saint", "Pioneer", "Cromer", "Daisen", "Artemis", "Albatroz", "Crown", "Powerline"];

/* Fotos do Instagram da loja (seção "Siga a Rassi"). */
UF.instagram = [
  "assets/img/rassi/fachada.jpg",
  "assets/img/rassi/isca-stick-verde-rosa.jpg",
  "assets/img/rassi/isca-minnow-prata-laranja.jpg",
  "assets/img/rassi/isca-shad-verde-limao.jpg",
  "assets/img/rassi/isca-popper-vermelho-dourado.jpg",
  "assets/img/rassi/isca-crank-sardinha.jpg"
];

/* "Monte seu kit" por espécie (pesca.html).
   groups: o que recomendar, com a dica de equipamento e as regras para achar os produtos do catálogo.
   Uma regra casa por categoria e, se tiver, por tipo. Além das regras, entram os produtos marcados
   no painel com "Indicado para" esta espécie (campo species). Textos de orientação geral: a loja
   pode ajustar à vontade. */
UF.species = [
  { slug: "tucunare", name: "Tucunaré", img: "assets/img/rassi/isca-stick-verde-rosa.jpg",
    where: "Rios e represas", short: "Ataque explosivo na superfície e briga forte.",
    desc: "O tucunaré ataca a isca com violência, principalmente na superfície, perto de galhadas e pedras. Pede equipamento firme e arremesso preciso.",
    groups: [
      { title: "Vara", tip: "Vara de carretilha de 6'0\" a 6'3\", de 14 a 20 lb, ação rápida.", rules: [{ cat: "varas", types: ["Carretilha"] }] },
      { title: "Carretilha", tip: "Perfil baixo com freio de 4 a 7 kg e recolhimento rápido.", rules: [{ cat: "carretilhas" }] },
      { title: "Linha", tip: "Multifilamento de 20 a 30 lb, com líder de fluorcarbono.", rules: [{ cat: "linhas" }] },
      { title: "Iscas", tip: "Stick, hélice e popper na superfície; shad e minnow na meia água.", rules: [{ cat: "iscas", types: ["Superfície", "Meia água"] }] },
      { title: "Acessórios", tip: "Snap reforçado para trocar de isca rápido.", rules: [{ cat: "acessorios" }] }
    ] },
  { slug: "traira", name: "Traíra", img: "assets/img/rassi/isca-popper-vermelho-dourado.jpg",
    where: "Lagoas, brejos e margens com vegetação", short: "Fisgada na superfície, no meio do mato.",
    desc: "A traíra fica escondida na vegetação e ataca iscas barulhentas na superfície. Dentes afiados: use líder e garatéias firmes.",
    groups: [
      { title: "Vara", tip: "Vara de carretilha de 5'6\" a 6'3\", de 12 a 20 lb.", rules: [{ cat: "varas", types: ["Carretilha"] }] },
      { title: "Carretilha", tip: "Perfil baixo, freio de 4 a 6 kg.", rules: [{ cat: "carretilhas" }] },
      { title: "Linha", tip: "Multifilamento de 20 a 30 lb e líder de aço ou fluorcarbono grosso.", rules: [{ cat: "linhas" }] },
      { title: "Iscas", tip: "Popper, stick e iscas de hélice, de 7 a 12 cm.", rules: [{ cat: "iscas", types: ["Superfície"] }] },
      { title: "Acessórios", tip: "Snap reforçado e alicate de contenção.", rules: [{ cat: "acessorios" }] }
    ] },
  { slug: "tilapia", name: "Tilápia", img: "assets/img/rassi/fachada.jpg",
    where: "Pesqueiros, represas e lagos", short: "Pesca leve, ótima para começar e levar a família.",
    desc: "A tilápia é a estrela dos pesqueiros. Equipamento leve deixa a pesca mais divertida e sensível para sentir a beliscada.",
    groups: [
      { title: "Vara", tip: "Vara de molinete leve, de 1,80 a 2,10 m, de 6 a 14 lb.", rules: [{ cat: "varas", types: ["Molinete"] }] },
      { title: "Molinete", tip: "Molinete 1000 a 3000, ultra light ou água doce.", rules: [{ cat: "molinetes", types: ["Ultra light", "Água doce"] }] },
      { title: "Linha", tip: "Multifilamento fino ou monofilamento de 0,20 a 0,30 mm.", rules: [{ cat: "linhas" }] },
      { title: "Acessórios", tip: "Snap pequeno, girador e anzóis de tilápia.", rules: [{ cat: "acessorios" }] }
    ] },
  { slug: "dourado", name: "Dourado", img: "assets/img/rassi/isca-minnow-prata-laranja.jpg",
    where: "Rios com correnteza", short: "Saltos e corridas fortes, o rei do rio.",
    desc: "O dourado vive na correnteza e dá saltos na briga. Pede iscas de meia água maiores, freio confiável e linha resistente.",
    groups: [
      { title: "Vara", tip: "Vara de 6'0\" a 7'0\", de 17 a 30 lb, para molinete ou carretilha.", rules: [{ cat: "varas" }] },
      { title: "Molinete ou carretilha", tip: "Molinete 3000 a 4000 ou carretilha com freio de 6 kg ou mais.", rules: [{ cat: "molinetes", types: ["Água doce"] }, { cat: "carretilhas" }] },
      { title: "Linha", tip: "Multifilamento de 30 a 40 lb.", rules: [{ cat: "linhas" }] },
      { title: "Iscas", tip: "Minnows e shads de meia água de 10 a 14 cm.", rules: [{ cat: "iscas", types: ["Meia água"] }] }
    ] },
  { slug: "robalo", name: "Robalo", img: "assets/img/rassi/isca-shad-verde-limao.jpg",
    where: "Estuários, mangues e costeiras", short: "Pesca no litoral, entre pedras e mangue.",
    desc: "O robalo caça em estuários e costeiras. Iscas de meia água e micro jigs funcionam bem; o equipamento precisa aguentar a água salgada.",
    groups: [
      { title: "Vara", tip: "Vara de 6'0\" a 7'0\", de 12 a 25 lb.", rules: [{ cat: "varas" }] },
      { title: "Molinete", tip: "Molinete 3000 a 5000 para água salgada.", rules: [{ cat: "molinetes", types: ["Água salgada"] }] },
      { title: "Linha", tip: "Multifilamento de 20 a 30 lb com líder de fluorcarbono.", rules: [{ cat: "linhas" }] },
      { title: "Iscas e jigs", tip: "Minnows de meia água e micro jigs de 10 a 20 g.", rules: [{ cat: "iscas", types: ["Meia água"] }, { cat: "jigs", types: ["Micro jigs"] }] }
    ] },
  { slug: "oceanica", name: "Pesca embarcada no mar", img: "assets/img/rassi/isca-crank-sardinha.jpg",
    where: "Mar aberto, de barco", short: "Jumping jig para olho-de-boi, anchova e cia.",
    desc: "Na pesca embarcada o jig trabalha na coluna d'água. Equipamento robusto, molinete grande e linha resistente fazem a diferença.",
    groups: [
      { title: "Vara", tip: "Vara de jigging ou de molinete pesada, de 20 a 50 lb.", rules: [{ cat: "varas", types: ["Molinete"] }] },
      { title: "Molinete", tip: "Molinete 5000 a 8000 para água salgada, freio de 9 kg ou mais.", rules: [{ cat: "molinetes", types: ["Água salgada"] }] },
      { title: "Linha", tip: "Multifilamento de 40 a 65 lb.", rules: [{ cat: "linhas" }] },
      { title: "Jigs", tip: "Jumping jigs de 45 a 200 g, conforme a profundidade.", rules: [{ cat: "jigs", types: ["Jumping jigs"] }] }
    ] }
];
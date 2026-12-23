/* "Monte seu kit" por espécie (pesca.html e pesca.html?especie=tucunare).
   Sem espécie: grade com as pescarias. Com espécie: o equipamento indicado em grupos (vara,
   molinete/carretilha, linha, iscas...), cada um com os produtos do catálogo que combinam, e um
   kit sugerido (o primeiro disponível de cada grupo) que vai inteiro para o carrinho.
   Um produto entra num grupo pelas regras de UF.species (categoria e tipo) ou por ter sido marcado
   no painel com "Indicado para" esta espécie. */
window.UF = window.UF || {};

UF.speciesTiles = function (list) {
  const { esc, img } = UF.fmt;
  return list.map((s) => `
    <a class="sp-tile" href="pesca.html?especie=${s.slug}">
      <span class="sp-tile-media"><img src="${img(s.img, 400)}" alt="" loading="lazy"></span>
      <span class="sp-tile-body"><strong>${esc(s.name)}</strong><small>${esc(s.where)}</small><span>${esc(s.short)}</span></span>
    </a>`).join("");
};

UF.initSpecies = function () {
  const $ = (s, r = document) => r.querySelector(s);
  const { brl, pix, esc, img, productUrl } = UF.fmt;
  const icon = UF.icon;
  const box = $("[data-species]");
  const list = UF.species || [];
  const slug = new URLSearchParams(location.search).get("especie");
  const s = list.find((x) => x.slug === slug);

  if (!s) {
    box.innerHTML = `
      <header class="cat-hero"><div><h1>Monte seu kit</h1><p>Escolha o peixe que você vai pescar e veja o equipamento indicado, com os produtos da loja.</p></div></header>
      <div class="sp-grid">${UF.speciesTiles(list)}</div>
      <p class="sp-note">${icon("support")} Ficou em dúvida? <a href="#" data-wa="Olá! Quero ajuda para montar um kit de pesca.">Chame a loja no WhatsApp</a> que a gente monta com você.</p>`;
    return;
  }

  document.title = `Kit para ${s.name} · Rassi Pesca`;
  $("[data-sp-crumbs]").innerHTML = `<a href="index.html">Início</a>${icon("chev-right")}<a href="pesca.html">Monte seu kit</a>${icon("chev-right")}<span aria-current="page">${esc(s.name)}</span>`;

  const ruleOk = (p, r) => r.cat === p.cat && (!r.types || r.types.includes(p.type));
  const tagged = (p) => Array.isArray(p.species) && p.species.includes(s.slug);
  const score = (p) => (p.out ? 1e6 : 0) + (p.featured ? -1000 : 0) + p.card; // disponíveis e destaques primeiro, depois o mais barato
  const used = new Set();
  const groups = s.groups.map((g, gi) => {
    const items = UF.products
      .filter((p) => !(p.kitItems && p.kitItems.length) && (g.rules.some((r) => ruleOk(p, r)) || (tagged(p) && g.rules.some((r) => r.cat === p.cat))))
      .sort((a, b) => score(a) - score(b));
    items.forEach((p) => used.add(p.id));
    return { ...g, key: `sp-${s.slug}-${gi}`, items };
  });
  // Marcados no painel que não caem em nenhum grupo (ex.: um acessório em pesca de tilápia)
  const extra = UF.products.filter((p) => tagged(p) && !used.has(p.id));
  if (extra.length) groups.push({ title: "Também indicado", tip: "Escolhidos pela loja para esta pescaria.", key: `sp-${s.slug}-extra`, items: extra });

  const picks = groups.map((g) => g.items.find((p) => !p.out && !(UF.variants.of(p).length > 1))).filter(Boolean);
  const total = picks.reduce((t, p) => t + pix(p.card, p), 0);
  groups.forEach((g) => { UF.collections[g.key] = g.items.slice(0, 12).map((p) => p.id); });

  box.innerHTML = `
    <header class="sp-hero">
      <div class="sp-hero-media"><img src="${img(s.img, 600)}" alt=""></div>
      <div>
        <span class="section-kicker">${esc(s.where)}</span>
        <h1>Kit para ${esc(s.name)}</h1>
        <p>${esc(s.desc)}</p>
        <ul class="sp-checklist">${s.groups.map((g) => `<li>${icon("check")}<span><strong>${esc(g.title)}:</strong> ${esc(g.tip)}</span></li>`).join("")}</ul>
      </div>
    </header>
    ${picks.length ? `
    <section class="sp-suggest" aria-labelledby="sp-suggest-title">
      <div>
        <h2 id="sp-suggest-title">${icon("bag")} Kit sugerido para ${esc(s.name)}</h2>
        <p>Uma opção de cada item, para começar. Você pode trocar qualquer um pelos outros produtos abaixo.</p>
      </div>
      <ul class="sp-picks">${picks.map((p) => `<li><a href="${productUrl(p.id)}"><img src="${img(p.img, 120)}" alt=""><span>${esc(p.name.split("|")[0].trim())}</span></a><strong>${brl(pix(p.card, p))}</strong></li>`).join("")}</ul>
      <div class="sp-suggest-foot">
        <div><small>Total no PIX</small><strong>${brl(total)}</strong></div>
        <button class="btn btn--primary" type="button" data-sp-add>${icon("bag")} Colocar o kit no carrinho</button>
      </div>
    </section>` : ""}
    ${groups.map((g) => `
      <section class="section sp-group">
        <div class="section-head">
          <div><span class="section-kicker">${esc(g.tip)}</span><h2 class="section-title">${esc(g.title)}</h2></div>
        </div>
        ${g.items.length ? `<div class="rail" data-rail="${g.key}"></div>` : `<p class="sp-empty">Ainda não temos este item no site. <a href="#" data-wa="Olá! Procuro ${esc(g.title.toLowerCase())} para pescar ${esc(s.name.toLowerCase())}.">Pergunte na loja</a>.</p>`}
      </section>`).join("")}
    <h2 class="section-title sp-others-title">Outras pescarias</h2>
    <div class="sp-grid sp-grid--small">${UF.speciesTiles(list.filter((x) => x.slug !== s.slug))}</div>`;

  const add = $("[data-sp-add]");
  if (add) add.addEventListener("click", () => {
    picks.forEach((p) => UF.addToCart(p.id, 1));
    UF.toast(`${icon("check")}<span><strong>Kit no carrinho</strong><br>${picks.length} itens para ${esc(s.name)}.</span><button type="button" data-cart-open>Ver carrinho</button>`);
  });
};

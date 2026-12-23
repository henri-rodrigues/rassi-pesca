/* Área da loja (painel.html): cadastrar, editar, pôr em promoção, marcar esgotado e excluir produtos.
   Salva com UF.catalog (catalog.js). Fotos enviadas são reduzidas para no máximo 900 px (JPEG).
   Modo Supabase: pede login (e-mail e senha) de alguém da tabela staff; fotos vão para o Storage.
   Modo demonstração: sem login, tudo fica no navegador.
   Atalhos: painel.html?novo=1 abre o cadastro; painel.html?editar=<id> abre a edição. */
window.UF = window.UF || {};

UF.initAdmin = function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { brl, pix, pixPct, pctLabel, installments, discount, img, esc, productUrl, isPhoto } = UF.fmt;
  const P = UF.promo;
  const icon = UF.icon;
  const C = UF.catalog;
  const S = UF.STORE;
  const MAX_PHOTOS = 4;
  const byId = (id) => UF.products.find((p) => p.id === id);
  const catName = (slug) => (UF.categories.find((c) => c.slug === slug) || {}).name || slug;
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const parseMoney = (s) => {
    let t = String(s || "").trim().replace(/[^\d,.]/g, "");
    if (!t) return NaN;
    if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
    return Math.round(parseFloat(t) * 100) / 100;
  };
  // Desconto no PIX digitado no painel: "5", "7,5" ou "10%". Vazio = NaN (usa o padrão da loja).
  const parsePct = (s) => { const t = String(s || "").replace("%", "").replace(",", ".").trim(); return t === "" ? NaN : Math.round(parseFloat(t) * 10) / 10; };
  // ISO -> valor do campo datetime-local (hora local)
  const toLocalInput = (iso) => { const d = new Date(iso); if (isNaN(d)) return ""; const z = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`; };
  const dateBR = (iso) => new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  const money = (v) => (v ? v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "");
  const NO_PHOTO = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#f0eadf"/><path d="M110 200c23-37 58-55 95-55 32 0 60 16 75 33l25-23v90l-25-23c-15 17-43 33-75 33-37 0-72-18-95-55z" fill="none" stroke="#c9c9ce" stroke-width="10" stroke-linejoin="round"/><text x="200" y="320" font-family="sans-serif" font-size="26" fill="#8d8d94" text-anchor="middle">Adicione uma foto</text></svg>');

  /* ---------- Filtros e selects ---------- */
  const listBox = $("[data-admin-list]");
  const q = $("[data-admin-q]");
  const fCat = $("[data-admin-cat]");
  const fShow = $("[data-admin-show]");
  const catOptions = UF.categories.map((c) => `<option value="${c.slug}">${esc(c.name)}</option>`).join("");
  fCat.insertAdjacentHTML("beforeend", catOptions);
  $("[data-cat-select]").innerHTML = catOptions;

  const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  function filtered() {
    const term = norm(q.value.trim());
    return UF.products.filter((p) => {
      if (fCat.value && p.cat !== fCat.value) return false;
      if (fShow.value === "promo" && !(p.list > p.card)) return false;
      if (fShow.value === "out" && !p.out) return false;
      if (fShow.value === "mine" && !C.isCustom(p.id)) return false;
      return !term || norm(`${p.name} ${p.brand} ${p.id}`).includes(term);
    });
  }

  /* ---------- Resumo e lista ---------- */
  function renderStats() {
    const all = UF.products;
    const stats = [
      ["Produtos no site", all.length, "grid"],
      ["Em promoção", all.filter((p) => p.list > p.card).length, "bolt"],
      ["Esgotados", all.filter((p) => p.out).length, "clock"],
      ["Cadastrados no painel", all.filter((p) => C.isCustom(p.id)).length, "plus"]
    ];
    $("[data-admin-stats]").innerHTML = stats.map(([label, n, ic]) => `<div class="astat"><span class="astat-icon">${icon(ic)}</span><strong>${n}</strong><span>${label}</span></div>`).join("");
  }

  function chipsHTML(p) {
    const off = discount(p);
    let out = "";
    if (off) out += `<span class="achip achip--promo">Promoção -${off}%</span>`;
    if (off && P.ended(p)) out += `<span class="achip achip--ended">Promoção encerrada</span>`;
    else if (off && P.end(p)) out += `<span class="achip">Até ${dateBR(p.promoEnd)}</span>`;
    else if (off && P.left(p) !== null) out += `<span class="achip">Restam ${P.left(p)} na oferta</span>`;
    if (p.tag === "Novidade") out += `<span class="achip achip--new">Novidade</span>`;
    if (p.tag === "Vitrine") out += `<span class="achip">Na vitrine</span>`;
    if (p.featured) out += `<span class="achip">Destaque</span>`;
    if (C.isCustom(p.id)) out += `<span class="achip achip--mine">Novo</span>`;
    else if (C.isEdited(p.id)) out += `<span class="achip achip--mine">Editado</span>`;
    return out;
  }

  function rowHTML(p) {
    return `<article class="arow${p.out ? " is-out" : ""}">
      <span class="arow-media${isPhoto(p) ? " is-photo" : ""}"><img src="${img(p.img, 160)}" alt="" loading="lazy"></span>
      <div class="arow-main">
        <strong>${esc(p.name)}</strong>
        <small>${esc(p.brand || "")} · ${esc(catName(p.cat))} · Cód. ${esc(p.id.toUpperCase())}</small>
        <span class="arow-chips">${chipsHTML(p)}</span>
      </div>
      <div class="arow-price">${p.list ? `<s>${brl(p.list)}</s>` : ""}<strong>${brl(p.card)}</strong><small>${brl(pix(p.card, p))} no PIX</small></div>
      <label class="switch switch--sm"><input type="checkbox" data-stock="${esc(p.id)}"${p.out ? "" : " checked"}><span class="switch-ui"></span><span class="arow-stock">${p.out ? "Esgotado" : "Em estoque"}</span></label>
      <div class="arow-actions">
        <a class="btn btn--ghost btn--sm" href="${productUrl(p.id)}">Ver no site</a>
        <button class="btn btn--dark btn--sm" type="button" data-edit="${esc(p.id)}">Editar</button>
      </div>
    </article>`;
  }

  function renderList() {
    const items = filtered();
    listBox.innerHTML = items.length
      ? `<p class="admin-count"><strong>${items.length}</strong> ${items.length === 1 ? "produto" : "produtos"}</p>${items.map(rowHTML).join("")}`
      : `<div class="admin-empty">${icon("search")}<p><strong>Nenhum produto encontrado.</strong><br>Mude a busca ou cadastre um produto novo.</p></div>`;
  }

  function refresh() { renderStats(); renderList(); }

  [q, fCat, fShow].forEach((el) => el.addEventListener("input", renderList));

  listBox.addEventListener("change", async (e) => {
    const id = e.target.dataset.stock;
    if (!id) return;
    const box = e.target;
    const p = clone(byId(id));
    if (box.checked) delete p.out; else p.out = true;
    box.disabled = true;
    const res = await C.save(p);
    box.disabled = false;
    if (!res.ok) { box.checked = !box.checked; return UF.toast(`<span><strong>Não foi possível salvar.</strong><br>${esc(res.error || "")}</span>`); }
    refresh();
    UF.toast(`${icon("check")}<span><strong>${p.out ? "Marcado como esgotado" : "De volta ao estoque"}</strong><br>${esc(p.name.slice(0, 48))}</span>`);
  });
  listBox.addEventListener("click", (e) => {
    const b = e.target.closest("[data-edit]");
    if (b) openEditor(b.dataset.edit);
  });

  /* ---------- Editor ---------- */
  const dlg = $("#admin-editor");
  const form = $("[data-admin-form]");
  const F = (name) => form.elements[name];
  const errBox = $("[data-editor-error]");
  const preview = $("[data-preview]");
  preview.inert = true;
  let photos = [];
  let editingId = null;
  let variants = [];  // [{ name, photo (índice da foto ou null), out }]
  let kitItems = [];  // ids dos produtos do kit
  const MAX_VARIANTS = 12, MAX_KIT = 6;
  const shortName = (n) => String(n || "").split("|")[0].trim();
  $("[data-species-box]").innerHTML = (UF.species || []).map((s) => `<label><input type="checkbox" name="species" value="${s.slug}"><span>${esc(s.name)}</span></label>`).join("");

  function fillDatalists() {
    const brands = [...new Set(UF.products.map((p) => p.brand).filter(Boolean))].sort();
    $("#admin-brands").innerHTML = brands.map((b) => `<option value="${esc(b)}">`).join("");
    const cat = UF.categories.find((c) => c.slug === F("cat").value);
    const types = [...new Set([...(cat ? cat.subs : []), ...UF.products.filter((p) => p.cat === F("cat").value).map((p) => p.type)].filter(Boolean))];
    $("#admin-types").innerHTML = types.map((t) => `<option value="${esc(t)}">`).join("");
    $("#admin-products").innerHTML = UF.products.filter((p) => p.id !== editingId && !(p.kitItems && p.kitItems.length))
      .map((p) => `<option value="${esc(shortName(p.name))} · ${esc(p.id.toUpperCase())}">`).join("");
  }

  function updateDependent() {
    const sale = F("onSale").checked;
    $("[data-promo-field]").hidden = !sale;
    $("[data-promo-limit]").hidden = !sale;
    const lim = form.querySelector("[name=limit]:checked").value;
    $("[data-limit-time]").hidden = lim !== "time";
    $("[data-limit-qty]").hidden = lim !== "qty";
    F("promoEnd").min = toLocalInput(new Date().toISOString());
    $("[data-price-label]").textContent = sale ? "Preço normal (de) *" : "Preço (cartão) *";
    $("[data-rod-fields]").hidden = F("cat").value !== "varas";
    // Kit: o preço "de" é a soma dos itens, então a promoção manual fica escondida
    const isKit = F("isKit").checked;
    $("[data-kit-box]").hidden = !isKit;
    const saleSwitch = F("onSale").closest(".switch");
    saleSwitch.hidden = isKit;
    if (isKit && F("onSale").checked) { F("onSale").checked = false; $("[data-promo-field]").hidden = true; $("[data-promo-limit]").hidden = true; $("[data-price-label]").textContent = "Preço do kit (cartão) *"; }
    else if (isKit) $("[data-price-label]").textContent = "Preço do kit (cartão) *";
    fillDatalists();
  }

  function draft() {
    const price = parseMoney(F("price").value);
    const promo = parseMoney(F("promo").value);
    const sale = F("onSale").checked && promo > 0 && price > 0 && promo < price;
    const p = {
      id: editingId || "previa",
      name: F("name").value.trim(),
      brand: F("brand").value.trim() || S.name,
      cat: F("cat").value,
      type: F("type").value.trim(),
      img: photos[0] || "",
      imgs: photos.length > 1 ? photos.slice() : null,
      card: sale ? promo : price > 0 ? price : 0,
      list: sale ? price : null,
      tag: F("tag").value,
      featured: F("featured").checked,
      out: !F("inStock").checked,
      desc: F("desc").value.trim()
    };
    const pct = parsePct(F("pix").value);
    if (pct >= 0 && pct <= 90) p.pix = pct; // 0 também vale: produto sem desconto no PIX
    // Limite da promoção (só vale com o produto em promoção)
    const lim = form.querySelector("[name=limit]:checked").value;
    if (sale && lim === "time" && F("promoEnd").value) { const d = new Date(F("promoEnd").value); if (!isNaN(d)) p.promoEnd = d.toISOString(); }
    if (sale && lim === "qty" && F("promoQty").value !== "") { const q = parseInt(F("promoQty").value, 10); if (q >= 0) p.promoQty = q; }
    if (p.cat === "varas") {
      p.len = parseMoney(F("len").value) || null;
      p.parts = parseInt(F("parts").value, 10) || null;
    }
    const vs = variants.filter((v) => v.name.trim());
    if (vs.length) {
      p.variantLabel = F("variantLabel").value;
      p.variants = vs.map((v) => ({ name: v.name.trim(), ...(Number.isInteger(v.photo) && photos[v.photo] ? { photo: v.photo } : {}), ...(v.out ? { out: true } : {}) }));
    }
    if (F("isKit").checked && kitItems.length) p.kitItems = kitItems.slice();
    const sp = $$("[name=species]:checked", form).map((c) => c.value);
    if (sp.length) p.species = sp;
    Object.keys(p).forEach((k) => { if (p[k] === "" || p[k] === null || p[k] === false) delete p[k]; });
    return p;
  }

  function renderPreview() {
    const p = draft();
    p.name = p.name || "Nome do produto";
    p.img = p.img || NO_PHOTO;
    preview.innerHTML = UF.cardHTML(p);
    const price = parseMoney(F("price").value);
    const promo = parseMoney(F("promo").value);
    const calc = $("[data-calc]");
    if (!(price > 0)) { calc.innerHTML = ""; return; }
    if (F("onSale").checked) {
      if (!(promo > 0)) { calc.innerHTML = "Informe o preço promocional."; return; }
      if (promo >= price) { calc.innerHTML = `<span class="is-bad">O preço promocional precisa ser menor que ${brl(price)}.</span>`; return; }
    }
    const i = installments(p.card);
    calc.innerHTML = `${p.list ? `<strong>${discount(p)}% de desconto</strong> · ` : ""}No PIX: <strong>${brl(pix(p.card, p))}</strong> (${pctLabel(pixPct(p))}% OFF) · no cartão: até ${i.n}x de ${brl(i.v)}`;
  }

  function renderPhotos() {
    $("[data-photos]").innerHTML = photos.map((src, i) => `
      <div class="aphoto${i ? "" : " is-main"}">
        <img src="${img(src, 200)}" alt="Foto ${i + 1}">
        ${i ? "" : `<span class="aphoto-main">Principal</span>`}
        <div class="aphoto-actions">
          ${i ? `<button type="button" data-photo-main="${i}" aria-label="Usar como foto principal" title="Usar como principal">${icon("star")}</button>` : ""}
          <button type="button" data-photo-del="${i}" aria-label="Remover foto ${i + 1}" title="Remover">${icon("x")}</button>
        </div>
      </div>`).join("")
      + (photos.length < MAX_PHOTOS ? `<label class="aphoto-add">${icon("plus")}<span>Adicionar foto</span><small>ou arraste aqui</small><input type="file" accept="image/*" multiple hidden data-photo-file></label>` : "");
    renderVariants();
    renderPreview();
  }

  /* ---------- Variações ---------- */
  function renderVariants() {
    const box = $("[data-variants]");
    box.innerHTML = variants.map((v, i) => `
      <div class="avar" data-var-row="${i}">
        <input aria-label="Nome da variação ${i + 1}" placeholder="Ex.: Verde e rosa" maxlength="60" value="${esc(v.name)}" data-var-name>
        <select aria-label="Foto da variação ${i + 1}" data-var-photo>
          <option value="">Sem foto</option>
          ${photos.map((_, k) => `<option value="${k}"${v.photo === k ? " selected" : ""}>Foto ${k + 1}${k ? "" : " (principal)"}</option>`).join("")}
        </select>
        <label class="avar-stock"><input type="checkbox" data-var-stock${v.out ? "" : " checked"}> Disponível</label>
        <button type="button" class="icon-btn" aria-label="Remover variação ${i + 1}" data-var-del>${icon("trash")}</button>
      </div>`).join("");
    $("[data-variant-add]").hidden = variants.length >= MAX_VARIANTS;
    $(".admin-var-label").hidden = !variants.length;
  }
  const varBox = $("[data-variants]");
  varBox.addEventListener("input", (e) => {
    const row = e.target.closest("[data-var-row]"); if (!row) return;
    const v = variants[+row.dataset.varRow];
    if (e.target.matches("[data-var-name]")) v.name = e.target.value;
    if (e.target.matches("[data-var-photo]")) v.photo = e.target.value === "" ? null : +e.target.value;
    if (e.target.matches("[data-var-stock]")) v.out = !e.target.checked;
  });
  varBox.addEventListener("change", () => renderPreview());
  varBox.addEventListener("click", (e) => {
    const del = e.target.closest("[data-var-del]"); if (!del) return;
    variants.splice(+del.closest("[data-var-row]").dataset.varRow, 1);
    renderVariants(); renderPreview();
  });
  $("[data-variant-add]").addEventListener("click", () => {
    variants.push({ name: "", photo: null, out: false });
    renderVariants();
    const inputs = $$("[data-var-name]", varBox); inputs[inputs.length - 1].focus();
  });

  /* ---------- Kit ---------- */
  function renderKit() {
    const items = kitItems.map(byId).filter(Boolean);
    $("[data-kit-items]").innerHTML = items.length
      ? items.map((x) => `<div class="akit-item"><img src="${img(x.img, 100)}" alt=""><span>${esc(shortName(x.name))}<small>${esc(x.id.toUpperCase())} · ${brl(x.card)}${x.out ? " · esgotado" : ""}</small></span><button type="button" class="icon-btn" aria-label="Tirar ${esc(shortName(x.name))} do kit" data-kit-del="${esc(x.id)}">${icon("x")}</button></div>`).join("")
      : `<p class="admin-hint">Inclua pelo menos 2 produtos.</p>`;
    const sum = items.reduce((s, x) => s + x.card, 0);
    const price = parseMoney(F("price").value);
    const calc = $("[data-kit-calc]");
    if (!items.length) { calc.innerHTML = ""; return; }
    calc.innerHTML = `Separados: <strong>${brl(sum)}</strong>` + (price > 0
      ? price < sum ? ` · no kit: <strong>${brl(price)}</strong> · economia de <strong>${brl(sum - price)}</strong> (${Math.round((1 - price / sum) * 100)}%)` : ` · <span class="is-bad">o preço do kit precisa ser menor que ${brl(sum)}</span>`
      : ` · defina o preço do kit em "Preço"`);
  }
  function addKitItem() {
    const input = $("[data-kit-search]");
    const val = input.value.trim();
    if (!val) return;
    const code = (val.match(/·\s*([\w-]+)\s*$/) || [])[1];
    const low = val.toLowerCase();
    const p = (code && byId(code.toLowerCase())) || byId(low) || UF.products.find((x) => shortName(x.name).toLowerCase() === low) || UF.products.find((x) => x.name.toLowerCase().includes(low));
    if (!p || p.id === editingId) { input.focus(); return UF.toast(`<span><strong>Produto não encontrado.</strong><br>Escolha um da lista que aparece ao digitar.</span>`); }
    if (p.kitItems && p.kitItems.length) return UF.toast(`<span>Um kit não pode ter outro kit dentro.</span>`);
    if (kitItems.includes(p.id)) return UF.toast(`<span>Esse produto já está no kit.</span>`);
    if (kitItems.length >= MAX_KIT) return UF.toast(`<span>Máximo de ${MAX_KIT} produtos por kit.</span>`);
    kitItems.push(p.id); input.value = ""; renderKit(); renderPreview();
  }
  $("[data-kit-add]").addEventListener("click", addKitItem);
  $("[data-kit-search]").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addKitItem(); } });
  $("[data-kit-search]").addEventListener("change", addKitItem);
  $("[data-kit-items]").addEventListener("click", (e) => {
    const del = e.target.closest("[data-kit-del]"); if (!del) return;
    kitItems = kitItems.filter((x) => x !== del.dataset.kitDel); renderKit(); renderPreview();
  });

  function readPhoto(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => {
        const scale = Math.min(1, 900 / Math.max(im.naturalWidth, im.naturalHeight));
        const w = Math.round(im.naturalWidth * scale), h = Math.round(im.naturalHeight * scale);
        const cv = document.createElement("canvas");
        cv.width = w; cv.height = h;
        const ctx = cv.getContext("2d");
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h);
        ctx.drawImage(im, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve(cv.toDataURL("image/jpeg", 0.82));
      };
      im.onerror = () => { URL.revokeObjectURL(url); reject(new Error("imagem inválida")); };
      im.src = url;
    });
  }

  async function addFiles(files) {
    const list = [...files].filter((f) => f.type.startsWith("image/")).slice(0, MAX_PHOTOS - photos.length);
    for (const f of list) {
      try { photos.push(await readPhoto(f)); } catch { UF.toast(`<span><strong>Não consegui abrir "${esc(f.name)}".</strong><br>Use uma foto JPG ou PNG.</span>`); }
    }
    renderPhotos();
  }

  const photoBox = $("[data-photos]");
  photoBox.addEventListener("change", (e) => { if (e.target.matches("[data-photo-file]")) addFiles(e.target.files); });
  photoBox.addEventListener("click", (e) => {
    const del = e.target.closest("[data-photo-del]");
    const main = e.target.closest("[data-photo-main]");
    if (del) {
      const d = +del.dataset.photoDel;
      photos.splice(d, 1);
      variants.forEach((v) => { if (v.photo === d) v.photo = null; else if (v.photo > d) v.photo -= 1; });
      renderPhotos();
    }
    if (main) {
      const m = +main.dataset.photoMain;
      const [p] = photos.splice(m, 1); photos.unshift(p);
      variants.forEach((v) => { if (v.photo === m) v.photo = 0; else if (Number.isInteger(v.photo) && v.photo < m) v.photo += 1; });
      renderPhotos();
    }
  });
  photoBox.addEventListener("dragover", (e) => { e.preventDefault(); photoBox.classList.add("is-drag"); });
  photoBox.addEventListener("dragleave", () => photoBox.classList.remove("is-drag"));
  photoBox.addEventListener("drop", (e) => { e.preventDefault(); photoBox.classList.remove("is-drag"); addFiles(e.dataTransfer.files); });
  $("[data-photo-url-add]").addEventListener("click", () => {
    const input = $("[data-photo-url]");
    const url = input.value.trim();
    if (!/^https?:\/\/\S+$/i.test(url)) { input.focus(); return UF.toast(`<span><strong>Link inválido.</strong><br>Cole um link que comece com https://</span>`); }
    if (photos.length >= MAX_PHOTOS) return UF.toast(`<span>Máximo de ${MAX_PHOTOS} fotos.</span>`);
    photos.push(url); input.value = ""; renderPhotos();
  });

  function showError(msg) { errBox.textContent = msg; errBox.hidden = !msg; if (msg) errBox.scrollIntoView({ block: "nearest" }); }

  function openEditor(id) {
    const p = id ? byId(id) : null;
    editingId = p ? p.id : null;
    form.reset();
    showError("");
    $("[data-editor-title]").textContent = p ? "Editar produto" : "Novo produto";
    $("[data-editor-delete]").hidden = !p;
    photos = p ? (p.imgs && p.imgs.length ? p.imgs.slice() : [p.img]) : [];
    const onSale = !!(p && p.list > p.card);
    F("name").value = p ? p.name : "";
    F("brand").value = p ? p.brand || "" : "";
    F("cat").value = p ? p.cat : fCat.value || "iscas";
    F("type").value = p ? p.type || "" : "";
    F("id").value = p ? p.id.toUpperCase() : "Gerado ao salvar";
    F("len").value = p && p.len ? String(p.len).replace(".", ",") : "";
    F("parts").value = p && p.parts ? String(p.parts) : "";
    F("desc").value = p ? p.desc || "" : "";
    F("onSale").checked = onSale;
    F("price").value = p ? money(onSale ? p.list : p.card) : "";
    F("promo").value = onSale ? money(p.card) : "";
    F("pix").value = pctLabel(p ? pixPct(p) : Math.round(S.pixDiscount * 1000) / 10);
    const lim = p && p.promoEnd ? "time" : p && p.promoQty !== undefined && p.promoQty !== null ? "qty" : "";
    form.querySelector(`[name=limit][value="${lim}"]`).checked = true;
    F("promoEnd").value = p && p.promoEnd ? toLocalInput(p.promoEnd) : "";
    F("promoQty").value = p && p.promoQty !== undefined && p.promoQty !== null ? String(p.promoQty) : "";
    variants = p && Array.isArray(p.variants) ? p.variants.map((v) => ({ name: v.name, photo: Number.isInteger(v.photo) ? v.photo : null, out: !!v.out })) : [];
    F("variantLabel").value = (p && p.variantLabel) || "Cor";
    kitItems = p && Array.isArray(p.kitItems) ? p.kitItems.filter((x) => byId(x)) : [];
    F("isKit").checked = kitItems.length > 0;
    $("[data-kit-search]").value = "";
    $$("[name=species]", form).forEach((c) => (c.checked = !!(p && Array.isArray(p.species) && p.species.includes(c.value))));
    form.querySelector(`[name=tag][value="${p && p.tag ? p.tag : ""}"]`).checked = true;
    F("featured").checked = !!(p && p.featured);
    F("inStock").checked = !(p && p.out);
    updateDependent();
    renderPhotos();
    renderKit();
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    F("name").focus({ preventScroll: true });
  }

  form.addEventListener("input", (e) => {
    if (e.target.matches("[data-on-sale], [data-cat-select], [name=limit], [data-is-kit]")) updateDependent();
    if (e.target.matches("[name=price], [data-is-kit]")) renderKit();
    if (!errBox.hidden) showError("");
    renderPreview();
  });
  form.addEventListener("change", (e) => { if (e.target.matches("[data-cat-select], [data-on-sale], [name=limit]")) { updateDependent(); renderPreview(); } });
  $$("[data-money]", form).forEach((el) => el.addEventListener("blur", () => { const v = parseMoney(el.value); el.value = v > 0 ? money(v) : ""; renderPreview(); }));
  $$("[data-editor-close]", dlg).forEach((b) => b.addEventListener("click", () => dlg.close()));
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

  // Botão com ícone: troca só o texto enquanto salva
  function busy(btn, on, label) {
    const text = [...btn.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
    if (on) { btn.dataset.label = text ? text.textContent : ""; if (text) text.textContent = label; }
    else if (text && btn.dataset.label) text.textContent = btn.dataset.label;
    btn.disabled = on;
    btn.setAttribute("aria-busy", on);
  }
  const saveBtn = $("[data-editor-save]");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (saveBtn.disabled) return;
    const price = parseMoney(F("price").value);
    const promo = parseMoney(F("promo").value);
    if (!F("name").value.trim()) { F("name").focus(); return showError("Dê um nome ao produto."); }
    if (!photos.length) return showError("Adicione pelo menos uma foto.");
    if (!(price > 0)) { F("price").focus(); return showError("Informe o preço."); }
    if (F("onSale").checked && !(promo > 0 && promo < price)) { F("promo").focus(); return showError("O preço promocional precisa ser maior que zero e menor que o preço normal."); }
    const pixIn = parsePct(F("pix").value);
    if (F("pix").value.trim() && !(pixIn >= 0 && pixIn <= 90)) { F("pix").focus(); return showError("O desconto no PIX precisa ficar entre 0% e 90%."); }
    if (F("onSale").checked) {
      const lim = form.querySelector("[name=limit]:checked").value;
      if (lim === "time") {
        const d = new Date(F("promoEnd").value);
        if (!F("promoEnd").value || isNaN(d)) { F("promoEnd").focus(); return showError("Escolha a data e a hora em que a promoção termina."); }
        if (d <= new Date()) { F("promoEnd").focus(); return showError("A data de término precisa ser no futuro. Para encerrar a promoção, desligue \"Em promoção\"."); }
      }
      if (lim === "qty") {
        const q = Number(F("promoQty").value);
        if (F("promoQty").value === "" || !Number.isInteger(q) || q < 0) { F("promoQty").focus(); return showError("Informe quantas unidades estão na promoção (número inteiro)."); }
      }
    }
    const named = variants.filter((v) => v.name.trim());
    if (variants.length && named.length !== variants.length) return showError("Dê um nome a cada variação ou remova as que estão vazias.");
    if (new Set(named.map((v) => v.name.trim().toLowerCase())).size !== named.length) return showError("Há variações com o mesmo nome.");
    if (F("isKit").checked) {
      if (kitItems.length < 2) { $("[data-kit-search]").focus(); return showError("Um kit precisa de pelo menos 2 produtos."); }
      const sum = kitItems.map(byId).filter(Boolean).reduce((s, x) => s + x.card, 0);
      if (!(price < sum)) { F("price").focus(); return showError(`O preço do kit precisa ser menor que a soma dos itens (${brl(sum)}).`); }
    }
    busy(saveBtn, true, "Salvando…");
    let res;
    try {
      // No modo Supabase as fotos novas sobem para o Storage e viram links
      if (C.online) {
        for (let i = 0; i < photos.length; i++) {
          if (/^data:/.test(photos[i])) { busy(saveBtn, true, `Enviando foto ${i + 1}…`); photos[i] = await C.uploadPhoto(photos[i]); }
        }
        busy(saveBtn, true, "Salvando…");
      }
      const p = draft();
      p.id = editingId || C.newId(p.name);
      res = await C.save(p);
      res.product = p;
    } catch (err) {
      res = { ok: false, error: err.message || String(err) };
    }
    busy(saveBtn, false);
    if (!res.ok) return showError(res.error || "Não foi possível salvar.");
    const p = res.product;
    const isNew = !editingId;
    dlg.close();
    refresh();
    UF.toast(`${icon("check")}<span><strong>${isNew ? "Produto cadastrado" : "Alterações salvas"}</strong><br>Já está no site.</span><a href="${productUrl(p.id)}">Ver</a>`);
  });

  $("[data-editor-delete]").addEventListener("click", async () => {
    const p = byId(editingId);
    if (!p || !confirm(`Excluir "${p.name}" do site?`)) return;
    const res = await C.remove(p.id);
    if (!res.ok) return showError(res.error || "Não foi possível excluir.");
    dlg.close();
    refresh();
    UF.toast(`${icon("check")}<span><strong>Produto excluído</strong><br>${esc(p.name.slice(0, 48))}</span>`);
  });

  /* ---------- Novo, cópia de segurança e restaurar ---------- */
  $$("[data-admin-new]").forEach((b) => b.addEventListener("click", () => openEditor(null)));

  $("[data-admin-export]").addEventListener("click", async () => {
    const blob = new Blob([JSON.stringify(await C.exportData(), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `catalogo-rassi-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });

  $("[data-admin-import]").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    let res = { ok: false };
    try { res = await C.importData(JSON.parse(await file.text())); } catch { res = { ok: false }; }
    if (res.ok) refresh();
    UF.toast(res.ok
      ? `${icon("check")}<span><strong>Catálogo importado.</strong>${res.count ? `<br>${res.count} produtos gravados.` : ""}</span>`
      : `<span><strong>${res.error ? "Não foi possível importar." : "Arquivo inválido."}</strong><br>${esc(res.error || "Use um arquivo exportado por este painel.")}</span>`);
  });

  // Restaurar o catálogo original só existe na demonstração (no banco, cada exclusão é definitiva)
  $("[data-admin-reset]").hidden = C.online;
  $("[data-admin-reset]").addEventListener("click", () => {
    if (!confirm("Voltar ao catálogo original? Os produtos cadastrados e as alterações feitas no painel serão apagados deste navegador.")) return;
    C.reset();
    refresh();
    UF.toast(`${icon("check")}<span><strong>Catálogo original restaurado.</strong></span>`);
  });

  /* ---------- Entrar no painel ---------- */
  const app = $("[data-admin-app]");
  const login = $("[data-admin-login]");
  const loginForm = $("[data-login-form]");
  const loginErr = $("[data-login-error]");
  const loginOut = $("[data-login-out]");

  function openPanel(who) {
    login.hidden = true;
    app.hidden = false;
    if (C.online) {
      const note = $("[data-admin-note]");
      note.innerHTML = `${icon("user")}<span>Conectado como <strong>${esc(who)}</strong>. O que você salvar aqui aparece no site para todos os clientes.${C.error ? ` <strong>Atenção:</strong> não consegui ler o banco agora, a lista abaixo é o catálogo de exemplo.` : ""}</span><button class="btn btn--ghost btn--sm" type="button" data-admin-logout>Sair</button>`;
      $("[data-admin-logout]", note).addEventListener("click", async () => { await C.signOut(); location.reload(); });
    }
    refresh();
    if (UF.initAdminExtra) UF.initAdminExtra({ refresh, openEditor });
    const qs = new URLSearchParams(location.search);
    if (qs.has("novo")) openEditor(null);
    else if (qs.get("editar") && byId(qs.get("editar"))) openEditor(qs.get("editar"));
  }

  function showLogin(msg, signedIn) {
    app.hidden = true;
    login.hidden = false;
    loginErr.textContent = msg || "";
    loginErr.hidden = !msg;
    loginOut.hidden = !signedIn;
    loginForm.elements.email.focus();
  }

  if (!C.online) { openPanel(); return; }

  app.hidden = true;
  const denied = "Este usuário não tem acesso à Área da loja. Peça para incluírem seu e-mail na equipe.";
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = loginForm.elements.email.value.trim();
    const password = loginForm.elements.password.value;
    if (!email || !password) return showLogin("Informe o e-mail e a senha.");
    const btn = $("[data-login-submit]");
    busy(btn, true, "Entrando…");
    let s;
    try { s = await C.signIn(email, password); } catch (err) { s = { ok: false, error: "Sem conexão com o banco. Confira a internet e tente de novo." }; }
    busy(btn, false);
    if (!s.ok) return showLogin(s.error || "Não foi possível entrar.");
    if (!s.staff) return showLogin(denied, true);
    loginForm.reset();
    openPanel(s.name);
  });
  loginOut.addEventListener("click", async () => { await C.signOut(); showLogin(""); });

  C.session()
    .then((s) => (s.ok && s.staff ? openPanel(s.name) : showLogin(s.ok ? denied : "", s.ok)))
    .catch(() => showLogin("Sem conexão com o banco. Confira a internet e recarregue a página."));
};

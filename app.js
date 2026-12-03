/* =========================================================
   Très Joliee – DEMO e-shop
   Jednoduchá aplikácia bez servera. Košík a účty sa ukladajú
   iba v prehliadači (localStorage). Nákupy nie sú skutočné.
   ========================================================= */
(function () {
  'use strict';

  /* ---------- pomocné funkcie ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const app = $('#app');

  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const money = (n) => (Math.round(n * 100) / 100).toFixed(2).replace('.', ',') + ' €';

  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem('tj_' + key); return v ? JSON.parse(v) : fallback; }
      catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem('tj_' + key, JSON.stringify(value)); } catch (e) { /* demo */ }
    },
    remove(key) { try { localStorage.removeItem('tj_' + key); } catch (e) { /* demo */ } }
  };

  // Heslo sa v deme ukladá len ako odtlačok (hash), nie v čitateľnej podobe.
  async function hashPassword(pw) {
    try {
      const data = new TextEncoder().encode('tj-demo:' + pw);
      const buf = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    } catch (e) {
      let h = 5381;
      for (const ch of 'tj-demo:' + pw) h = ((h << 5) + h + ch.charCodeAt(0)) >>> 0;
      return 'f' + h.toString(16);
    }
  }

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 2600);
  }

  const catById = (id) => CATEGORIES.find((c) => c.id === id);
  const subName = (cat, sub) => { const c = catById(cat); const s = c && c.subs.find((x) => x.id === sub); return s ? s.name : ''; };
  const productById = (id) => PRODUCTS.find((p) => p.id === id);
  const optValue = (o) => (typeof o === 'string' ? o : o.v);
  const optAdd = (o) => (typeof o === 'string' ? 0 : (o.add || 0));

  function stockInfo(p) {
    if (p.stock <= 0) return { cls: 'out', text: 'Momentálne vypredané' };
    if (p.stock <= 5) return { cls: 'low', text: `Posledné ${p.stock} ks` };
    return { cls: 'ok', text: `Skladom ${p.stock} ks` };
  }

  /* ---------- zľavy podľa množstva ---------- */
  const TIERS = [
    { from: 1, pct: 0, label: '1 – 2 ks' },
    { from: 3, pct: 5, label: '3 – 4 ks' },
    { from: 5, pct: 10, label: '5 ks a viac' }
  ];
  const tierPct = (qty) => TIERS.reduce((pct, t) => (qty >= t.from ? t.pct : pct), 0);

  function unitPrice(p, opts) {
    let price = p.price;
    (p.variants || []).forEach((g) => {
      const o = g.options.find((x) => optValue(x) === (opts || {})[g.key]);
      if (o) price += optAdd(o);
    });
    return price;
  }

  /* ---------- košík ---------- */
  const cart = {
    items() { return store.get('cart', []); },
    save(items) { store.set('cart', items); updateHeader(); },
    count() { return this.items().reduce((s, i) => s + i.qty, 0); },
    qtyOfProduct(id) { return this.items().filter((i) => i.id === id).reduce((s, i) => s + i.qty, 0); },
    add(id, opts, qty) {
      const p = productById(id);
      if (!p) return false;
      const free = p.stock - this.qtyOfProduct(id);
      if (free <= 0) { toast('Viac kusov už nie je na sklade.'); return false; }
      const add = Math.min(qty, free);
      const key = id + '|' + JSON.stringify(opts || {});
      const items = this.items();
      const ex = items.find((i) => i.key === key);
      if (ex) ex.qty += add; else items.push({ key, id, opts: opts || {}, qty: add });
      this.save(items);
      if (add < qty) toast(`Na sklade bolo len ${add} ks, pridali sme ich do košíka.`);
      return true;
    },
    setQty(key, qty) {
      const items = this.items();
      const it = items.find((i) => i.key === key);
      if (!it) return;
      const p = productById(it.id);
      const others = this.qtyOfProduct(it.id) - it.qty;
      it.qty = Math.max(1, Math.min(qty, p.stock - others));
      this.save(items);
    },
    remove(key) { this.save(this.items().filter((i) => i.key !== key)); },
    clear() { this.save([]); store.remove('coupon'); },
    lines() {
      return this.items().map((i) => {
        const p = productById(i.id);
        if (!p) return null;
        const unit = unitPrice(p, i.opts);
        const pct = tierPct(i.qty);
        return { ...i, p, unit, pct, total: unit * i.qty * (1 - pct / 100) };
      }).filter(Boolean);
    },
    totals(shippingId) {
      const lines = this.lines();
      const subtotal = lines.reduce((s, l) => s + l.total, 0);
      const coupon = store.get('coupon', null);
      const couponOff = coupon ? subtotal * (PROMO.couponPercent / 100) : 0;
      const afterCoupon = subtotal - couponOff;
      const ship = SHIPPING.find((s) => s.id === shippingId);
      let shipping = ship ? ship.price : 0;
      if (afterCoupon >= PROMO.freeShippingFrom) shipping = 0;
      return { lines, subtotal, coupon, couponOff, afterCoupon, shipping, total: afterCoupon + shipping };
    }
  };

  /* ---------- používatelia (len demo) ---------- */
  const auth = {
    users() { return store.get('users', []); },
    saveUsers(u) { store.set('users', u); },
    current() {
      const email = store.get('session', null);
      return email ? this.users().find((u) => u.email === email) || null : null;
    },
    update(user) {
      const users = this.users().map((u) => (u.email === user.email ? user : u));
      this.saveUsers(users);
    },
    login(email) { store.set('session', email); updateHeader(); },
    logout() { store.remove('session'); updateHeader(); }
  };

  /* ---------- hlavička, menu, pätička ---------- */
  function buildChrome() {
    $('#promo-bar').textContent = PROMO.topBar;
    $('#nav-inner').innerHTML = CATEGORIES.map((c) => `<a href="#/kategoria/${c.id}" data-cat="${c.id}">${esc(c.name)}</a>`).join('');
    $('#footer-contact').innerHTML = `
      <h3>Kontakt</h3>
      <address>
        ${esc(COMPANY.name)}<br>${esc(COMPANY.street)}<br>${esc(COMPANY.city)}<br>
        IČO: ${esc(COMPANY.ico)}<br>
        <a href="mailto:${esc(COMPANY.email)}">${esc(COMPANY.email)}</a><br>
        ${esc(COMPANY.phone)}<br>${esc(COMPANY.hours)}
      </address>`;

    const toggle = $('#menu-toggle');
    toggle.addEventListener('click', () => {
      const open = $('#nav').classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    $('#search-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = $('#search-input').value.trim();
      location.hash = '#/hladat?q=' + encodeURIComponent(q);
    });

    // cookies
    if (!store.get('cookies', null)) $('#cookie-bar').hidden = false;
    $$('[data-cookies]').forEach((b) => b.addEventListener('click', () => {
      store.set('cookies', b.dataset.cookies);
      $('#cookie-bar').hidden = true;
      toast(b.dataset.cookies === 'all' ? 'Prijali ste všetky cookies.' : 'Používame len nevyhnutné cookies.');
    }));
  }

  function updateHeader() {
    $('#cart-count').textContent = cart.count();
    const u = auth.current();
    $('#account-label').textContent = u ? u.first : 'Prihlásiť';
    $('#account-link').setAttribute('href', u ? '#/ucet' : '#/prihlasenie');
  }

  /* ---------- karta produktu ---------- */
  function productCard(p) {
    const s = stockInfo(p);
    const badge = p.isNew ? '<span class="badge new">Novinka</span>' : (p.best ? '<span class="badge">Obľúbené</span>' : '');
    const hasVariants = p.variants && p.variants.length;
    return `
      <article class="card">
        <a class="card-img" href="#/produkt/${p.id}" aria-label="${esc(p.name)}">${badge}${productArt(p.art, p.tint)}</a>
        <div class="card-body">
          <h3><a href="#/produkt/${p.id}">${esc(p.name)}</a></h3>
          <p>${esc(p.short)}</p>
          <span class="stock ${s.cls}">${s.text}</span>
          <div class="card-foot">
            <span class="price">${hasVariants ? 'od ' : ''}${money(p.price)}</span>
            ${p.stock <= 0
              ? '<button class="btn btn-ghost" disabled>Vypredané</button>'
              : hasVariants
                ? `<a class="btn btn-ghost" href="#/produkt/${p.id}">Vybrať</a>`
                : `<button class="btn" data-quick-add="${p.id}">Do košíka</button>`}
          </div>
        </div>
      </article>`;
  }

  function bindQuickAdd(root) {
    $$('[data-quick-add]', root).forEach((b) => b.addEventListener('click', () => {
      if (cart.add(b.dataset.quickAdd, {}, 1)) toast('Pridané do košíka');
    }));
  }

  /* ======================================================
     STRÁNKY
     ====================================================== */

  function viewHome() {
    const best = PRODUCTS.filter((p) => p.best).slice(0, 8);
    const news = PRODUCTS.filter((p) => p.isNew).slice(0, 4);
    const ig = ['lashes', 'glue', 'fans', 'tweezers', 'serum', 'gift'];
    return `
      <section class="hero">
        <div class="container hero-inner">
          <div class="hero-text">
            <span class="eyebrow">Beauty · Lashes</span>
            <h1>${esc(PROMO.heroTitle)}</h1>
            <p>${esc(PROMO.heroText)}</p>
            <div class="hero-actions">
              <a class="btn" href="#/kategoria/mihalnice">Nakúpiť mihalnice</a>
              <a class="btn btn-ghost" href="#/kategoria/lepidla">Lepidlá a prípravky</a>
            </div>
            <ul class="hero-points"><li>Odoslanie do 24 h</li><li>Doprava zadarmo nad ${PROMO.freeShippingFrom} €</li><li>Vyskúšané v salóne</li></ul>
          </div>
          <div class="hero-art"><div class="hero-card"><img src="logo.svg?v=20261203b" alt="Très Joliee – Beauty Lashes" width="420" height="320"></div></div>
        </div>
      </section>

      <section class="section container">
        <div class="section-head"><div><span class="eyebrow">Sortiment</span><h2>Kategórie</h2></div><p>Všetko pre krásne mihalnice na jednom mieste</p></div>
        <div class="cat-grid">
          ${CATEGORIES.map((c) => `<a class="cat-tile" href="#/kategoria/${c.id}"><div class="art">${productArt(c.art)}</div><span>${esc(c.name)}</span></a>`).join('')}
        </div>
      </section>

      <div class="strip">${esc(PROMO.strip)}</div>

      <section class="section container">
        <div class="section-head"><div><span class="eyebrow">Bestsellery</span><h2>Najobľúbenejšie</h2></div><a class="more" href="#/kategoria/mihalnice">Zobraziť všetko →</a></div>
        <div class="product-grid">${best.map(productCard).join('')}</div>
      </section>

      <section class="section container" style="padding-top:0">
        <div class="why">
          <div>${icon('truck')}<h3>Odosielame do 24 hodín</h3><p>Objednávky do 14:00 odosielame ešte v ten deň.</p></div>
          <div>${icon('heart')}<h3>Vyskúšané v salóne</h3><p>Ponúkame produkty, s ktorými sami pracujeme.</p></div>
          <div>${icon('gift')}<h3>Doprava zadarmo nad ${PROMO.freeShippingFrom} €</h3><p>Na výdajné miesto aj kuriérom na adresu.</p></div>
          <div>${icon('return')}<h3>Vrátenie do 14 dní</h3><p>Nepoužitý tovar môžete vrátiť bez udania dôvodu.</p></div>
        </div>
      </section>

      ${news.length ? `<section class="section container" style="padding-top:0">
        <div class="section-head"><div><span class="eyebrow">Práve dorazilo</span><h2>Novinky</h2></div></div>
        <div class="product-grid">${news.map(productCard).join('')}</div>
      </section>` : ''}

      <section class="section container">
        <div class="about">
          <div class="about-art">${heartLogo(220)}</div>
          <div>
            <span class="eyebrow">Náš príbeh</span>
            <h2>O značke Très Joliee</h2>
            <p>Très Joliee vznikla z lásky k mihalniciam a make-upu. Za značkou stojí stylistka s dlhoročnou praxou v salóne, ktorá vyberá len produkty, s ktorými sama rada pracuje.</p>
            <p>Chceme, aby každá stylistka, začiatočníčka aj skúsená, našla všetko potrebné na jednom mieste.</p>
            <div class="tagline"><span>BEAUTY</span><span class="tagline-line"><i></i><svg width="14" height="12" viewBox="0 0 20 18" aria-hidden="true"><path d="M10 4 C8 0 0 0 0 6 C0 11 6 14 10 18 C14 14 20 11 20 6 C20 0 12 0 10 4 Z" fill="currentColor"/></svg><i></i></span><span>LASHES</span></div>
          </div>
        </div>
      </section>

      <section class="section container" style="padding-top:0">
        <div class="section-head"><div><span class="eyebrow">@tresjoliee</span><h2>Instagram</h2></div><p>Inšpirácie a novinky zo salóna</p></div>
        <div class="insta">${ig.map((a) => `<a href="#/" aria-label="Príspevok na Instagrame (demo)">${productArt(a)}</a>`).join('')}</div>
      </section>

      <section class="section container">
        <div class="newsletter">
          <div><h2>Zľava 10 % na prvý nákup</h2><p>Prihláste sa na odber noviniek a pošleme vám zľavový kód.</p></div>
          <form id="newsletter-form">
            <label for="nl-email" class="sr-only">E-mail</label>
            <input id="nl-email" type="email" placeholder="Váš e-mail" required>
            <button class="btn" type="submit">Odoberať</button>
          </form>
        </div>
      </section>`;
  }

  function afterHome() {
    bindQuickAdd(app);
    $('#newsletter-form').addEventListener('submit', (e) => {
      e.preventDefault();
      toast(`Ďakujeme! Váš kód je ${PROMO.coupon} (demo).`);
      e.target.reset();
    });
  }

  function icon(name) {
    const paths = {
      truck: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
      heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
      gift: '<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-3-4-1M12 9c2-4 6-3 4-1"/>',
      return: '<path d="M4 9h11a5 5 0 0 1 0 10H9"/><path d="M8 5L4 9l4 4"/>'
    };
    return `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
  }

  /* ---------- kategória ---------- */
  const catState = { cat: '', sort: 'default', curl: '', thick: '', stockOnly: false };

  function viewCategory(catId, subId) {
    const c = catById(catId);
    if (!c) return viewNotFound();
    if (catState.cat !== catId) Object.assign(catState, { cat: catId, sort: 'default', curl: '', thick: '', stockOnly: false });
    const isLashes = c.id === 'mihalnice';
    return `
      <div class="container">
        <nav class="crumbs" aria-label="Navigácia"><a href="#/">Úvod</a> / <a href="#/kategoria/${c.id}">${esc(c.name)}</a>${subId ? ' / ' + esc(subName(c.id, subId)) : ''}</nav>
        <div class="section-head" style="margin-top:8px"><div><h1>${esc(subId ? subName(c.id, subId) : c.name)}</h1><p>${esc(c.intro)}</p></div></div>
        <div class="cat-layout">
          <aside class="sidebar">
            <h3>${esc(c.name)}</h3>
            <ul>
              <li><a href="#/kategoria/${c.id}" class="${!subId ? 'active' : ''}">Všetko</a></li>
              ${c.subs.map((s) => `<li><a href="#/kategoria/${c.id}/${s.id}" class="${s.id === subId ? 'active' : ''}">${esc(s.name)}</a></li>`).join('')}
            </ul>
            <h3>Ostatné kategórie</h3>
            <ul>${CATEGORIES.filter((x) => x.id !== c.id).map((x) => `<li><a href="#/kategoria/${x.id}">${esc(x.name)}</a></li>`).join('')}</ul>
          </aside>
          <div>
            <div class="chips">
              ${c.subs.map((s) => `<a class="chip ${s.id === subId ? 'active' : ''}" href="#/kategoria/${c.id}/${s.id}">${esc(s.name)}</a>`).join('')}
            </div>
            <div class="toolbar">
              <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
                ${isLashes ? `
                  <label class="sr-only" for="f-curl">Zakrivenie</label>
                  <select id="f-curl"><option value="">Zakrivenie: všetky</option>${['B', 'C', 'CC', 'D'].map((x) => `<option ${catState.curl === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
                  <label class="sr-only" for="f-thick">Hrúbka</label>
                  <select id="f-thick"><option value="">Hrúbka: všetky</option>${['0,03 mm', '0,05 mm', '0,07 mm', '0,10 mm', '0,12 mm', '0,15 mm', '0,20 mm'].map((x) => `<option ${catState.thick === x ? 'selected' : ''}>${x}</option>`).join('')}</select>` : ''}
                <label class="check" style="align-items:center"><input type="checkbox" id="f-stock" ${catState.stockOnly ? 'checked' : ''}> Len skladom</label>
              </div>
              <label class="sr-only" for="f-sort">Zoradiť</label>
              <select id="f-sort">
                <option value="default">Odporúčané</option>
                <option value="price-asc" ${catState.sort === 'price-asc' ? 'selected' : ''}>Od najlacnejšieho</option>
                <option value="price-desc" ${catState.sort === 'price-desc' ? 'selected' : ''}>Od najdrahšieho</option>
                <option value="name" ${catState.sort === 'name' ? 'selected' : ''}>Podľa názvu</option>
              </select>
            </div>
            <div class="product-grid" id="cat-grid" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))"></div>
          </div>
        </div>
      </div>`;
  }

  function afterCategory(catId, subId) {
    const draw = () => {
      let list = PRODUCTS.filter((p) => p.cat === catId && (!subId || p.sub === subId));
      const hasOpt = (p, key, val) => (p.variants || []).some((g) => g.key === key && g.options.some((o) => optValue(o) === val));
      if (catState.curl) list = list.filter((p) => hasOpt(p, 'curl', catState.curl));
      if (catState.thick) list = list.filter((p) => hasOpt(p, 'thick', catState.thick));
      if (catState.stockOnly) list = list.filter((p) => p.stock > 0);
      if (catState.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
      if (catState.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
      if (catState.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'sk'));
      const grid = $('#cat-grid');
      grid.innerHTML = list.length ? list.map(productCard).join('') : '<div class="empty">Pre tento výber sme nenašli žiadne produkty.</div>';
      bindQuickAdd(grid);
    };
    const on = (id, key, prop = 'value') => { const el = $(id); if (el) el.addEventListener('change', () => { catState[key] = el[prop]; draw(); }); };
    on('#f-curl', 'curl'); on('#f-thick', 'thick'); on('#f-sort', 'sort'); on('#f-stock', 'stockOnly', 'checked');
    draw();
  }

  /* ---------- detail produktu ---------- */
  let pdp = null;

  function viewProduct(id) {
    const p = productById(id);
    if (!p) return viewNotFound();
    const c = catById(p.cat);
    pdp = { p, opts: {}, qty: 1, thumb: 0 };
    (p.variants || []).forEach((g) => { if (g.options.length === 1) pdp.opts[g.key] = optValue(g.options[0]); });
    const s = stockInfo(p);
    const related = PRODUCTS.filter((x) => x.id !== p.id && (x.cat === p.cat || (p.cat === 'mihalnice' && ['lepidla', 'pinzety'].includes(x.cat)))).slice(0, 4);
    return `
      <div class="container">
        <nav class="crumbs" aria-label="Navigácia"><a href="#/">Úvod</a> / <a href="#/kategoria/${c.id}">${esc(c.name)}</a> / <a href="#/kategoria/${c.id}/${p.sub}">${esc(subName(c.id, p.sub))}</a> / ${esc(p.name)}</nav>
        <div class="pdp">
          <div>
            <div class="gallery-main" id="g-main">${productArt(p.art, p.tint)}</div>
            <div class="gallery-thumbs">
              ${[0, 1, 2].map((i) => `<button class="${i === 0 ? 'active' : ''}" data-thumb="${i}" aria-label="Obrázok ${i + 1}">${productArt(i === 2 ? 'gift' : p.art, p.tint)}</button>`).join('')}
            </div>
          </div>
          <div class="pdp-info">
            <h1>${esc(p.name)}</h1>
            <p>${esc(p.short)}</p>
            <div class="pdp-price" id="pdp-price">${money(p.price)}</div>
            <div class="vat">Cena s DPH</div>
            <p class="stock ${s.cls}" style="margin-top:10px">${s.text}</p>

            ${(p.variants || []).map((g) => `
              <div class="opt-group" role="group" aria-label="${esc(g.label)}">
                <span>${esc(g.label)}</span>
                <div class="chips" style="margin:0">
                  ${g.options.map((o) => {
                    const v = optValue(o); const add = optAdd(o);
                    return `<button type="button" class="chip" data-opt="${esc(g.key)}" data-val="${esc(v)}" aria-pressed="${pdp.opts[g.key] === v}">${esc(v)}${add ? ` (+${money(add)})` : ''}</button>`;
                  }).join('')}
                </div>
              </div>`).join('')}

            <table class="tiers" id="tiers">
              <tr><th>Množstvo</th><th>Zľava</th><th>Cena za kus</th></tr>
              ${TIERS.map((t) => `<tr data-tier="${t.from}"><td>${t.label}</td><td>${t.pct ? '−' + t.pct + ' %' : '–'}</td><td class="tier-price"></td></tr>`).join('')}
            </table>

            <div class="buy-row">
              <div class="qty">
                <button type="button" id="q-minus" aria-label="Menej">−</button>
                <label class="sr-only" for="q-input">Množstvo</label>
                <input id="q-input" type="number" min="1" max="${Math.max(1, p.stock)}" value="1" inputmode="numeric">
                <button type="button" id="q-plus" aria-label="Viac">+</button>
              </div>
              <button class="btn" id="add-btn" ${p.stock <= 0 ? 'disabled' : ''}>${p.stock <= 0 ? 'Vypredané' : 'Do košíka'}</button>
            </div>
            <p class="err" id="opt-err" style="color:#A3322B;font-size:13px"></p>

            <h2 style="font-size:18px;margin-top:24px">Popis</h2>
            <p>${esc(p.desc)}</p>
            <table class="params">
              ${Object.entries(p.params || {}).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}
              <tr><th>Kategória</th><td>${esc(c.name)} · ${esc(subName(c.id, p.sub))}</td></tr>
            </table>
            ${p.cat === 'kozmetika' || p.cat === 'starostlivost' ? '<p class="note" style="margin-top:16px">Zloženie (INCI) a upozornenia doplníme podľa skutočného produktu.</p>' : ''}
          </div>
        </div>
        ${related.length ? `<section class="section" style="padding-top:16px"><div class="section-head"><h2>Mohlo by sa vám hodiť</h2></div><div class="product-grid">${related.map(productCard).join('')}</div></section>` : ''}
      </div>`;
  }

  function afterProduct() {
    const p = pdp.p;
    const refresh = () => {
      const unit = unitPrice(p, pdp.opts);
      const pct = tierPct(pdp.qty);
      $('#pdp-price').textContent = money(unit * (1 - pct / 100)) + (pct ? ` / ks (−${pct} %)` : '');
      $$('#tiers tr[data-tier]').forEach((tr) => {
        const t = TIERS.find((x) => x.from === +tr.dataset.tier);
        $('.tier-price', tr).textContent = money(unit * (1 - t.pct / 100));
        tr.classList.toggle('on', t.pct === pct);
      });
      $('#q-input').value = pdp.qty;
    };
    $$('[data-opt]').forEach((b) => b.addEventListener('click', () => {
      pdp.opts[b.dataset.opt] = b.dataset.val;
      $$(`[data-opt="${b.dataset.opt}"]`).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      $('#opt-err').textContent = '';
      refresh();
    }));
    const maxQ = () => Math.max(1, p.stock - cart.qtyOfProduct(p.id));
    $('#q-minus').addEventListener('click', () => { pdp.qty = Math.max(1, pdp.qty - 1); refresh(); });
    $('#q-plus').addEventListener('click', () => {
      if (pdp.qty >= maxQ()) { toast(`Na sklade je k dispozícii ${maxQ()} ks.`); return; }
      pdp.qty += 1; refresh();
    });
    $('#q-input').addEventListener('change', (e) => { pdp.qty = Math.max(1, Math.min(parseInt(e.target.value, 10) || 1, maxQ())); refresh(); });
    $$('[data-thumb]').forEach((b) => b.addEventListener('click', () => {
      $$('[data-thumb]').forEach((x) => x.classList.toggle('active', x === b));
      $('#g-main').innerHTML = b.innerHTML;
    }));
    $('#add-btn').addEventListener('click', () => {
      const missing = (p.variants || []).filter((g) => !pdp.opts[g.key]).map((g) => g.label.toLowerCase());
      if (missing.length) { $('#opt-err').textContent = 'Vyberte prosím: ' + missing.join(', ') + '.'; return; }
      if (cart.add(p.id, { ...pdp.opts }, pdp.qty)) toast(`Pridané do košíka: ${p.name} (${pdp.qty} ks)`);
    });
    bindQuickAdd(app);
    refresh();
  }

  /* ---------- hľadanie ---------- */
  function viewSearch(q) {
    const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const nq = norm(q || '');
    const list = nq ? PRODUCTS.filter((p) => norm(`${p.name} ${p.short} ${catById(p.cat).name} ${subName(p.cat, p.sub)}`).includes(nq)) : [];
    return `
      <div class="container section">
        <h1>Výsledky hľadania</h1>
        <p>${q ? `Pre „${esc(q)}“ sme našli ${list.length} ${list.length === 1 ? 'produkt' : list.length >= 2 && list.length <= 4 ? 'produkty' : 'produktov'}.` : 'Zadajte, čo hľadáte.'}</p>
        <div class="product-grid">${list.map(productCard).join('') || '<div class="empty">Skúste iné slovo, napríklad „lepidlo“ alebo „volume“.</div>'}</div>
      </div>`;
  }

  /* ---------- košík ---------- */
  function viewCart() {
    const t = cart.totals(null);
    if (!t.lines.length) {
      return `<div class="container success"><div class="icon">${heartLogo(120)}</div><h1>Košík je prázdny</h1><p>Vyberte si z našich mihalníc, lepidiel a pomôcok.</p><a class="btn" href="#/kategoria/mihalnice">Nakupovať</a></div>`;
    }
    const left = Math.max(0, PROMO.freeShippingFrom - t.afterCoupon);
    return `
      <div class="container">
        <h1 style="margin-top:28px">Košík</h1>
        <div class="cart-layout">
          <div>
            ${t.lines.map((l) => `
              <div class="cart-item">
                <a class="thumb" href="#/produkt/${l.p.id}">${productArt(l.p.art, l.p.tint)}</a>
                <div>
                  <h3><a href="#/produkt/${l.p.id}" style="color:inherit;text-decoration:none">${esc(l.p.name)}</a></h3>
                  <div class="opts">${Object.values(l.opts).map(esc).join(' · ') || '&nbsp;'}</div>
                  <div class="opts">${money(l.unit)} / ks${l.pct ? ` · zľava za množstvo −${l.pct} %` : ''}</div>
                </div>
                <div class="right">
                  <div class="qty">
                    <button type="button" data-cq="${esc(l.key)}" data-d="-1" aria-label="Menej">−</button>
                    <input type="number" value="${l.qty}" min="1" data-cqi="${esc(l.key)}" aria-label="Množstvo">
                    <button type="button" data-cq="${esc(l.key)}" data-d="1" aria-label="Viac">+</button>
                  </div>
                  <strong>${money(l.total)}</strong>
                  <button class="link-btn" data-remove="${esc(l.key)}">Odstrániť</button>
                </div>
              </div>`).join('')}
            <a href="#/kategoria/mihalnice">← Pokračovať v nákupe</a>
          </div>
          <aside class="summary">
            <h2 style="font-size:20px">Súhrn</h2>
            <div class="sum-row"><span>Medzisúčet</span><span>${money(t.subtotal)}</span></div>
            ${t.coupon ? `<div class="sum-row"><span>Kód ${esc(t.coupon)} (−${PROMO.couponPercent} %) <button class="link-btn" id="coupon-remove">zrušiť</button></span><span>−${money(t.couponOff)}</span></div>` : `
              <form class="coupon" id="coupon-form"><label class="sr-only" for="coupon-input">Zľavový kód</label><input id="coupon-input" placeholder="Zľavový kód"><button class="btn btn-ghost" type="submit" style="padding:0 16px">Použiť</button></form>`}
            <div>
              <div class="free-bar"><i style="width:${Math.min(100, (t.afterCoupon / PROMO.freeShippingFrom) * 100)}%"></i></div>
              <p style="font-size:13px;margin:6px 0 0">${left > 0 ? `Do dopravy zadarmo vám chýba ${money(left)}.` : 'Máte dopravu zadarmo.'}</p>
            </div>
            <div class="sum-row total"><span>Spolu</span><span>${money(t.afterCoupon)}</span></div>
            <p class="vat" style="margin:0">Ceny s DPH, doprava sa vyberá v ďalšom kroku.</p>
            <a class="btn btn-block" href="#/pokladna">Pokračovať k objednávke</a>
          </aside>
        </div>
      </div>`;
  }

  function afterCart() {
    $$('[data-cq]').forEach((b) => b.addEventListener('click', () => {
      const it = cart.items().find((i) => i.key === b.dataset.cq);
      if (it) { cart.setQty(it.key, it.qty + Number(b.dataset.d)); render(); }
    }));
    $$('[data-cqi]').forEach((inp) => inp.addEventListener('change', () => { cart.setQty(inp.dataset.cqi, parseInt(inp.value, 10) || 1); render(); }));
    $$('[data-remove]').forEach((b) => b.addEventListener('click', () => { cart.remove(b.dataset.remove); toast('Produkt bol odstránený'); render(); }));
    const cf = $('#coupon-form');
    if (cf) cf.addEventListener('submit', (e) => {
      e.preventDefault();
      const code = $('#coupon-input').value.trim().toUpperCase();
      if (code === PROMO.coupon) { store.set('coupon', code); toast('Zľavový kód bol použitý'); render(); }
      else toast('Tento kód nepoznáme. Skúste ' + PROMO.coupon + '.');
    });
    const cr = $('#coupon-remove');
    if (cr) cr.addEventListener('click', () => { store.remove('coupon'); render(); });
  }

  /* ---------- prihlásenie a registrácia ---------- */
  function viewLogin(next) {
    if (auth.current()) { location.hash = '#/ucet'; return ''; }
    return `
      <div class="container auth">
        <div class="auth-box">
          <h1>Prihlásenie</h1>
          ${next === 'pokladna' ? '<p class="note">Na dokončenie objednávky sa prosím prihláste alebo zaregistrujte.</p>' : ''}
          <form class="form" id="login-form" novalidate>
            <div class="field"><label for="l-email">E-mail</label><input id="l-email" type="email" autocomplete="email" required></div>
            <div class="field"><label for="l-pass">Heslo</label><input id="l-pass" type="password" autocomplete="current-password" required></div>
            <p class="err" id="l-err" style="color:#A3322B;margin:0"></p>
            <button class="btn btn-block" type="submit">Prihlásiť sa</button>
            <button type="button" class="link-btn" id="forgot">Zabudli ste heslo?</button>
          </form>
          <hr style="border:0;border-top:1px solid var(--line);margin:24px 0">
          <p>Ešte nemáte účet?</p>
          <a class="btn btn-ghost btn-block" href="#/registracia${next ? '?next=' + encodeURIComponent(next) : ''}">Vytvoriť účet</a>
        </div>
      </div>`;
  }

  function afterLogin(next) {
    const f = $('#login-form');
    if (!f) return;
    $('#forgot').addEventListener('click', () => toast('V demo verzii sa e-mail na obnovu hesla neposiela.'));
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = $('#l-email').value.trim().toLowerCase();
      const user = auth.users().find((u) => u.email === email);
      const hash = await hashPassword($('#l-pass').value);
      if (!user || user.pass !== hash) { $('#l-err').textContent = 'Nesprávny e-mail alebo heslo.'; return; }
      auth.login(email);
      toast(`Vitajte späť, ${user.first}!`);
      location.hash = next === 'pokladna' ? '#/pokladna' : '#/ucet';
    });
  }

  const RULES = {
    first: (v) => v.trim() ? '' : 'Zadajte meno.',
    last: (v) => v.trim() ? '' : 'Zadajte priezvisko.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Zadajte platný e-mail.',
    phone: (v) => /^\+?(421|420)?\s?\d{3}\s?\d{3}\s?\d{3}$/.test(v.replace(/\s+/g, ' ').trim()) ? '' : 'Zadajte číslo v tvare +421 9xx xxx xxx.',
    pass: (v) => v.length >= 8 ? '' : 'Heslo musí mať aspoň 8 znakov.',
    street: (v) => v.trim() ? '' : 'Zadajte ulicu a číslo.',
    city: (v) => v.trim() ? '' : 'Zadajte mesto.',
    zip: (v) => /^\d{3}\s?\d{2}$/.test(v.trim()) ? '' : 'PSČ v tvare 000 00.'
  };

  function field(id, label, type = 'text', value = '', attrs = '') {
    return `<div class="field" data-field="${id}"><label for="f-${id}">${label}</label><input id="f-${id}" name="${id}" type="${type}" value="${esc(value)}" ${attrs}><span class="err"></span></div>`;
  }

  function validate(form, keys) {
    let ok = true;
    keys.forEach((k) => {
      const wrap = $(`[data-field="${k}"]`, form);
      const input = $('input', wrap);
      const msg = RULES[k] ? RULES[k](input.value) : '';
      $('.err', wrap).textContent = msg;
      wrap.classList.toggle('invalid', !!msg);
      if (msg) ok = false;
    });
    return ok;
  }

  function addressFields(u = {}) {
    return `
      ${field('street', 'Ulica a číslo', 'text', u.street, 'autocomplete="street-address"')}
      <div class="form-row">
        ${field('city', 'Mesto', 'text', u.city, 'autocomplete="address-level2"')}
        ${field('zip', 'PSČ', 'text', u.zip, 'autocomplete="postal-code" inputmode="numeric"')}
      </div>
      <div class="field"><label for="f-country">Krajina</label>
        <select id="f-country" name="country">
          <option ${u.country !== 'Česko' ? 'selected' : ''}>Slovensko</option>
          <option ${u.country === 'Česko' ? 'selected' : ''}>Česko</option>
        </select>
      </div>`;
  }

  function viewRegister(next) {
    return `
      <div class="container auth">
        <div class="auth-box">
          <h1>Registrácia</h1>
          <p class="note">Toto je demo. Údaje sa uložia len vo vašom prehliadači. Nepoužívajte svoje skutočné heslo.</p>
          <form class="form" id="reg-form" novalidate>
            <div class="form-row">${field('first', 'Meno', 'text', '', 'autocomplete="given-name"')}${field('last', 'Priezvisko', 'text', '', 'autocomplete="family-name"')}</div>
            ${field('email', 'E-mail', 'email', '', 'autocomplete="email"')}
            ${field('phone', 'Telefónne číslo', 'tel', '+421 ', 'autocomplete="tel"')}
            <div class="form-row">${field('pass', 'Heslo (min. 8 znakov)', 'password', '', 'autocomplete="new-password"')}${field('pass2', 'Zopakujte heslo', 'password', '', 'autocomplete="new-password"')}</div>
            ${addressFields()}
            <details><summary style="cursor:pointer">Nakupujem na firmu / salón</summary>
              <div class="form" style="margin-top:12px">${field('company', 'Názov firmy')}<div class="form-row">${field('ico', 'IČO')}${field('dic', 'DIČ / IČ DPH')}</div></div>
            </details>
            <label class="check"><input type="checkbox" id="f-terms"> Súhlasím s <a href="#/info/obchodne-podmienky" target="_blank">obchodnými podmienkami</a> a beriem na vedomie <a href="#/info/ochrana-udajov" target="_blank">spracúvanie osobných údajov</a>.</label>
            <label class="check"><input type="checkbox" id="f-news"> Chcem dostávať novinky a akcie e-mailom.</label>
            <p class="err" id="r-err" style="color:#A3322B;margin:0"></p>
            <button class="btn btn-block" type="submit">Vytvoriť účet</button>
          </form>
          <p style="margin-top:16px">Už máte účet? <a href="#/prihlasenie${next ? '?next=' + encodeURIComponent(next) : ''}">Prihláste sa</a></p>
        </div>
      </div>`;
  }

  function afterRegister(next) {
    const f = $('#reg-form');
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('#r-err');
      err.textContent = '';
      let ok = validate(f, ['first', 'last', 'email', 'phone', 'pass', 'street', 'city', 'zip']);
      const v = (n) => (f.elements[n] ? f.elements[n].value.trim() : '');
      const p2 = $('[data-field="pass2"]', f);
      const same = f.elements.pass.value === f.elements.pass2.value;
      $('.err', p2).textContent = same ? '' : 'Heslá sa nezhodujú.';
      p2.classList.toggle('invalid', !same);
      if (!same) ok = false;
      const email = v('email').toLowerCase();
      if (auth.users().some((u) => u.email === email)) { err.textContent = 'Účet s týmto e-mailom už existuje. Prihláste sa.'; ok = false; }
      if (!$('#f-terms').checked) { err.textContent = err.textContent || 'Pre registráciu je potrebný súhlas s obchodnými podmienkami.'; ok = false; }
      if (!ok) { const first = $('.invalid input', f); if (first) first.focus(); return; }
      const user = {
        first: v('first'), last: v('last'), email, phone: v('phone'),
        pass: await hashPassword(f.elements.pass.value),
        street: v('street'), city: v('city'), zip: v('zip'), country: f.elements.country.value,
        company: v('company'), ico: v('ico'), dic: v('dic'),
        newsletter: $('#f-news').checked, orders: [], created: new Date().toISOString()
      };
      auth.saveUsers([...auth.users(), user]);
      auth.login(email);
      toast('Účet bol vytvorený. Vitajte!');
      location.hash = next === 'pokladna' ? '#/pokladna' : '#/ucet';
    });
  }

  /* ---------- môj účet ---------- */
  function viewAccount() {
    const u = auth.current();
    if (!u) { location.hash = '#/prihlasenie'; return ''; }
    return `
      <div class="container">
        <div class="section-head" style="margin-top:28px"><h1>Môj účet</h1><button class="btn btn-ghost" id="logout">Odhlásiť sa</button></div>
        <div class="account-grid">
          <div class="step-box">
            <h2>Osobné údaje a adresa</h2>
            <form class="form" id="acc-form" novalidate>
              <div class="form-row">${field('first', 'Meno', 'text', u.first)}${field('last', 'Priezvisko', 'text', u.last)}</div>
              <div class="field"><label for="f-email-ro">E-mail</label><input id="f-email-ro" value="${esc(u.email)}" disabled></div>
              ${field('phone', 'Telefónne číslo', 'tel', u.phone)}
              ${addressFields(u)}
              <button class="btn" type="submit">Uložiť zmeny</button>
            </form>
          </div>
          <div>
            <div class="step-box">
              <h2>Moje objednávky</h2>
              ${u.orders && u.orders.length ? u.orders.slice().reverse().map((o) => `
                <div class="order">
                  <strong>${esc(o.no)} · ${money(o.total)}</strong>
                  ${new Date(o.date).toLocaleDateString('sk-SK')} · ${o.items} ks · <span class="status">Demo – neodoslaná</span>
                </div>`).join('') : '<p>Zatiaľ nemáte žiadne objednávky.</p>'}
            </div>
            <div class="step-box">
              <h2>Zmena hesla</h2>
              <form class="form" id="pw-form" novalidate>
                ${field('old', 'Súčasné heslo', 'password')}
                ${field('pass', 'Nové heslo (min. 8 znakov)', 'password')}
                <button class="btn btn-ghost" type="submit">Zmeniť heslo</button>
              </form>
            </div>
          </div>
        </div>
      </div>`;
  }

  function afterAccount() {
    const u = auth.current();
    if (!u) return;
    $('#logout').addEventListener('click', () => { auth.logout(); toast('Boli ste odhlásený.'); location.hash = '#/'; });
    const f = $('#acc-form');
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validate(f, ['first', 'last', 'phone', 'street', 'city', 'zip'])) return;
      ['first', 'last', 'phone', 'street', 'city', 'zip'].forEach((k) => { u[k] = f.elements[k].value.trim(); });
      u.country = f.elements.country.value;
      auth.update(u); updateHeader(); toast('Údaje boli uložené.');
    });
    const pf = $('#pw-form');
    pf.addEventListener('submit', async (e) => {
      e.preventDefault();
      const oldW = $('[data-field="old"]', pf);
      const okOld = (await hashPassword(pf.elements.old.value)) === u.pass;
      $('.err', oldW).textContent = okOld ? '' : 'Súčasné heslo nie je správne.';
      oldW.classList.toggle('invalid', !okOld);
      if (!validate(pf, ['pass']) || !okOld) return;
      u.pass = await hashPassword(pf.elements.pass.value);
      auth.update(u); pf.reset(); toast('Heslo bolo zmenené.');
    });
  }

  /* ---------- pokladňa ---------- */
  let checkoutShip = 'packeta';
  let checkoutPay = 'karta';

  function viewCheckout() {
    const u = auth.current();
    if (!cart.items().length) { location.hash = '#/kosik'; return ''; }
    if (!u) { location.hash = '#/prihlasenie?next=pokladna'; return ''; }
    return `
      <div class="container">
        <h1 style="margin-top:28px">Pokladňa</h1>
        <div class="cart-layout">
          <form id="co-form" novalidate>
            <div class="step-box">
              <h2>1. Doručovacia adresa</h2>
              <div class="form">
                <div class="form-row">${field('first', 'Meno', 'text', u.first)}${field('last', 'Priezvisko', 'text', u.last)}</div>
                ${field('phone', 'Telefónne číslo', 'tel', u.phone)}
                ${addressFields(u)}
              </div>
            </div>
            <div class="step-box">
              <h2>2. Doprava</h2>
              <div class="form">
                ${SHIPPING.map((s) => `<label class="radio-card"><input type="radio" name="ship" value="${s.id}" ${s.id === checkoutShip ? 'checked' : ''}><span class="grow">${esc(s.name)}</span><strong data-ship-price="${s.id}"></strong></label>`).join('')}
              </div>
            </div>
            <div class="step-box">
              <h2>3. Platba</h2>
              <div class="form">
                ${PAYMENTS.map((pm) => `<label class="radio-card"><input type="radio" name="pay" value="${pm.id}" ${pm.id === checkoutPay ? 'checked' : ''}><span class="grow">${esc(pm.name)}</span></label>`).join('')}
              </div>
              <p class="note" style="margin-top:12px">V demo verzii sa platba nevykoná a nezadávajú sa žiadne údaje o karte.</p>
            </div>
          </form>
          <aside class="summary" id="co-summary"></aside>
        </div>
      </div>`;
  }

  function afterCheckout() {
    const f = $('#co-form');
    if (!f) return;
    const draw = () => {
      const t = cart.totals(checkoutShip);
      SHIPPING.forEach((s) => {
        const el = $(`[data-ship-price="${s.id}"]`);
        const free = s.price === 0 || t.afterCoupon >= PROMO.freeShippingFrom;
        el.textContent = free ? 'zadarmo' : money(s.price);
      });
      $('#co-summary').innerHTML = `
        <h2 style="font-size:20px">Vaša objednávka</h2>
        ${t.lines.map((l) => `<div class="sum-row"><span>${l.qty}× ${esc(l.p.name)}<br><small style="color:var(--muted)">${Object.values(l.opts).map(esc).join(' · ')}</small></span><span>${money(l.total)}</span></div>`).join('')}
        <div class="sum-row" style="border-top:1px solid var(--line);padding-top:10px"><span>Medzisúčet</span><span>${money(t.subtotal)}</span></div>
        ${t.coupon ? `<div class="sum-row"><span>Zľava ${esc(t.coupon)}</span><span>−${money(t.couponOff)}</span></div>` : ''}
        <div class="sum-row"><span>Doprava</span><span>${t.shipping ? money(t.shipping) : 'zadarmo'}</span></div>
        <div class="sum-row total"><span>Spolu s DPH</span><span>${money(t.total)}</span></div>
        <label class="check"><input type="checkbox" id="co-terms"> Súhlasím s <a href="#/info/obchodne-podmienky" target="_blank">obchodnými podmienkami</a>.</label>
        <p class="err" id="co-err" style="color:#A3322B;margin:0;font-size:13px"></p>
        <button class="btn btn-block" id="co-submit" type="button">Objednať s povinnosťou platby (demo)</button>`;
      $('#co-submit').addEventListener('click', submit);
    };
    const submit = () => {
      const ok = validate(f, ['first', 'last', 'phone', 'street', 'city', 'zip']);
      if (!$('#co-terms').checked) { $('#co-err').textContent = 'Potvrďte súhlas s obchodnými podmienkami.'; return; }
      if (!ok) { $('#co-err').textContent = 'Skontrolujte prosím doručovaciu adresu.'; return; }
      const u = auth.current();
      const t = cart.totals(checkoutShip);
      const allOrders = auth.users().reduce((s, x) => s + (x.orders ? x.orders.length : 0), 0);
      const no = 'TJ-2026-' + String(allOrders + 1).padStart(4, '0');
      u.orders = u.orders || [];
      u.orders.push({ no, date: new Date().toISOString(), total: t.total, items: t.lines.reduce((s, l) => s + l.qty, 0), ship: checkoutShip, pay: checkoutPay });
      auth.update(u);
      cart.clear();
      store.set('lastOrder', { no, total: t.total, ship: checkoutShip, pay: checkoutPay });
      location.hash = '#/potvrdenie';
    };
    $$('input[name="ship"]', f).forEach((r) => r.addEventListener('change', () => { checkoutShip = r.value; draw(); }));
    $$('input[name="pay"]', f).forEach((r) => r.addEventListener('change', () => { checkoutPay = r.value; }));
    draw();
  }

  function viewConfirm() {
    const o = store.get('lastOrder', null);
    if (!o) { location.hash = '#/'; return ''; }
    const ship = SHIPPING.find((s) => s.id === o.ship);
    const pay = PAYMENTS.find((p) => p.id === o.pay);
    return `
      <div class="container success">
        <div class="icon">${heartLogo(130)}</div>
        <h1>Ďakujeme za objednávku</h1>
        <p>Číslo objednávky: <strong>${esc(o.no)}</strong> · Spolu: <strong>${money(o.total)}</strong></p>
        <p>${esc(ship ? ship.name : '')} · ${esc(pay ? pay.name : '')}</p>
        <p class="note"><strong>Toto je demo verzia.</strong> Objednávka nebola odoslaná ani zaplatená. Nájdete ju v časti Môj účet.</p>
        <div class="hero-actions" style="justify-content:center"><a class="btn" href="#/ucet">Môj účet</a><a class="btn btn-ghost" href="#/">Späť na úvod</a></div>
      </div>`;
  }

  /* ---------- informačné stránky ---------- */
  function viewAbout() {
    return `
      <div class="container page">
        <h1>O nás</h1>
        <p>Très Joliee je značka, ktorá spája profesionálne pomôcky na predlžovanie mihalníc s jemnou kozmetikou. Vznikla z praxe v salóne a z túžby ponúkať stylistkám produkty, na ktoré sa dá spoľahnúť.</p>
        <h2>Čo pre vás robíme</h2>
        <p>Vyberáme mihalnice, lepidlá a pomôcky, s ktorými sami pracujeme. Radi poradíme začiatočníčkam aj skúseným stylistkám, aký produkt sa hodí na ktorú techniku.</p>
        <h2>Naše hodnoty</h2>
        <p>Kvalita, jednoduchosť a osobný prístup. Každú objednávku balíme s láskou.</p>
        <p class="note">Text je ukážkový, pred spustením ho nahradí skutočný príbeh značky.</p>
      </div>`;
  }

  function viewContact() {
    return `
      <div class="container">
        <h1 style="margin-top:28px">Kontakt</h1>
        <div class="contact-grid">
          <div class="info-card">
            <h2 style="font-size:20px">${esc(COMPANY.name)}</h2>
            <p>${esc(COMPANY.street)}<br>${esc(COMPANY.city)}</p>
            <p>IČO: ${esc(COMPANY.ico)}<br>DIČ: ${esc(COMPANY.dic)}</p>
            <p>E-mail: <a href="mailto:${esc(COMPANY.email)}">${esc(COMPANY.email)}</a><br>Telefón: ${esc(COMPANY.phone)}<br>${esc(COMPANY.hours)}</p>
            <p class="note">Všetky údaje sú fiktívne (demo).</p>
            <div style="background:var(--powder);border-radius:12px;aspect-ratio:16/9;display:grid;place-items:center;color:var(--muted);font-size:14px">Tu bude mapa salóna</div>
          </div>
          <div class="info-card">
            <h2 style="font-size:20px">Napíšte nám</h2>
            <form class="form" id="contact-form" novalidate>
              ${field('cname', 'Meno')}
              ${field('cemail', 'E-mail', 'email')}
              <div class="field"><label for="f-msg">Správa</label><textarea id="f-msg" rows="5"></textarea></div>
              <button class="btn" type="submit">Odoslať správu</button>
            </form>
          </div>
        </div>
      </div>`;
  }

  function afterContact() {
    $('#contact-form').addEventListener('submit', (e) => {
      e.preventDefault();
      toast('Ďakujeme za správu! (V deme sa neodosiela.)');
      e.target.reset();
    });
  }

  function viewShipping() {
    return `
      <div class="container page">
        <h1>Doprava a platba</h1>
        <p>Objednávky odosielame v pracovné dni. Pri nákupe nad ${PROMO.freeShippingFrom} € je doprava zadarmo.</p>
        <table class="ship-table">
          <tr><th>Spôsob dopravy</th><th>Cena</th></tr>
          ${SHIPPING.map((s) => `<tr><td>${esc(s.name)}</td><td>${s.price ? money(s.price) : 'zadarmo'}</td></tr>`).join('')}
        </table>
        <h2>Platba</h2>
        <p>Platiť môžete kartou online, cez Apple Pay alebo Google Pay. Platby zabezpečuje platobná brána, údaje o karte nevidíme.</p>
        <p class="note">Ceny dopravy sú v deme ilustračné.</p>
      </div>`;
  }

  const LEGAL = {
    'obchodne-podmienky': ['Obchodné podmienky', [
      ['Úvodné ustanovenia', 'Tieto podmienky upravujú nákup v e-shope Très Joliee medzi predávajúcim a kupujúcim.'],
      ['Objednávka a uzavretie zmluvy', 'Zmluva vzniká potvrdením objednávky e-mailom zo strany predávajúceho.'],
      ['Cena a platba', 'Všetky ceny sú uvedené vrátane DPH. Kupujúci platí kartou online, cez Apple Pay alebo Google Pay.'],
      ['Dodanie', 'Tovar odosielame spravidla do 1 – 2 pracovných dní od zaplatenia.'],
      ['Odstúpenie od zmluvy', 'Spotrebiteľ môže odstúpiť od zmluvy do 14 dní od prevzatia tovaru bez udania dôvodu. Z hygienických dôvodov to neplatí pre otvorené kozmetické prípravky.']
    ]],
    reklamacie: ['Reklamačný poriadok', [
      ['Zodpovednosť za vady', 'Predávajúci zodpovedá za vady tovaru pri prevzatí a v záručnej dobe 24 mesiacov.'],
      ['Ako reklamovať', 'Reklamáciu zašlite e-mailom s číslom objednávky a fotkou vady. Vybavíme ju najneskôr do 30 dní.']
    ]],
    odstupenie: ['Odstúpenie od zmluvy', [
      ['Lehota', 'Od zmluvy môžete odstúpiť do 14 dní od prevzatia tovaru.'],
      ['Postup', 'Pošlite nám vyplnený formulár na odstúpenie a tovar vráťte na adresu predávajúceho. Peniaze vrátime do 14 dní.'],
      ['Formulár', 'Vzorový formulár na odstúpenie bude na stiahnutie v ostrej verzii e-shopu.']
    ]],
    'ochrana-udajov': ['Ochrana osobných údajov', [
      ['Prevádzkovateľ', 'Prevádzkovateľom osobných údajov je Très Joliee s.r.o. (údaje sú v deme fiktívne).'],
      ['Aké údaje spracúvame', 'Meno, e-mail, telefón a adresu, ktoré potrebujeme na vybavenie objednávky.'],
      ['Vaše práva', 'Máte právo na prístup k údajom, ich opravu, vymazanie a podanie sťažnosti na Úrad na ochranu osobných údajov SR.']
    ]],
    cookies: ['Cookies', [
      ['Čo sú cookies', 'Malé súbory, ktoré si prehliadač ukladá, aby e-shop fungoval, napríklad aby si pamätal košík.'],
      ['Aké používame', 'Nevyhnutné cookies pre košík a prihlásenie. Analytické a marketingové len s vaším súhlasom.'],
      ['Zmena súhlasu', 'Súhlas môžete kedykoľvek zmeniť.']
    ]]
  };

  function viewLegal(slug) {
    const doc = LEGAL[slug];
    if (!doc) return viewNotFound();
    return `
      <div class="container page">
        <h1>${esc(doc[0])}</h1>
        <p class="note">DEMO – vzorový text. Pred spustením e-shopu ho nahradia dokumenty skontrolované právnikom.</p>
        ${doc[1].map(([h, t]) => `<h2>${esc(h)}</h2><p>${esc(t)}</p>`).join('')}
        ${slug === 'cookies' ? '<button class="btn btn-ghost" id="cookie-reset">Zmeniť nastavenie cookies</button>' : ''}
      </div>`;
  }

  function afterLegal() {
    const b = $('#cookie-reset');
    if (b) b.addEventListener('click', () => { store.remove('cookies'); $('#cookie-bar').hidden = false; });
  }

  function viewNotFound() {
    return `<div class="container success"><h1>Stránka sa nenašla</h1><p>Skúste sa vrátiť na úvod.</p><a class="btn" href="#/">Na úvod</a></div>`;
  }

  /* ======================================================
     SMEROVANIE (router)
     ====================================================== */
  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [path, query] = raw.split('?');
    const params = new URLSearchParams(query || '');
    return { parts: path.split('/').filter(Boolean), params };
  }

  function render() {
    const { parts, params } = parseHash();
    const [a, b, c] = parts;
    let html = '';
    let after = null;

    switch (a) {
      case undefined: html = viewHome(); after = afterHome; break;
      case 'kategoria': html = viewCategory(b, c); after = () => afterCategory(b, c); break;
      case 'produkt': html = viewProduct(b); after = productById(b) ? afterProduct : null; break;
      case 'hladat': html = viewSearch(params.get('q') || ''); after = () => bindQuickAdd(app); break;
      case 'kosik': html = viewCart(); after = afterCart; break;
      case 'prihlasenie': html = viewLogin(params.get('next')); after = () => afterLogin(params.get('next')); break;
      case 'registracia': html = viewRegister(params.get('next')); after = () => afterRegister(params.get('next')); break;
      case 'ucet': html = viewAccount(); after = afterAccount; break;
      case 'pokladna': html = viewCheckout(); after = afterCheckout; break;
      case 'potvrdenie': html = viewConfirm(); break;
      case 'o-nas': html = viewAbout(); break;
      case 'kontakt': html = viewContact(); after = afterContact; break;
      case 'doprava': html = viewShipping(); break;
      case 'info': html = viewLegal(b); after = afterLegal; break;
      default: html = viewNotFound();
    }

    if (!html) return; // presmerovanie
    app.innerHTML = html;
    if (after) after();

    $$('#nav-inner a').forEach((l) => l.classList.toggle('active', a === 'kategoria' && l.dataset.cat === b));
    $('#nav').classList.remove('open');
    $('#menu-toggle').setAttribute('aria-expanded', 'false');
    if (a !== 'hladat') $('#search-input').value = '';
    window.scrollTo(0, 0);
    updateHeader();
  }

  if (!PRODUCTS.length) console.warn('Žiadne produkty');
  buildChrome();
  window.addEventListener('hashchange', render);
  render();
})();

/* ГРАФИТ — core: state, router, chrome, cart, helpers */
window.GF = (function () {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => new Intl.NumberFormat('ru-RU').format(Math.round(Number(n) || 0)) + ' ₽';
  const num = (n) => new Intl.NumberFormat('ru-RU').format(Math.round(Number(n) || 0));
  const date = (s) => new Date(s).toLocaleDateString('ru-RU', { day: '2-digit', month: 'long', year: 'numeric' });
  const dateShort = (s) => new Date(s).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });

  const P = {
    cart: '<path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.3 2.3A1 1 0 0 0 5.4 17H17M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm8 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1L12 21l7.7-7.6 1.1-1a5.5 5.5 0 0 0 0-7.8Z"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    star: '<path d="m12 2 3 6.5 7 .9-5.1 4.8 1.3 7L12 17.8 5.8 21.2l1.3-7L2 9.4l7-.9L12 2Z"/>',
    truck: '<path d="M3 6h11v11H3zM14 10h4l3 3v4h-7zM7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="1"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3"/>',
    box: '<path d="m12 2 9 5-9 5-9-5 9-5ZM3 7v10l9 5 9-5V7M12 12v10"/>',
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    compare: '<path d="M4 20V9M10 20V4M16 20v-7M22 20V7"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/>',
    pin: '<path d="M21 10c0 7-9 12-9 12S3 17 3 10a9 9 0 1 1 18 0Z"/><circle cx="12" cy="10" r="3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
    chart: '<path d="M3 3v18h18M7 15l4-5 3 3 5-7"/>',
    package: '<path d="m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5M12 12v10"/>',
    tag: '<path d="M20.6 13.4 12 22l-9-9V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 17l9 5 9-5"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0 5 5l-9.4 9.4a2.8 2.8 0 0 1-4-4l9.4-9.4a4 4 0 0 0-1-1Z"/>',
    building: '<rect x="4" y="2" width="16" height="20" rx="1"/><path d="M9 22v-4h6v4M8 6h2M14 6h2M8 10h2M14 10h2M8 14h2M14 14h2"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z"/><path d="M14 2v6h6"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    alert: '<path d="M12 3 2 20h20L12 3ZM12 9v5M12 17h.01"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5"/>',
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    wallet: '<rect x="2" y="5" width="20" height="15" rx="2"/><path d="M2 10h20M16 15h2"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7 19.4a1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H1a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 2.6 7a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 8 2.6h.1A2 2 0 1 1 12 1v.1A1.7 1.7 0 0 0 15 2.6a1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>'
  };
  const icon = (name, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.box}</svg>`;

  const state = {
    categories: [], settings: {}, statuses: [], user: null, articles: [], featured: {},
    cart: JSON.parse(localStorage.getItem('gf_cart') || '[]'),
    favorites: JSON.parse(localStorage.getItem('gf_fav') || '[]'),
    compare: JSON.parse(localStorage.getItem('gf_compare') || '[]'),
    searchHistory: JSON.parse(localStorage.getItem('gf_search') || '[]'),
    routes: [], mountFns: [], current: null, lastQuery: null
  };
  const persist = () => {
    localStorage.setItem('gf_cart', JSON.stringify(state.cart));
    localStorage.setItem('gf_fav', JSON.stringify(state.favorites));
    localStorage.setItem('gf_compare', JSON.stringify(state.compare));
    localStorage.setItem('gf_search', JSON.stringify(state.searchHistory));
  };

  async function api(url, opts = {}) {
    const res = await fetch(url, Object.assign({ credentials: 'same-origin', headers: { 'Content-Type': 'application/json' } }, opts,
      opts.body ? { body: typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body) } : {}));
    let data;
    try { data = await res.json(); } catch (e) { data = {}; }
    if (!res.ok) throw new Error(data.error || 'Ошибка запроса (' + res.status + ')');
    return data;
  }

  // ------------------------------------------------------------- cart / lists
  const cart = {
    all: () => state.cart,
    count: () => state.cart.reduce((s, i) => s + i.qty, 0),
    total: () => state.cart.reduce((s, i) => s + i.price * i.qty, 0),
    add(product, qty = 1, quiet = false) {
      if (!product) return;
      if (!canBuy(product)) { if (!quiet) toast('Товар недоступен для заказа', 'error'); return; }
      const found = state.cart.find(i => i.id === product.id);
      if (found) found.qty = Math.min(99, found.qty + qty);
      else state.cart.push({ id: product.id, name: product.name, slug: product.slug || '', sku: product.sku, price: product.price, image: product.image, qty, configId: product.configId || null });
      persist(); refreshChrome(); if (!quiet) toast('«' + product.name + '» добавлен в корзину', 'success');
    },
    setQty(id, qty) {
      const i = state.cart.find(x => x.id === id);
      if (!i) return;
      i.qty = Math.max(1, Math.min(99, qty));
      persist(); refreshChrome();
    },
    remove(id) { state.cart = state.cart.filter(x => x.id !== id); persist(); refreshChrome(); },
    clear() { state.cart = []; persist(); refreshChrome(); }
  };
  const canBuy = p => p && p.availability && (p.availability.state === 'in_stock' || (p.availability.state === 'order' && p.availability.supplierConfirmed));
  const availability = p => {
    if (!p || !p.availability) return { label: 'Нет данных', cls: 'status-out' };
    const a = p.availability;
    if (a.state === 'in_stock') return { label: `В наличии · ${a.qty} шт.`, cls: 'status-in' };
    if (a.state === 'order' && a.supplierConfirmed) return { label: `Под заказ · ${a.leadDays || 3} дн.`, cls: 'status-order' };
    if (a.state === 'expected') return { label: 'Ожидается поступление', cls: 'status-expected' };
    return { label: 'Нет в наличии', cls: 'status-out' };
  };
  const fav = {
    has: id => state.favorites.includes(id),
    toggle(id) {
      const i = state.favorites.indexOf(id);
      if (i >= 0) { state.favorites.splice(i, 1); toast('Удалено из избранного'); }
      else { state.favorites.push(id); toast('Добавлено в избранное', 'success'); }
      persist(); refreshChrome();
      $$('[data-fav]').forEach(el => { if (el.dataset.fav === id) el.classList.toggle('active', fav.has(id)); });
    }
  };
  const compare = {
    has: id => state.compare.includes(id),
    toggle(id) {
      const i = state.compare.indexOf(id);
      if (i >= 0) state.compare.splice(i, 1);
      else { if (state.compare.length >= 4) { toast('Можно сравнить не более 4 товаров', 'error'); return; } state.compare.push(id); toast('Добавлено к сравнению', 'success'); }
      persist(); refreshChrome();
      $$('[data-compare]').forEach(el => { if (el.dataset.compare === id) el.classList.toggle('active', compare.has(id)); });
    }
  };

  // ------------------------------------------------------------- UI helpers
  function toast(text, type = '') {
    const root = $('#toast-root');
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.textContent = text;
    root.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(8px)'; setTimeout(() => el.remove(), 300); }, 3200);
  }
  function modal(html, opts = {}) {
    closeModal();
    const root = $('#modal-root');
    root.innerHTML = `<div class="modal ${opts.class || ''}" data-modal-overlay><div class="modal-box" role="dialog" aria-modal="true">${html}</div></div>`;
    document.body.classList.add('no-scroll');
    const box = $('.modal', root);
    box.addEventListener('click', e => { if (e.target === box && opts.dismiss !== false) closeModal(); });
    $$('[data-close-modal]', root).forEach(b => b.addEventListener('click', closeModal));
    return box;
  }
  function closeModal() { $('#modal-root').innerHTML = ''; document.body.classList.remove('no-scroll'); }
  function drawer(html, opts = {}) {
    closeDrawer();
    $('#drawer-root').innerHTML = `<div class="overlay" data-overlay></div><div class="drawer"><div class="drawer-head">${opts.title ? `<h3>${esc(opts.title)}</h3>` : '<span></span>'}<button class="icon-btn" data-close-drawer aria-label="Закрыть">${icon('close')}</button></div><div class="drawer-body">${html}</div></div>`;
    document.body.classList.add('no-scroll');
    requestAnimationFrame(() => { $('.drawer', $('#drawer-root')).classList.add('open'); $('.overlay', $('#drawer-root')).classList.add('open'); });
    $('[data-overlay]').addEventListener('click', closeDrawer);
    $$('[data-close-drawer]').forEach(b => b.addEventListener('click', closeDrawer));
  }
  function closeDrawer() { $('#drawer-root').innerHTML = ''; document.body.classList.remove('no-scroll'); }

  function seo({ title, description, canonical, jsonld, image } = {}) {
    if (title) { document.title = title; setMeta('og:title', title, 'property'); }
    if (description) { setMeta('description', description); setMeta('og:description', description, 'property'); }
    let c = $('link[rel=canonical]'); if (!c) { c = document.createElement('link'); c.rel = 'canonical'; document.head.appendChild(c); }
    c.href = location.origin + (canonical || location.pathname);
    setMeta('og:url', location.origin + location.pathname, 'property');
    if (image) setMeta('og:image', image, 'property');
    let old = $('#page-jsonld'); if (old) old.remove();
    if (jsonld) { const s = document.createElement('script'); s.type = 'application/ld+json'; s.id = 'page-jsonld'; s.textContent = JSON.stringify(jsonld); document.head.appendChild(s); }
  }
  function setMeta(name, content, attr = 'name') {
    let el = document.head.querySelector(`meta[${attr}="${name}"]`);
    if (!el) { el = document.createElement('meta'); el.setAttribute(attr, name); document.head.appendChild(el); }
    el.setAttribute('content', content);
  }

  function breadcrumbs(items) {
    return `<div class="breadcrumbs">${items.map((x, i) => x.url ? `<a href="${x.url}">${esc(x.label)}</a><span>/</span>` : `<span>${esc(x.label)}</span>`).join('')}</div>`;
  }
  function sectionHead(eyebrow, title, sub, link) {
    return `<div class="section-head"><div><div class="eyebrow">${eyebrow}</div><h2>${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}</div>${link ? `<a class="link-arrow" href="${link.url}">${esc(link.label)} ${icon('arrow')}</a>` : ''}</div>`;
  }
  function productCard(p, opts = {}) {
    if (!p) return '';
    const a = availability(p), buy = canBuy(p);
    const disc = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
    return `<article class="product-card ${opts.list ? 'list-view' : ''}" data-product="${esc(p.id)}">
      <a class="pc-media" href="/product/${esc(p.slug)}" aria-label="${esc(p.name)}">
        <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" width="400" height="300">
        <div class="pc-badges">${p.isSale ? '<span class="badge badge-sale">Скидка</span>' : ''}${p.isNew ? '<span class="badge badge-new">Новинка</span>' : ''}${p.isPopular ? '<span class="badge badge-hit">Хит</span>' : ''}</div>
        ${disc ? `<span class="pc-discount">−${disc}%</span>` : ''}
      </a>
      <button class="pc-fav ${fav.has(p.id) ? 'active' : ''}" data-fav="${esc(p.id)}" aria-label="В избранное">${icon('heart')}</button>
      <div class="pc-body">
        <div class="pc-sku">${esc(p.sku)}</div>
        <a class="pc-name" href="/product/${esc(p.slug)}">${esc(p.name)}</a>
        <div class="pc-specs">${(p.shortSpecs || []).slice(0, 2).map(s => `<span>${esc(s)}</span>`).join('')}</div>
        <div class="pc-status status ${a.cls}">${esc(a.label)}</div>
        <div class="pc-bottom">
          <div class="pc-price"><del>${p.oldPrice ? money(p.oldPrice) : ''}</del><strong>${money(p.price)}</strong></div>
          <button class="btn-add" data-add="${esc(p.id)}" data-product-json="${esc(JSON.stringify({ id: p.id, name: p.name, slug: p.slug, sku: p.sku, price: p.price, image: p.image, availability: p.availability }))}" ${buy ? '' : 'disabled'} title="${buy ? 'В корзину' : 'Недоступно'}">${icon('plus')}</button>
        </div>
      </div>
    </article>`;
  }
  function productGrid(items, opts = {}) {
    if (!items || !items.length) return `<div class="empty-state">${icon('box')}<h3>Товары не найдены</h3><p>Попробуйте изменить параметры фильтрации или поисковый запрос.</p></div>`;
    return `<div class="products-grid ${opts.cols === 3 ? 'cols-3' : ''} ${opts.list ? 'list-view' : ''}">${items.map(p => productCard(p, opts)).join('')}</div>`;
  }

  // ------------------------------------------------------------- chrome
  const navLinks = [
    { url: '/catalog', label: 'Каталог', catalog: true },
    { url: '/computers', label: 'Готовые ПК' },
    { url: '/configurator', label: 'Конфигуратор' },
    { url: '/upgrade', label: 'Апгрейд' },
    { url: '/business', label: 'Для бизнеса' }
  ];
  function renderChrome() {
    const s = state.settings, phone = s.phone || '+7 (495) 120-40-60';
    $('#topbar').innerHTML = `<div class="container"><div class="tb-left"><span>${icon('pin', '')} ${esc(s.city || 'Москва')}</span><span>${esc(s.hours || 'Пн–Пт 10:00–20:00')}</span></div><div class="tb-right"><a href="/business">Корпоративным клиентам</a><a href="/delivery">Доставка и оплата</a><a href="/warranty">Гарантия</a><a href="tel:${phone.replace(/[^\d+]/g, '')}">${esc(phone)}</a></div></div>`;
    $('#topbar svg').style && ($('#topbar svg').style.cssText = 'width:12px;height:12px;vertical-align:-2px;margin-right:4px');
    const path = location.pathname;
    $('#header').innerHTML = `<div class="container header-main">
      <button class="icon-btn mobile-toggle" data-open-menu aria-label="Меню">${icon('menu')}</button>
      <a class="logo" href="/" aria-label="ГРАФИТ — главная"><span class="logo-mark"><svg viewBox="0 0 24 24" fill="none"><path d="M5 5h14v4H9v3h8v4H9v3H5V5Z" fill="#15100E"/></svg></span><span class="logo-text">ГРАФИТ<small>COMPUTER SYSTEMS</small></span></a>
      <nav class="main-nav">${navLinks.map(l => `<a href="${l.url}" class="${l.catalog ? 'nav-catalog' : ''} ${path === l.url ? 'active' : ''}" ${l.catalog ? 'data-mega-toggle' : ''}>${esc(l.label)}${l.catalog ? icon('chevronDown', '') : ''}</a>`).join('')}</nav>
      <div class="search-box"><input id="search-input" type="search" autocomplete="off" placeholder="Поиск по названию, модели, артикулу..." aria-label="Поиск"><span class="s-icon">${icon('search')}</span><div id="search-suggest" class="search-suggest hidden"></div></div>
      <button class="icon-btn mobile-search-toggle" data-open-search aria-label="Поиск">${icon('search')}</button>
      <div class="header-actions">
        <a class="icon-btn hide-sm" href="/favorites" title="Избранное">${icon('heart')}${state.favorites.length ? `<span class="count">${state.favorites.length}</span>` : ''}</a>
        <a class="icon-btn hide-sm" href="/compare" title="Сравнение">${icon('compare')}${state.compare.length ? `<span class="count">${state.compare.length}</span>` : ''}</a>
        <a class="icon-btn" href="/cart" title="Корзина">${icon('cart')}<span class="count" id="cart-count" ${cart.count() ? '' : 'style="display:none"'}>${cart.count()}</span></a>
        <a class="icon-btn hide-md" href="/account" title="Личный кабинет">${icon('user')}</a>
        <div class="header-phone"><a href="tel:${phone.replace(/[^\d+]/g, '')}">${esc(phone)}</a><span>Ежедневно, 10:00–20:00</span></div>
      </div>
      <div class="mega" id="mega">${megaHtml()}</div>
    </div>`;
    $$('.main-nav svg', $('#header')).forEach(sv => sv.style.cssText = 'width:13px;height:13px;opacity:.6');
    $('#catbar').innerHTML = `<div class="container catbar-inner">${state.categories.map(c => `<a href="${c.path}">${esc(c.short || c.name)}</a>`).join('')}<a href="/custom-build">Индивидуальная сборка</a></div>`;
    $('#footer').innerHTML = footerHtml();
    $('#mobilebar').innerHTML = [
      { url: '/', label: 'Главная', i: 'home' }, { url: '/catalog', label: 'Каталог', i: 'grid' },
      { url: '/configurator', label: 'Сборка', i: 'sliders' }, { url: '/cart', label: 'Корзина', i: 'cart' },
      { url: '/account', label: 'Кабинет', i: 'user' }
    ].map(x => `<a href="${x.url}" class="${path === x.url ? 'active' : ''}">${icon(x.i)}<span>${x.label}</span></a>`).join('');
    bindChrome();
  }
  function megaHtml() {
    const c = state.categories;
    const groups = [
      { title: 'Компьютеры', cats: c.filter(x => x.group === 'computers') },
      { title: 'Комплектующие', cats: c.filter(x => x.group === 'components').slice(0, 5) },
      { title: 'Комплектующие', cats: c.filter(x => x.group === 'components').slice(5) },
      { title: 'Устройства', cats: c.filter(x => x.group === 'devices') }
    ];
    return `<div class="container"><div class="mega-grid">${groups.map(g => `<div class="mega-col"><h5>${g.title}</h5>${g.cats.map(x => `<a href="${x.path}"><img src="${x.image}" alt="" loading="lazy">${esc(x.name)}</a>`).join('')}${g.title === 'Устройства' ? '<a href="/network">Сетевое оборудование</a>' : ''}</div>`).join('')}
      <div class="mega-feature"><img src="/img/pc-gaming.webp" alt=""><div><div class="eyebrow">Сервис</div><h4 style="margin:10px 0 6px">Соберём под ваши задачи</h4><p class="text-sm muted">Подбор конфигурации, сборка и тестирование</p><a class="link-arrow mt-8" href="/custom-build">Подробнее ${icon('arrow')}</a></div></div>
    </div></div>`;
  }
  function footerHtml() {
    const s = state.settings;
    return `<div class="container"><div class="footer-top">
      <div class="footer-brand"><a class="logo" href="/"><span class="logo-mark"><svg viewBox="0 0 24 24" fill="none"><path d="M5 5h14v4H9v3h8v4H9v3H5V5Z" fill="#15100E"/></svg></span><span class="logo-text">ГРАФИТ<small>COMPUTER SYSTEMS</small></span></a>
        <p>Компьютерная техника, комплектующие и готовые системы собственной сборки. Индивидуальная комплектация и поставки для организаций.</p>
        <div class="fb-contacts"><a href="tel:${(s.phone || '').replace(/[^\d+]/g, '')}">${esc(s.phone || '')}</a><br><a href="mailto:${esc(s.email || '')}">${esc(s.email || '')}</a><br><span class="muted">${esc(s.address || '')}</span></div></div>
      <div class="footer-col"><h5>Каталог</h5><a href="/catalog">Весь каталог</a><a href="/computers">Готовые компьютеры</a><a href="/gaming">Игровые ПК</a><a href="/workstations">Рабочие станции</a><a href="/components">Комплектующие</a><a href="/laptops">Ноутбуки</a><a href="/monitors">Мониторы</a></div>
      <div class="footer-col"><h5>Сервисы</h5><a href="/configurator">Конфигуратор ПК</a><a href="/custom-build">Индивидуальная сборка</a><a href="/upgrade">Апгрейд компьютера</a><a href="/business">Для бизнеса</a><a href="/blog">Статьи и обзоры</a></div>
      <div class="footer-col"><h5>Информация</h5><a href="/about">О компании</a><a href="/delivery">Доставка и оплата</a><a href="/warranty">Гарантия</a><a href="/contacts">Контакты</a><a href="/account">Личный кабинет</a><a href="/admin">Административная панель</a></div>
    </div><div class="footer-bottom"><span>© 2014–2026 ГРАФИТ. Все права защищены. Информация на сайте не является публичной офертой.</span><span><a href="/delivery">Доставка</a> · <a href="/warranty">Гарантия</a> · <a href="/contacts">Контакты</a> · Политика конфиденциальности (152-ФЗ)</span></div></div>`;
  }
  function refreshChrome() {
    const el = $('#cart-count');
    if (el) { el.textContent = cart.count(); el.style.display = cart.count() ? '' : 'none'; }
    const f = $('a[href="/favorites"] .count'), c = $('a[href="/compare"] .count');
    if (f) { f.textContent = state.favorites.length; f.style.display = state.favorites.length ? '' : 'none'; }
    if (c) { c.textContent = state.compare.length; c.style.display = state.compare.length ? '' : 'none'; }
    $$('.pc-fav').forEach(b => b.classList.toggle('active', fav.has(b.dataset.fav)));
  }

  function bindChrome() {
    const mega = $('#mega');
    const tog = $('[data-mega-toggle]');
    if (tog) {
      tog.addEventListener('click', e => { e.preventDefault(); mega.classList.toggle('open'); });
      mega.addEventListener('mouseleave', () => mega.classList.remove('open'));
      document.addEventListener('click', e => { if (!e.target.closest('#mega') && !e.target.closest('[data-mega-toggle]')) mega.classList.remove('open'); });
    }
    const input = $('#search-input');
    if (input) {
      let t;
      input.addEventListener('input', () => {
        clearTimeout(t);
        const q = input.value.trim();
        if (!q) { $('#search-suggest').classList.add('hidden'); return; }
        t = setTimeout(async () => {
          try {
            const data = await api('/api/search?q=' + encodeURIComponent(q));
            const box = $('#search-suggest');
            const hist = state.searchHistory.filter(x => x.toLowerCase().includes(q.toLowerCase())).slice(0, 2);
            box.innerHTML = (hist.length ? `<div class="suggest-head">История запросов</div>${hist.map(x => `<a class="suggest-item" href="/search?q=${encodeURIComponent(x)}"><span class="s-name">${esc(x)}</span></a>`).join('')}` : '') +
              `<div class="suggest-head">Товары</div>` + (data.items.length ? data.items.map(p => `<a class="suggest-item" href="/product/${esc(p.slug)}"><img src="${esc(p.image)}" alt=""><span class="s-name">${esc(p.name)}<br><span class="text-xs muted">${esc(p.sku)}</span></span><span class="s-price">${money(p.price)}</span></a>`).join('') : '<div class="suggest-item muted text-sm">Ничего не найдено</div>') +
              `<a class="suggest-item" href="/search?q=${encodeURIComponent(q)}"><span class="s-name accent">Все результаты по запросу «${esc(q)}» →</span></a>`;
            box.classList.remove('hidden');
          } catch (e) { /* ignore */ }
        }, 220);
      });
      input.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          const q = input.value.trim();
          if (q) { rememberSearch(q); go('/search?q=' + encodeURIComponent(q)); }
        }
        if (e.key === 'Escape') $('#search-suggest').classList.add('hidden');
      });
      input.addEventListener('blur', () => setTimeout(() => { const b = $('#search-suggest'); if (b) b.classList.add('hidden'); }, 180));
      document.addEventListener('click', e => { if (!e.target.closest('.search-box')) { const b = $('#search-suggest'); if (b) b.classList.add('hidden'); } });
    }
    $$('[data-open-menu]').forEach(b => b.addEventListener('click', openMenu));
    $$('[data-open-search]').forEach(b => b.addEventListener('click', openSearch));
  }
  function rememberSearch(q) {
    state.searchHistory = [q].concat(state.searchHistory.filter(x => x !== q)).slice(0, 6);
    persist();
  }
  function openMenu() {
    modal(`<div class="modal-head"><h3>Меню</h3><button class="icon-btn" data-close-modal>${icon('close')}</button></div><div class="modal-body" style="padding-top:6px">
      ${navLinks.map(l => `<a class="md-link" style="display:flex;justify-content:space-between;padding:14px 0;border-bottom:1px solid var(--line);font-size:15px" href="${l.url}">${esc(l.label)} ${icon('chevron')}</a>`).join('')}
      <div class="mt-16"><div class="eyebrow">Категории</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:12px">${state.categories.map(c => `<a class="text-sm muted" href="${c.path}">${esc(c.short || c.name)}</a>`).join('')}</div></div>
      <div class="mt-24"><div class="eyebrow">Информация</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:12px"><a class="text-sm muted" href="/about">О компании</a><a class="text-sm muted" href="/delivery">Доставка</a><a class="text-sm muted" href="/warranty">Гарантия</a><a class="text-sm muted" href="/contacts">Контакты</a></div></div>
      <a class="btn btn-primary btn-block mt-24" href="/catalog">Открыть каталог</a>
    </div>`);
  }
  function openSearch() {
    modal(`<div class="modal-head"><h3>Поиск по каталогу</h3><button class="icon-btn" data-close-modal>${icon('close')}</button></div>
      <div class="modal-body"><div class="field"><input id="mobile-search-input" placeholder="Например: Ryzen 7 7800X3D" autofocus></div>
      ${state.searchHistory.length ? `<div class="mt-16"><div class="eyebrow">Недавние запросы</div><div class="chip-choices mt-8">${state.searchHistory.map(q => `<a class="chip-choice" href="/search?q=${encodeURIComponent(q)}">${esc(q)}</a>`).join('')}</div></div>` : ''}
      <button class="btn btn-primary btn-block mt-24" id="mobile-search-go">Найти</button></div>`);
    const goSearch = () => { const q = $('#mobile-search-input').value.trim(); if (q) { rememberSearch(q); closeModal(); go('/search?q=' + encodeURIComponent(q)); } };
    $('#mobile-search-go').addEventListener('click', goSearch);
    $('#mobile-search-input').addEventListener('keydown', e => { if (e.key === 'Enter') goSearch(); });
    $('#mobile-search-input').focus();
  }

  // ------------------------------------------------------------- router
  function register(pattern, handler) { state.routes.push({ rx: new RegExp('^' + pattern + '$'), handler }); }
  function go(url, replace = false) {
    if (url.startsWith('http') || url.startsWith('#')) { location.href = url; return; }
    history[replace ? 'replaceState' : 'pushState']({}, '', url);
    render();
  }
  async function render() {
    closeModal(); closeDrawer();
    const path = decodeURIComponent(location.pathname);
    const query = new URLSearchParams(location.search);
    state.current = path; state.lastQuery = query;
    const app = $('#app');
    let result = null;
    for (const r of state.routes) {
      const m = r.rx.exec(path);
      if (m) { result = { handler: r.handler, params: m.slice(1) }; break; }
    }
    app.innerHTML = `<div class="container section"><div class="skeleton" style="height:60px;width:40%;margin-bottom:30px"></div><div class="grid grid-4">${'<div class="skeleton" style="height:280px;border-radius:10px"></div>'.repeat(4)}</div></div>`;
    try {
      let view;
      if (!result) view = { html: `<div class="container section"><div class="empty-state">${icon('alert')}<h3>Страница не найдена</h3><p>Проверьте адрес или вернитесь в каталог.</p><a class="btn btn-primary mt-16" href="/catalog">В каталог</a></div></div>`, title: 'Страница не найдена — ГРАФИТ' };
      else view = await result.handler(result.params, query);
      if (!view) return;
      app.innerHTML = typeof view === 'string' ? view : view.html;
      if (typeof view === 'object') {
        seo({ title: view.title || 'ГРАФИТ', description: view.description, canonical: view.canonical, jsonld: view.jsonld, image: view.image });
        if (view.mount) view.mount();
      }
      state.mountFns.forEach(f => { try { f(); } catch (e) { console.error(e); } });
      state.mountFns = [];
    } catch (e) {
      console.error(e);
      app.innerHTML = `<div class="container section"><div class="empty-state">${icon('alert')}<h3>Не удалось загрузить страницу</h3><p>${esc(e.message)}</p><button class="btn btn-primary mt-16" onclick="location.reload()">Повторить</button></div></div>`;
    }
    refreshChrome();
    if (!location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }
  const mount = fn => state.mountFns.push(fn);

  function bindGlobal() {
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (a && !a.hasAttribute('data-external') && !a.hasAttribute('download') && a.getAttribute('href').startsWith('/') && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        e.preventDefault(); closeModal(); closeDrawer(); go(a.getAttribute('href')); return;
      }
      const add = e.target.closest('[data-add]');
      if (add) {
        e.preventDefault();
        try { cart.add(JSON.parse(add.dataset.productJson)); } catch (err) { console.error(err); }
        return;
      }
      const f = e.target.closest('[data-fav]');
      if (f) { e.preventDefault(); fav.toggle(f.dataset.fav); return; }
      const c = e.target.closest('[data-compare]');
      if (c) { e.preventDefault(); compare.toggle(c.dataset.compare); return; }
      const close = e.target.closest('[data-close-modal]');
      if (close) closeModal();
      if (e.target.matches('[data-modal-overlay]')) closeModal();
      if (e.target.matches('[data-overlay]')) closeDrawer();
    });
    window.addEventListener('popstate', render);
  }

  // ------------------------------------------------------------- form helpers
  function field(label, name, opts = {}) {
    const req = opts.required ? '<span class="req"> *</span>' : '';
    let input;
    if (opts.type === 'textarea') input = `<textarea name="${name}" id="f_${name}" ${opts.required ? 'required' : ''} placeholder="${esc(opts.placeholder || '')}" rows="${opts.rows || 4}">${esc(opts.value || '')}</textarea>`;
    else if (opts.type === 'select') input = `<select name="${name}" id="f_${name}" ${opts.required ? 'required' : ''}>${(opts.options || []).map(o => `<option value="${esc(o)}" ${opts.value === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    else input = `<input type="${opts.type || 'text'}" name="${name}" id="f_${name}" value="${esc(opts.value || '')}" ${opts.required ? 'required' : ''} placeholder="${esc(opts.placeholder || '')}" ${opts.min !== undefined ? `min="${opts.min}"` : ''} ${opts.step ? `step="${opts.step}"` : ''} ${opts.pattern ? `pattern="${esc(opts.pattern)}"` : ''}>`;
    return `<div class="field ${opts.full ? 'full' : ''}"><label for="f_${name}">${esc(label)}${req}</label>${input}${opts.hint ? `<span class="hint">${esc(opts.hint)}</span>` : ''}</div>`;
  }
  function formValues(form) { return Object.fromEntries(new FormData(form).entries()); }
  function showFormMessage(form, msg, type = 'error') {
    let el = $('.form-message', form);
    if (!el) { el = document.createElement('div'); el.className = 'form-message'; form.prepend(el); }
    el.className = 'form-message show ' + type; el.textContent = msg;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  async function uploadFile(file) {
    if (!file) return null;
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try { const r = await api('/api/upload', { method: 'POST', body: { filename: file.name, data: reader.result } }); resolve({ url: r.url, name: r.name, size: r.size }); }
        catch (e) { reject(e); }
      };
      reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
      reader.readAsDataURL(file);
    });
  }
  function bindRadioCards(root) {
    $$('.radio-card', root).forEach(card => card.addEventListener('click', () => {
      const name = card.querySelector('input').name;
      $$('.radio-card input[name="' + name + '"]', root).forEach(i => i.closest('.radio-card').classList.remove('checked'));
      card.classList.add('checked'); card.querySelector('input').checked = true;
    }));
  }
  function bindChipChoices(root, inputName) {
    $$('.chip-choice[data-value]', root).forEach(chip => chip.addEventListener('click', () => {
      const single = chip.dataset.single === '1';
      if (single) $$('.chip-choice[data-value]', root).forEach(c => { if (c.dataset.group === chip.dataset.group) c.classList.remove('active'); });
      chip.classList.toggle('active');
      const input = $(`input[name="${inputName}"]`, root);
      if (input) input.value = $$('.chip-choice.active[data-value]', root).map(c => c.dataset.value).filter((v, i, a) => a.indexOf(v) === i).join(', ');
    }));
  }

  // ------------------------------------------------------------- boot
  async function boot() {
    bindGlobal();
    try {
      const data = await api('/api/bootstrap');
      state.categories = data.categories; state.settings = data.settings; state.statuses = data.statuses;
      state.user = data.user; state.articles = data.articles; state.featured = data.featured;
    } catch (e) { console.error('Bootstrap failed', e); }
    renderChrome();
    // modules register their routes synchronously when their scripts load
    await render();
  }

  return { $, $$, esc, money, num, date, dateShort, icon, state, api, cart, fav, compare, canBuy, availability,
    toast, modal, closeModal, drawer, closeDrawer, seo, breadcrumbs, sectionHead, productCard, productGrid,
    renderChrome, refreshChrome, register, go, render, mount, field, formValues, showFormMessage, uploadFile,
    bindRadioCards, bindChipChoices, rememberSearch, boot, navLinks, closeAll: () => { closeModal(); closeDrawer(); } };
})();

/* ГРАФИТ — storefront pages: home, catalog, product, cart, checkout */
(function () {
  const G = GF, { $, $$, esc, money, icon, api } = G;

  // ------------------------------------------------------------------ shared
  function pageHero({ crumbs, eyebrow, title, text, right }) {
    return `<div class="page-hero"><div class="ph-glow"></div><div class="container">
      ${G.breadcrumbs(crumbs)}
      ${eyebrow ? `<div class="eyebrow">${esc(eyebrow)}</div>` : ''}
      <h1>${title}</h1>${text ? `<p>${text}</p>` : ''}${right || ''}
    </div></div>`;
  }
  function prodJson(p) {
    return esc(JSON.stringify({ id: p.id, name: p.name, slug: p.slug, sku: p.sku, price: p.price, image: p.image, availability: p.availability }));
  }
  function stars(r) { return `<span style="color:var(--amber);letter-spacing:2px">${'★'.repeat(Math.round(r))}</span>`; }
  function infoNote(title, text) {
    return `<div class="info-card"><h4>${title}</h4><p class="text-sm muted mt-8">${text}</p></div>`;
  }

  // ------------------------------------------------------------------ HOME
  async function home() {
    const s = G.state.settings, cats = G.state.categories, f = G.state.featured;
    const byId = id => cats.find(c => c.id === id);
    const catCards = [
      { id: 'pc', path: '/computers', name: 'Готовые компьютеры', desc: 'Собственные сборки, протестированные перед выдачей', big: true },
      { id: 'cpu', path: '/components', name: 'Комплектующие', desc: 'Всё для самостоятельной сборки', big: false },
      { id: 'gpu', path: '/gaming', name: 'Игровые ПК', desc: 'Производительность для 1440p и 4K', big: false },
      { id: 'monitor', path: '/workstations', name: 'Рабочие станции', desc: 'Для графики, CAD и расчётов', big: false },
      { id: 'laptop', path: '/laptops', name: 'Ноутбуки', desc: 'Работа и игры в мобильном формате', big: false },
      { id: 'peripherals', path: '/monitors', name: 'Мониторы', desc: 'Точная цветопередача и частота', big: false },
      { id: 'network', path: '/peripherals', name: 'Периферия', desc: 'Комплектация рабочего места', big: false }
    ];
    const ready = (await api('/api/catalog?category=pc&sort=popular&limit=4')).items;
    const popular = f.popular.filter(p => p.category !== 'pc').slice(0, 4);
    const newItems = f.new.slice(0, 4);
    const sale = f.sale.slice(0, 4);
    const articles = G.state.articles.slice(0, 3);

    const html = `
    <section class="hero"><div class="hero-bg"></div><div class="container hero-inner">
      <div class="hero-badge"><i></i> Москва · собственная сборка с 2014 года</div>
      <h1>${esc(s.heroTitle || 'Компьютерная техника. Индивидуальная комплектация. Собственные сборки.').replace('Собственные сборки.', '<em>Собственные сборки.</em>')}</h1>
      <p>${esc(s.heroText || '')}</p>
      <div class="hero-actions"><a class="btn btn-primary btn-lg" href="/catalog">Перейти в каталог ${icon('arrow')}</a><a class="btn btn-outline btn-lg" href="/configurator">Собрать свой ПК ${icon('sliders')}</a></div>
      <div class="hero-stats"><div><strong>12 лет</strong><span>на рынке компьютерной техники</span></div><div><strong>8 400+</strong><span>собранных конфигураций</span></div><div><strong>до 3 лет</strong><span>гарантии на сборки ГРАФИТ</span></div></div>
    </div></section>

    <div class="trust-strip"><div class="container trust-grid">
      <div class="trust-item">${icon('shield')}<div><strong>Проверенная комплектация</strong><span>Стресс-тест каждой системы</span></div></div>
      <div class="trust-item">${icon('truck')}<div><strong>Доставка по Москве</strong><span>и в регионы ТК</span></div></div>
      <div class="trust-item">${icon('wrench')}<div><strong>Подбор под задачи</strong><span>2–3 варианта спецификации</span></div></div>
      <div class="trust-item">${icon('building')}<div><strong>Поставки для бизнеса</strong><span>Договор, счёт, закрывающие документы</span></div></div>
    </div></div>

    <section class="section"><div class="container">
      ${G.sectionHead('Каталог', 'Выберите направление', 'От готовых систем до отдельных комплектующих — всё в одном каталоге с фильтрами по характеристикам.', { url: '/catalog', label: 'Весь каталог' })}
      <div class="cat-bento">${catCards.map(c => `<a class="cat-card ${c.big ? 'big' : ''}" href="${c.path}"><img src="${byId(c.id).image}" alt="${esc(c.name)}" loading="lazy"><span class="cat-arrow">${icon('arrow')}</span><div class="cat-count">${esc(byId(c.id).name)}</div><h3>${esc(c.name)}</h3><p>${esc(c.desc)}</p></a>`).join('')}</div>
    </div></section>

    <section class="section" style="background:var(--bg-2);border-top:1px solid var(--line);border-bottom:1px solid var(--line)"><div class="container">
      ${G.sectionHead('Готовые решения', 'Компьютеры собственной сборки', 'Каждая конфигурация собрана, протестирована и готова к работе.', { url: '/computers', label: 'Все готовые ПК' })}
      <div class="products-grid">${ready.map(p => G.productCard(p)).join('')}</div>
    </div></section>

    <section class="section"><div class="container">
      <div class="split-banner"><div class="sb-text">
        <div class="eyebrow">Индивидуальная сборка</div>
        <h2>Компьютер под ваши задачи, а не из коробки</h2>
        <p>Расскажите, для чего нужен компьютер и какой бюджет. Мы подготовим 2–3 варианта спецификации — экономичный, оптимальный и производительный — с пояснениями по каждому компоненту.</p>
        <ul class="sb-list"><li>Подбор под игры, монтаж, 3D, разработку</li><li>Проверка совместимости компонентов</li><li>Прозрачная смета без навязанных позиций</li><li>Сборка, тестирование и гарантия</li></ul>
        <a class="btn btn-primary btn-lg" href="/custom-build">Собрать компьютер ${icon('arrow')}</a>
        <div class="stat-row"><div><strong>2–3</strong><span>варианта конфигурации</span></div><div><strong>1 день</strong><span>на подготовку сметы</span></div><div><strong>3 года</strong><span>гарантия на сборку</span></div></div>
      </div><div class="sb-img"><img src="/img/pc-gaming.webp" alt="Сборка компьютера ГРАФИТ" loading="lazy"></div></div>
    </div></section>

    <section class="section" style="background:var(--bg-2);border-top:1px solid var(--line);border-bottom:1px solid var(--line)"><div class="container">
      ${G.sectionHead('Витрина', 'Популярное, новинки и предложения', '', null)}
      <div class="admin-tabs" style="border:0;margin-bottom:22px" id="home-tabs">
        <button class="active" data-tab="popular">Популярные товары</button><button data-tab="new">Новинки</button><button data-tab="sale">Специальные предложения</button>
      </div>
      <div id="home-tab-popular" class="home-tab">${G.productGrid(popular)}</div>
      <div id="home-tab-new" class="home-tab hidden">${G.productGrid(newItems)}</div>
      <div id="home-tab-sale" class="home-tab hidden">${G.productGrid(sale)}</div>
    </div></section>

    <section class="section"><div class="container">
      <div class="split-banner"><div class="sb-img" style="order:2"><img src="/img/pc-workstation.webp" alt="Корпоративные поставки" loading="lazy"></div><div class="sb-text" style="order:1">
        <div class="eyebrow">Для бизнеса / B2B</div>
        <h2>Комплексные поставки техники для организаций</h2>
        <p>Оснащаем офисы, проектные команды и производственные подразделения. Работаем по договору, с безналичной оплатой и полным пакетом закрывающих документов.</p>
        <ul class="sb-list"><li>Оснащение рабочих мест под ключ</li><li>Поставка компьютеров партиями</li><li>Комплектация комплектующих и периферии</li><li>Индивидуальные спецификации и КП</li></ul>
        <a class="btn btn-outline btn-lg" href="/business">Корпоративным клиентам ${icon('arrow')}</a>
      </div></div>
    </div></section>

    <section class="section" style="background:var(--bg-2);border-top:1px solid var(--line)"><div class="container">
      ${G.sectionHead('Почему ГРАФИТ', 'Торговля, а не случайный сервис', 'Мы продаём технику и отвечаем за конфигурацию целиком — от подбора комплектующих до гарантийного сопровождения.')}
      <div class="adv-grid">
        <div class="adv-item"><div class="adv-num">01 / КАТАЛОГ</div><h4>Структурированные характеристики</h4><p>Фильтры по сокету, памяти, габаритам и питанию — подбор по реальным параметрам, а не по названию.</p></div>
        <div class="adv-item"><div class="adv-num">02 / СБОРКА</div><h4>Собственные конфигурации</h4><p>Собираем и тестируем системы в Москве. Каждая сборка проходит проверку стабильности и терморежима.</p></div>
        <div class="adv-item"><div class="adv-num">03 / ПОДБОР</div><h4>Спецификация под задачу</h4><p>Готовим несколько вариантов в рамках бюджета и объясняем, за что платит клиент.</p></div>
        <div class="adv-item"><div class="adv-num">04 / НАЛИЧИЕ</div><h4>Честные остатки</h4><p>Не предлагаем к покупке то, чего нет и что не подтверждено поставщиком.</p></div>
        <div class="adv-item"><div class="adv-num">05 / БИЗНЕС</div><h4>Работа с юридическими лицами</h4><p>Договор, счёт, спецификации, закрывающие документы и поставки партиями по графику.</p></div>
        <div class="adv-item"><div class="adv-num">06 / ГАРАНТИЯ</div><h4>Гарантийное сопровождение</h4><p>Фиксируем комплектацию заказа, сроки гарантии и помогаем с обращениями к поставщикам.</p></div>
      </div>
    </div></section>

    <section class="section"><div class="container">
      ${G.sectionHead('Блог и обзоры', 'Полезное о комплектующих', 'Сравнения, рекомендации по сборке и подборки конфигураций под разные бюджеты.', { url: '/blog', label: 'Все статьи' })}
      <div class="article-grid">${articles.map(a => `<a class="article-card" href="/blog/${esc(a.slug)}"><div class="a-img"><img src="${esc(a.image)}" alt="" loading="lazy"></div><div class="a-body"><div class="article-meta"><span>${esc(a.category)}</span><span>${G.dateShort(a.date)} · ${a.readTime} мин</span></div><h3>${esc(a.title)}</h3><p>${esc(a.excerpt)}</p><div class="a-foot"><span>Читать статью</span>${icon('arrow')}</div></div></a>`).join('')}</div>
    </div></section>

    <section class="section-sm" style="background:var(--panel);border-top:1px solid var(--line)"><div class="container between" style="flex-wrap:wrap;gap:24px">
      <div><div class="eyebrow">Контакты</div><h3 style="margin-top:12px">Есть вопросы по конфигурации?</h3><p class="muted text-sm mt-8">${esc(s.address || '')} · ${esc(s.hours || '')}</p></div>
      <div class="flex gap-12" style="flex-wrap:wrap"><a class="btn btn-outline" href="tel:${(s.phone || '').replace(/[^\d+]/g, '')}">${icon('phone')} ${esc(s.phone || '')}</a><a class="btn btn-primary" href="/contacts">Написать нам ${icon('arrow')}</a></div>
    </div></section>`;

    return {
      html, title: 'ГРАФИТ — компьютерная техника, комплектующие и собственные сборки в Москве',
      description: 'Интернет-магазин компьютерной техники ГРАФИТ: готовые ПК, комплектующие, ноутбуки, мониторы. Индивидуальная сборка, конфигуратор, апгрейд и корпоративные поставки.',
      canonical: '/', image: '/img/hero-pc.webp',
      mount() {
        $$('#home-tabs button').forEach(b => b.addEventListener('click', () => {
          $$('#home-tabs button').forEach(x => x.classList.remove('active')); b.classList.add('active');
          $$('.home-tab').forEach(x => x.classList.add('hidden'));
          $('#home-tab-' + b.dataset.tab).classList.remove('hidden');
        }));
      }
    };
  }

  // ------------------------------------------------------------------ CATALOG
  const CAT_ROUTES = {
    '/catalog': { all: true, hub: true },
    '/components': { categories: 'cpu,gpu,motherboard,ram,storage,psu,case,cooling', hub: true },
    '/computers': { category: 'pc' },
    '/gaming': { category: 'pc', sub: 'Игровой', landing: 'gaming' },
    '/workstations': { category: 'pc', sub: 'Рабочая станция', landing: 'workstation' },
    '/cpu': { category: 'cpu' }, '/gpu': { category: 'gpu' }, '/motherboards': { category: 'motherboard' },
    '/ram': { category: 'ram' }, '/storage': { category: 'storage' }, '/psu': { category: 'psu' },
    '/cases': { category: 'case' }, '/cooling': { category: 'cooling' }, '/laptops': { category: 'laptop' },
    '/monitors': { category: 'monitor' }, '/peripherals': { category: 'peripherals' }, '/network': { category: 'network' }
  };
  const SORTS = [['popular', 'По популярности'], ['price_asc', 'Сначала дешёвые'], ['price_desc', 'Сначала дорогие'], ['new', 'По новизне'], ['rating', 'По рейтингу'], ['discount', 'По размеру скидки']];

  function hubTiles(onlyComponents) {
    const cats = onlyComponents ? G.state.categories.filter(c => c.group === 'components') : G.state.categories;
    return `<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(190px,1fr));margin-bottom:36px">${cats.map(c => `<a href="${c.path}" style="border:1px solid var(--line);border-radius:var(--radius-lg);overflow:hidden;background:var(--panel);transition:.25s" class="hub-tile"><div style="height:96px;overflow:hidden"><img src="${c.image}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover"></div><div style="padding:14px"><div style="font-size:13px;font-weight:600">${esc(c.name)}</div><div class="text-xs muted mt-8">Перейти в раздел →</div></div></a>`).join('')}</div>`;
  }
  function landingBlock(kind) {
    if (kind === 'gaming') return `<div class="split-banner" style="margin-bottom:32px"><div class="sb-text" style="padding:36px"><div class="eyebrow">Игровые системы</div><h2>Сборки, рассчитанные на конкретный FPS</h2><p>Подбираем связку процессора и видеокарты под ваш монитор и игры. Все системы проходят стресс-тест и проверку температур до выдачи.</p><div class="flex gap-12 mt-24" style="flex-wrap:wrap"><a class="btn btn-primary" href="/configurator">Собрать свою конфигурацию</a><a class="btn btn-outline" href="/custom-build">Заказать подбор</a></div></div><div class="sb-img"><img src="/img/pc-gaming.webp" alt="Игровой ПК" loading="lazy"></div></div>`;
    if (kind === 'workstation') return `<div class="split-banner" style="margin-bottom:32px"><div class="sb-text" style="padding:36px"><div class="eyebrow">Рабочие станции</div><h2>Ресурс для монтажа, 3D и расчётов</h2><p>Многопоточные процессоры, большой объём памяти, профессиональные видеокарты и надёжные накопители. Спецификацию согласуем под ваш софт.</p><div class="flex gap-12 mt-24" style="flex-wrap:wrap"><a class="btn btn-primary" href="/business">Запросить спецификацию</a><a class="btn btn-outline" href="/custom-build">Индивидуальная сборка</a></div></div><div class="sb-img"><img src="/img/pc-workstation.webp" alt="Рабочая станция" loading="lazy"></div></div>`;
    return '';
  }
  function facetHtml(f, params) {
    const selected = (params[f.key] || '').split(',').filter(Boolean);
    if (f.type === 'range') {
      const [mn, mx] = (params[f.key] || '').split(':');
      return `<div class="facet"><div class="facet-title">${esc(f.label)} <span>${f.min}–${f.max}</span></div>
        <div class="range-row"><input type="number" data-range="${f.key}" data-bound="min" placeholder="${f.min}" value="${esc(mn || '')}" min="${f.min}" max="${f.max}"><span>—</span><input type="number" data-range="${f.key}" data-bound="max" placeholder="${f.max}" value="${esc(mx || '')}" min="${f.min}" max="${f.max}"></div>
        <div class="range-scale"><span>${f.min} ${esc(f.unit || '')}</span><span>${f.max} ${esc(f.unit || '')}</span></div></div>`;
    }
    const opts = (f.options || []).slice(0, 12);
    return `<div class="facet"><div class="facet-title">${esc(f.label)} <span>${opts.length}</span></div><div class="facet-list">${opts.map(o => `<label><input type="checkbox" data-facet="${f.key}" value="${esc(o.value)}" ${selected.includes(String(o.value)) ? 'checked' : ''}><span>${esc(o.value)}</span><span class="cnt">${o.count}</span></label>`).join('')}</div></div>`;
  }

  async function catalogView(cfg, query) {
    const params = Object.fromEntries(query.entries());
    Object.assign(params, Object.fromEntries(Object.entries(cfg).filter(([k]) => ['category', 'categories', 'sub', 'group'].includes(k))));
    const cat = cfg.category ? G.state.categories.find(c => c.id === cfg.category) : null;
    const data = await api('/api/catalog?' + new URLSearchParams(params));
    const qp = new URLSearchParams(location.search);
    const title = cfg.landing === 'gaming' ? 'Игровые компьютеры' : cfg.landing === 'workstation' ? 'Рабочие станции'
      : cfg.hub && cfg.all ? 'Каталог компьютерной техники' : cfg.hub ? 'Комплектующие для ПК' : (cat ? cat.h1 : 'Каталог');
    const text = cfg.landing === 'gaming' ? 'Готовые игровые системы ГРАФИТ: подобранные связки процессора и видеокарты, проверенные корпуса и блоки питания.' :
      cfg.landing === 'workstation' ? 'Рабочие станции для работы с графикой, монтажа видео, 3D-моделирования и инженерных расчётов.' :
        cat ? cat.description : 'Полный каталог компьютерной техники, комплектующих и готовых систем. Фильтруйте по характеристикам, сравнивайте и заказывайте онлайн.';
    const crumbs = [{ label: 'Главная', url: '/' }, { label: 'Каталог', url: '/catalog' }];
    if (cat && !cfg.hub && !cfg.all) crumbs.push({ label: cat.name });

    const activeChips = Object.entries(Object.fromEntries(query.entries())).filter(([k, v]) => !['sort', 'page', 'limit'].includes(k) && v)
      .map(([k, v]) => `<button data-clear-param="${esc(k)}">${esc(k === 'minPrice' ? 'Цена от' : k === 'maxPrice' ? 'Цена до' : (data.facets.find(f => f.key === k) || { label: k }).label)}: ${esc(v)}</button>`).join('');

    const html = `${pageHero({ crumbs, eyebrow: cat ? 'Категория' : 'Каталог', title: esc(title), text: esc(text) })}
    <div class="container section" style="padding-top:36px">
      ${cfg.hub ? hubTiles(!cfg.all) : ''}
      ${cfg.landing ? landingBlock(cfg.landing) : ''}
      <div class="catalog-layout">
        <aside class="filters" id="filters">
          <h4>Фильтры <button data-reset-filters>Сбросить</button></h4>
          <div class="facet"><div class="facet-title">Цена, ₽ <span>${G.num(data.priceRange.min)}–${G.num(data.priceRange.max)}</span></div>
            <div class="range-row"><input type="number" data-price="min" placeholder="от" value="${esc(qp.get('minPrice') || '')}"><span>—</span><input type="number" data-price="max" placeholder="до" value="${esc(qp.get('maxPrice') || '')}"></div></div>
          ${data.facets.map(f => facetHtml(f, Object.fromEntries(query.entries()))).join('')}
          <div class="facet"><div class="facet-title">Наличие</div><div class="facet-list"><label><input type="checkbox" data-facet="inStock" value="1" ${qp.get('inStock') === '1' ? 'checked' : ''}><span>Доступно к заказу</span></label></div></div>
          <button class="btn btn-outline btn-block mt-16 filters-close" style="display:none" data-close-filters>Показать ${data.total} товаров</button>
        </aside>
        <div>
          <div class="catalog-toolbar">
            <div class="toolbar-left"><span>Найдено <strong style="color:var(--text)">${data.total}</strong> товаров</span><button class="btn btn-ghost btn-sm" data-open-filters style="display:none">${icon('filter')} Фильтры</button></div>
            <div class="toolbar-right"><select class="select" id="sort-select">${SORTS.map(([v, l]) => `<option value="${v}" ${(qp.get('sort') || 'popular') === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
              <div class="view-toggle"><button data-view="grid" class="${localStorage.getItem('gf_view') !== 'list' ? 'active' : ''}" title="Плитка">${icon('grid')}</button><button data-view="list" class="${localStorage.getItem('gf_view') === 'list' ? 'active' : ''}" title="Список">${icon('list')}</button></div></div>
          </div>
          ${activeChips ? `<div class="active-filters">${activeChips}</div>` : ''}
          ${G.productGrid(data.items, { list: localStorage.getItem('gf_view') === 'list', cols: 3 })}
          ${data.pages > 1 ? `<div class="pagination">${Array.from({ length: data.pages }, (_, i) => `<button data-page="${i + 1}" class="${data.page === i + 1 ? 'active' : ''}">${i + 1}</button>`).join('')}</div>` : ''}
          <div class="seo-text"><h3>Как выбрать ${cat ? esc(cat.name.toLowerCase()) : 'компьютерную технику'}</h3><p>${cat ? esc(cat.description) : 'Наш каталог объединяет готовые системы и отдельные комплектующие.'} Все характеристики хранятся структурированно, поэтому фильтры показывают только подходящие позиции. Наличие обновляется после каждого заказа: если товар недоступен и поставка не подтверждена, кнопка «В корзину» заблокирована.</p><p>Нужна помощь с подбором? Воспользуйтесь <a class="accent" href="/configurator">конфигуратором ПК</a> с автоматической проверкой совместимости или <a class="accent" href="/custom-build">закажите индивидуальную сборку</a> — подготовим несколько вариантов в рамках бюджета.</p></div>
        </div>
      </div>
    </div>`;

    return {
      html, title: (cat ? cat.seoTitle : title + ' — купить в Москве | ГРАФИТ'), description: cat ? cat.seoDescription : text,
      canonical: location.pathname,
      jsonld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description: text, numberOfItems: data.total },
      mount() {
        const setParam = (key, value) => {
          const p = new URLSearchParams(location.search);
          if (value === '' || value == null) p.delete(key); else p.set(key, value);
          p.delete('page');
          G.go(location.pathname + (p.toString() ? '?' + p.toString() : ''));
        };
        $$('[data-facet]').forEach(el => el.addEventListener('change', () => {
          const key = el.dataset.facet;
          if (key === 'inStock') { setParam('inStock', el.checked ? '1' : ''); return; }
          const vals = $$(`[data-facet="${key}"]:checked`).map(x => x.value);
          setParam(key, vals.join(','));
        }));
        $$('[data-range]').forEach(el => el.addEventListener('change', () => {
          const key = el.dataset.range;
          const mn = $(`[data-range="${key}"][data-bound=min]`).value;
          const mx = $(`[data-range="${key}"][data-bound=max]`).value;
          setParam(key, (!mn && !mx) ? '' : `${mn}:${mx}`);
        }));
        $$('[data-price]').forEach(el => el.addEventListener('change', () => {
          const mn = $('[data-price=min]').value, mx = $('[data-price=max]').value;
          const p = new URLSearchParams(location.search);
          mn ? p.set('minPrice', mn) : p.delete('minPrice');
          mx ? p.set('maxPrice', mx) : p.delete('maxPrice');
          p.delete('page'); G.go(location.pathname + '?' + p.toString());
        }));
        $$('[data-clear-param]').forEach(b => b.addEventListener('click', () => setParam(b.dataset.clearParam, '')));
        $('[data-reset-filters]').addEventListener('click', () => G.go(location.pathname));
        const ss = $('#sort-select'); if (ss) ss.addEventListener('change', () => setParam('sort', ss.value === 'popular' ? '' : ss.value));
        $$('[data-page]').forEach(b => b.addEventListener('click', () => setParam('page', b.dataset.page)));
        $$('[data-view]').forEach(b => b.addEventListener('click', () => { localStorage.setItem('gf_view', b.dataset.view); G.render(); }));
        const openF = $('[data-open-filters]');
        if (window.innerWidth <= 768) { openF.style.display = 'inline-flex'; }
        openF.addEventListener('click', () => $('#filters').classList.add('mobile-open'));
        $$('[data-close-filters]').forEach(b => b.addEventListener('click', () => $('#filters').classList.remove('mobile-open')));
      }
    };
  }

  // ------------------------------------------------------------------ PRODUCT
  async function productView(params) {
    const slug = params[0];
    const data = await api('/api/product/' + encodeURIComponent(slug));
    const p = data.product, cat = data.category, a = G.availability(p), buy = G.canBuy(p);
    const disc = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
    const attrLabels = Object.keys(p.attrs).map(k => {
      const f = (cat && cat.filters || []).find(x => x.key === k);
      return { label: f ? f.label : k, value: Array.isArray(p.attrs[k]) ? p.attrs[k].join(', ') : String(p.attrs[k]) };
    });
    const thumbs = [p.image, p.image, p.image];
    const html = `<div class="container" style="padding-top:28px;padding-bottom:70px">
      ${G.breadcrumbs([{ label: 'Главная', url: '/' }, { label: 'Каталог', url: '/catalog' }, { label: cat ? cat.name : 'Товар', url: cat ? cat.path : '/catalog' }, { label: p.name }])}
      <div class="product-page mt-24">
        <div class="gallery-wrap"><div class="gallery-main"><img id="gallery-img" src="${esc(p.image)}" alt="${esc(p.name)}"></div>
          <div class="gallery-thumbs">${thumbs.map((t, i) => `<button class="${i === 0 ? 'active' : ''}" data-thumb="${i}"><img src="${esc(t)}" alt="Вид ${i + 1}" style="${i === 1 ? 'transform:scale(1.35)' : i === 2 ? 'transform:scaleX(-1)' : ''}"></button>`).join('')}</div>
          <div class="info-card mt-24"><h4>Комплектация и проверка</h4><p class="text-sm muted mt-8">Товар поставляется в заводской комплектации. Для комплектующих доступна проверка совместимости в конфигураторе, для готовых систем — стресс-тест перед выдачей.</p></div>
        </div>
        <div class="product-info">
          <div class="eyebrow">${esc(cat ? cat.name : 'Товар')}</div>
          <h1>${esc(p.name)}</h1>
          <div class="product-meta"><span class="rating">${stars(p.rating)} ${p.rating.toFixed(1)}</span><span>${p.reviewsCount} отзывов</span><span>Артикул: <span class="mono">${esc(p.sku)}</span></span></div>
          <div class="price-block"><div class="price-line"><span class="price">${money(p.price)}</span>${p.oldPrice ? `<del>${money(p.oldPrice)}</del><span class="save">−${disc}%</span>` : ''}</div>
            <div class="status ${a.cls} mt-16">${esc(a.label)}</div>
            <div class="price-actions"><button class="btn btn-primary btn-lg" data-add="${esc(p.id)}" data-product-json="${prodJson(p)}" ${buy ? '' : 'disabled'}>${icon('cart')} Добавить в корзину</button><button class="btn btn-outline btn-lg" id="buy-now" ${buy ? '' : 'disabled'}>Купить сейчас</button></div>
            <div class="price-foot"><span>${icon('shield')} Гарантия ${p.warrantyMonths} мес.</span><span>${icon('truck')} Доставка по Москве и РФ</span><span>${icon('box')} Самовывоз в Москве</span></div>
          </div>
          <div class="quick-specs">${attrLabels.slice(0, 5).map(x => `<div class="qs-row"><span>${esc(x.label)}</span><span>${esc(x.value)}</span></div>`).join('')}</div>
          <div class="product-actions-row">
            <button data-fav="${esc(p.id)}" class="${G.fav.has(p.id) ? 'active' : ''}">${icon('heart')} В избранное</button>
            <button data-compare="${esc(p.id)}" class="${G.compare.has(p.id) ? 'active' : ''}">${icon('compare')} К сравнению</button>
            ${['cpu', 'gpu', 'motherboard', 'ram', 'storage', 'psu', 'case', 'cooling'].includes(p.category) ? `<button id="use-in-cfg">${icon('sliders')} Использовать в конфигураторе</button>` : ''}
            <a href="${cat ? cat.path : '/catalog'}"><button>${icon('layers')} Смотреть аналоги</button></a>
          </div>
          ${['cpu', 'gpu', 'motherboard', 'ram', 'storage', 'psu', 'case', 'cooling'].includes(p.category) ? `<div class="compat-box"><h4>Совместимость</h4><p class="text-sm muted">Характеристики компонента хранятся структурированно и участвуют в автоматической проверке конфигурации: сокет, тип и объём памяти, форм-фактор, габариты, разъёмы питания и мощность БП.</p><ul><li>Проверка сокета процессора и материнской платы</li><li>Поддержка типа и частоты оперативной памяти</li><li>Габариты видеокарты, кулера и корпуса</li></ul><a class="link-arrow mt-8" href="/configurator">Открыть конфигуратор ${icon('arrow')}</a></div>` : ''}
        </div>
      </div>
      <div class="tabs" id="product-tabs"><button class="active" data-tab="specs">Характеристики</button><button data-tab="desc">Описание</button><button data-tab="delivery">Доставка и гарантия</button><button data-tab="reviews">Отзывы</button></div>
      <div class="tab-panel active" id="tab-specs"><h3>Полные характеристики</h3><table class="spec-table mt-16">${attrLabels.map(x => `<tr><th>${esc(x.label)}</th><td>${esc(x.value)}</td></tr>`).join('')}<tr><th>Гарантия</th><td>${p.warrantyMonths} месяцев</td></tr><tr><th>Артикул</th><td>${esc(p.sku)}</td></tr><tr><th>Производитель / бренд</th><td>${esc(p.brand)}</td></tr></table></div>
      <div class="tab-panel" id="tab-desc"><h3>О товаре</h3><p>${esc(p.description || 'Описание товара готовится. Уточните параметры у менеджера.')}</p><p class="muted">Информация о технических характеристиках предоставлена производителем и не является публичной офертой. Уточняйте совместимость и наличие перед заказом.</p></div>
      <div class="tab-panel" id="tab-delivery"><h3>Доставка и оплата</h3><p>Самовывоз из офиса в Москве, доставка по Москве и отправка транспортной компанией в другие регионы. Оплата банковской картой через платёжный сервис, СБП, по счёту для юридических лиц или при получении — в зависимости от выбранной логистической схемы.</p><h3>Гарантия</h3><p>Гарантийный срок составляет ${p.warrantyMonths} мес. Сохраняйте номер заказа и документы о покупке. По гарантийным вопросам обращайтесь по телефону ${esc(G.state.settings.phone || '')} или на ${esc(G.state.settings.email || '')}.</p><a class="link-arrow mt-16" href="/warranty">Подробные условия гарантии ${icon('arrow')}</a></div>
      <div class="tab-panel" id="tab-reviews"><h3>Отзывы покупателей</h3><p class="muted">Средняя оценка ${p.rating.toFixed(1)} из 5 на основе ${p.reviewsCount} отзывов. Раздел отзывов и рейтингов запланирован в этапе развития проекта.</p>${infoNote('Оставьте отзыв', 'После покупки вы сможете оставить отзыв в личном кабинете — функция появится на следующем этапе.')}</div>
      ${data.similar.length ? `<section class="section" style="padding-bottom:0">${G.sectionHead('Похожие товары', 'В этой же категории', '', { url: cat ? cat.path : '/catalog', label: 'Все товары раздела' })}${G.productGrid(data.similar)}</section>` : ''}
      ${data.related.length ? `<section class="section">${G.sectionHead('Сопутствующие товары', 'Пригодится для сборки', '', null)}${G.productGrid(data.related)}</section>` : ''}
    </div>`;
    return {
      html, title: p.name + ' — купить в Москве, цена | ГРАФИТ',
      description: `${p.name}. ${p.shortSpecs.join(', ')}. Цена ${money(p.price)}, гарантия ${p.warrantyMonths} мес. Наличие и доставка в Москве.`,
      canonical: '/product/' + p.slug, image: p.image,
      jsonld: { '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.sku, image: p.image,
        description: p.description || p.shortSpecs.join(', '), brand: { '@type': 'Brand', name: p.brand },
        offers: { '@type': 'Offer', price: p.price, priceCurrency: 'RUB', availability: buy ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock', url: location.origin + '/product/' + p.slug },
        aggregateRating: { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: p.reviewsCount } },
      mount() {
        $$('[data-thumb]').forEach(b => b.addEventListener('click', () => {
          $$('[data-thumb]').forEach(x => x.classList.remove('active')); b.classList.add('active');
          const i = +b.dataset.thumb, img = $('#gallery-img');
          img.style.transform = i === 1 ? 'scale(1.35)' : i === 2 ? 'scaleX(-1)' : '';
        }));
        $$('#product-tabs button').forEach(b => b.addEventListener('click', () => {
          $$('#product-tabs button').forEach(x => x.classList.remove('active')); b.classList.add('active');
          $$('.tab-panel').forEach(x => x.classList.remove('active')); $('#tab-' + b.dataset.tab).classList.add('active');
        }));
        const bn = $('#buy-now'); if (bn) bn.addEventListener('click', () => { G.cart.add(p); G.go('/checkout'); });
        const uc = $('#use-in-cfg'); if (uc) uc.addEventListener('click', () => { localStorage.setItem('gf_cfg_preset', p.id); G.go('/configurator'); });
      }
    };
  }

  // ------------------------------------------------------------------ CART
  function cartView() {
    const items = G.cart.all();
    const subtotal = G.cart.total();
    const html = `<div class="container" style="padding-top:28px;padding-bottom:80px">
      ${G.breadcrumbs([{ label: 'Главная', url: '/' }, { label: 'Корзина' }])}
      <h1 style="margin:18px 0 30px">Корзина</h1>
      ${items.length ? `<div class="cart-layout"><div>
        <div>${items.map(i => `<div class="cart-item"><a href="${i.slug ? '/product/' + esc(i.slug) : '/catalog'}"><img src="${esc(i.image)}" alt="${esc(i.name)}"></a>
          <div><h4>${esc(i.name)}</h4><div class="ci-meta">${esc(i.sku)}</div>
            <div class="qty mt-8"><button data-qty-minus="${esc(i.id)}">−</button><span>${i.qty}</span><button data-qty-plus="${esc(i.id)}">+</button></div></div>
          <div class="ci-right"><div class="ci-price">${money(i.price * i.qty)}</div><button class="ci-remove" data-remove="${esc(i.id)}">Удалить</button></div></div>`).join('')}</div>
        <div class="between mt-24"><a class="link-arrow" href="/catalog">${icon('arrowLeft')} Продолжить покупки</a><button class="text-link" data-clear-cart>Очистить корзину</button></div>
      </div><aside><div class="summary-card"><h3>Итого</h3>
        <div class="summary-row mt-16"><span>Товары (${G.cart.count()})</span><span>${money(subtotal)}</span></div>
        <div class="summary-row" id="discount-row" style="display:none"><span>Скидка по промокоду</span><span id="discount-val" style="color:var(--accent)"></span></div>
        <div class="summary-row"><span>Доставка</span><span>рассчитывается при оформлении</span></div>
        <div class="summary-row total"><span>Итого</span><strong id="cart-total">${money(subtotal)}</strong></div>
        <div class="promo-input"><input id="promo-input" placeholder="Промокод"><button class="btn btn-ghost btn-sm" id="promo-apply">Применить</button></div>
        <div class="form-note mb-16" id="promo-note">Попробуйте промокод GRAFIT10 — скидка 10% на заказ.</div>
        <a class="btn btn-primary btn-block btn-lg" href="/checkout">Перейти к оформлению ${icon('arrow')}</a>
        <p class="form-note mt-16">Оформление заказа доступно без регистрации. Данные банковской карты обрабатываются платёжным сервисом и не хранятся на сайте.</p>
      </div></aside></div>` : `<div class="empty-state">${icon('cart')}<h3>Корзина пуста</h3><p>Добавьте товары из каталога или соберите конфигурацию в конфигураторе.</p><div class="flex gap-12 center mt-24" style="flex-wrap:wrap"><a class="btn btn-primary" href="/catalog">Перейти в каталог</a><a class="btn btn-outline" href="/configurator">Собрать ПК</a></div></div>`}
    </div>`;
    return {
      html, title: 'Корзина — ГРАФИТ', description: 'Корзина заказа в интернет-магазине ГРАФИТ.',
      mount() {
        $$('[data-qty-minus]').forEach(b => b.addEventListener('click', () => { G.cart.setQty(b.dataset.qtyMinus, G.cart.all().find(i => i.id === b.dataset.qtyMinus).qty - 1); G.render(); }));
        $$('[data-qty-plus]').forEach(b => b.addEventListener('click', () => { G.cart.setQty(b.dataset.qtyPlus, G.cart.all().find(i => i.id === b.dataset.qtyPlus).qty + 1); G.render(); }));
        $$('[data-remove]').forEach(b => b.addEventListener('click', () => { G.cart.remove(b.dataset.remove); G.render(); }));
        const cc = $('[data-clear-cart]'); if (cc) cc.addEventListener('click', () => { G.cart.clear(); G.render(); });
        const apply = $('#promo-apply');
        if (apply) apply.addEventListener('click', async () => {
          const code = $('#promo-input').value.trim();
          if (!code) return;
          try {
            const r = await api('/api/validate-promo', { method: 'POST', body: { code } });
            if (r.valid) {
              sessionStorage.setItem('gf_promo', r.code);
              const d = Math.round(G.cart.total() * r.percent / 100);
              $('#discount-row').style.display = 'flex'; $('#discount-val').textContent = '−' + money(d);
              $('#cart-total').textContent = money(G.cart.total() - d);
              $('#promo-note').textContent = `Промокод ${r.code} применён: скидка ${r.percent}%.`;
              G.toast('Промокод применён', 'success');
            } else { $('#promo-note').textContent = 'Промокод не найден или неактивен.'; G.toast('Промокод не найден', 'error'); }
          } catch (e) { G.toast(e.message, 'error'); }
        });
      }
    };
  }

  // ------------------------------------------------------------------ CHECKOUT
  function checkoutView() {
    const items = G.cart.all();
    if (!items.length) return { html: `<div class="container section"><div class="empty-state">${icon('cart')}<h3>Корзина пуста</h3><p>Добавьте товары перед оформлением заказа.</p><a class="btn btn-primary mt-16" href="/catalog">В каталог</a></div></div>`, title: 'Оформление заказа — ГРАФИТ' };
    const subtotal = G.cart.total();
    const promo = sessionStorage.getItem('gf_promo') || '';
    const discount = promo ? Math.round(subtotal * (promo === 'GRAFIT10' ? 10 : 5) / 100) : 0;
    const deliveries = [
      ['Самовывоз из офиса в Москве', 'Бесплатно · ул. Электрозаводская, 21'],
      ['Доставка по Москве', '490 ₽ · в течение 1–2 дней'],
      ['Транспортная компания в другой регион', '990 ₽ · срок по тарифам ТК']
    ];
    const payments = [
      ['Банковская карта онлайн', 'Через официальный платёжный сервис'],
      ['СБП', 'Оплата по QR-коду'],
      ['Оплата по счёту для юридических лиц', 'Безналичный расчёт, закрывающие документы'],
      ['Оплата при получении', 'Доступна для самовывоза и доставки по Москве']
    ];
    const html = `<div class="container" style="padding-top:28px;padding-bottom:80px">
      ${G.breadcrumbs([{ label: 'Главная', url: '/' }, { label: 'Корзина', url: '/cart' }, { label: 'Оформление заказа' }])}
      <h1 style="margin:18px 0 30px">Оформление заказа</h1>
      <form id="checkout-form"><div class="checkout-grid"><div>
        <div class="form-section"><h3>Контактные данные</h3><p class="fs-sub">Регистрация не требуется — заказ можно оформить как гость.</p>
          <div class="form-grid">${G.field('ФИО', 'name', { required: true, placeholder: 'Иван Петров' })}${G.field('Телефон', 'phone', { required: true, placeholder: '+7 (999) 000-00-00' })}${G.field('Электронная почта', 'email', { required: true, type: 'email', placeholder: 'mail@example.ru' })}${G.field('Город', 'city', { required: true, value: 'Москва' })}${G.field('Адрес доставки', 'address', { full: true, placeholder: 'Улица, дом, квартира / офис' })}</div></div>
        <div class="form-section"><h3>Способ получения</h3><p class="fs-sub">Выберите удобную логистическую схему.</p>
          <div class="radio-cards" style="grid-template-columns:1fr">${deliveries.map(([t, d], i) => `<label class="radio-card ${i === 1 ? 'checked' : ''}"><input type="radio" name="delivery" value="${esc(t)}" ${i === 1 ? 'checked' : ''}><span class="rc-dot"></span><span><strong>${esc(t)}</strong><span>${esc(d)}</span></span></label>`).join('')}</div></div>
        <div class="form-section"><h3>Способ оплаты</h3><p class="fs-sub">Платёжные данные обрабатывает официальный платёжный сервис. Мы не храним данные банковских карт.</p>
          <div class="radio-cards" style="grid-template-columns:1fr">${payments.map(([t, d], i) => `<label class="radio-card ${i === 0 ? 'checked' : ''}"><input type="radio" name="payment" value="${esc(t)}" ${i === 0 ? 'checked' : ''}><span class="rc-dot"></span><span><strong>${esc(t)}</strong><span>${esc(d)}</span></span></label>`).join('')}</div>
          <div class="info-card mt-16" style="margin-bottom:0"><p class="text-sm muted" style="margin:0">Демонстрационный режим: после создания заказа платёжный шлюз не вызывается. Интеграция с платёжным сервисом, онлайн-кассой и уведомлениями подключается на этапе запуска.</p></div></div>
        <div class="form-section">${G.field('Комментарий к заказу', 'comment', { type: 'textarea', placeholder: 'Пожелания по комплектации, времени доставки, документам...' })}</div>
      </div><aside><div class="summary-card"><h3>Ваш заказ</h3>
        <div class="mt-16" style="max-height:220px;overflow-y:auto">${items.map(i => `<div class="between text-sm" style="padding:8px 0;border-bottom:1px solid var(--line);gap:10px"><span style="flex:1">${esc(i.name)}<br><span class="text-xs muted">${i.qty} шт.</span></span><span class="nowrap">${money(i.price * i.qty)}</span></div>`).join('')}</div>
        <div class="summary-row mt-16"><span>Товары</span><span>${money(subtotal)}</span></div>
        ${discount ? `<div class="summary-row"><span>Промокод ${esc(promo)}</span><span style="color:var(--accent)">−${money(discount)}</span></div>` : ''}
        <div class="summary-row" id="delivery-row"><span>Доставка</span><span id="delivery-cost">${money(490)}</span></div>
        <div class="summary-row total"><span>К оплате</span><strong id="checkout-total">${money(subtotal - discount + 490)}</strong></div>
        <button type="submit" class="btn btn-primary btn-block btn-lg mt-16">Подтвердить заказ ${icon('arrow')}</button>
        <p class="form-note mt-16">Нажимая кнопку, вы соглашаетесь с обработкой персональных данных в соответствии с 152-ФЗ.</p>
      </div></aside></div></form>
    </div>`;
    return {
      html, title: 'Оформление заказа — ГРАФИТ', description: 'Оформление заказа без регистрации: доставка по Москве и России, оплата картой, СБП или по счёту.',
      mount() {
        G.bindRadioCards($('#checkout-form'));
        const calc = () => {
          const d = $('#checkout-form [name=delivery]:checked').value;
          const cost = d.includes('Самовывоз') ? 0 : d.includes('Транспортная') ? 990 : 490;
          $('#delivery-cost').textContent = cost ? money(cost) : 'Бесплатно';
          $('#checkout-total').textContent = money(subtotal - discount + cost);
        };
        $$('#checkout-form [name=delivery]').forEach(r => r.addEventListener('change', calc));
        calc();
        $('#checkout-form').addEventListener('submit', async e => {
          e.preventDefault();
          const f = e.target, v = G.formValues(f);
          if (!v.name || !v.phone || !v.email || !v.city) { G.showFormMessage(f, 'Заполните обязательные поля'); return; }
          const btn = f.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Отправляем заказ...';
          try {
            const res = await api('/api/orders', { method: 'POST', body: {
              customer: { name: v.name, phone: v.phone, email: v.email, city: v.city, address: v.address },
              items: G.cart.all().map(i => ({ productId: i.id, qty: i.qty })),
              delivery: v.delivery, payment: v.payment, comment: v.comment,
              promo: sessionStorage.getItem('gf_promo') || '', source: 'Сайт / оформление заказа'
            } });
            G.cart.clear(); sessionStorage.removeItem('gf_promo');
            localStorage.setItem('gf_last_order', JSON.stringify({ number: res.order.number, token: res.order.accessToken }));
            G.go('/order/' + res.order.number + '?token=' + res.order.accessToken);
          } catch (err) { G.showFormMessage(f, err.message); btn.disabled = false; btn.textContent = 'Подтвердить заказ'; }
        });
      }
    };
  }

  async function orderView(params, query) {
    const token = query.get('token') || (JSON.parse(localStorage.getItem('gf_last_order') || '{}').number === params[0] ? JSON.parse(localStorage.getItem('gf_last_order') || '{}').token : '');
    let data;
    try { data = await api('/api/orders/' + encodeURIComponent(params[0]) + '?token=' + encodeURIComponent(token)); }
    catch (e) { return { html: `<div class="container section"><div class="empty-state">${icon('alert')}<h3>Заказ не найден</h3><p>${esc(e.message)}</p><a class="btn btn-primary mt-16" href="/catalog">В каталог</a></div></div>`, title: 'Заказ не найден — ГРАФИТ' }; }
    const o = data.order;
    const html = `<div class="container" style="padding-top:60px;padding-bottom:90px"><div class="order-success">
      <div class="ok-icon">${icon('check')}</div><div class="eyebrow plain">Заказ № ${esc(o.number)}</div>
      <h1 style="margin:16px 0">Спасибо за заказ</h1><p class="muted" style="max-width:520px;margin:0 auto 30px">Мы получили вашу заявку. Менеджер свяжется с вами по телефону ${esc(o.customer.phone)} для подтверждения наличия, сроков и способа оплаты. Информация дублирована на ${esc(o.customer.email)}.</p>
      <div class="flex gap-12 center" style="flex-wrap:wrap"><a class="btn btn-primary" href="/catalog">Продолжить покупки</a>${G.state.user ? '<a class="btn btn-outline" href="/account">В личный кабинет</a>' : ''}</div>
      <div class="info-card mt-48" style="text-align:left;max-width:640px;margin-left:auto;margin-right:auto"><h4>Детали заказа</h4>
        <div class="summary-row"><span>Статус</span><span class="status-tag new">${esc(o.status)}</span></div>
        <div class="summary-row"><span>Получение</span><span>${esc(o.delivery)}</span></div>
        <div class="summary-row"><span>Оплата</span><span>${esc(o.payment)}</span></div>
        <div class="summary-row"><span>Сумма</span><strong>${money(o.total)}</strong></div>
        <div class="mt-16">${o.items.map(i => `<div class="between text-sm" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>${esc(i.name)} × ${i.qty}</span><span>${money(i.price * i.qty)}</span></div>`).join('')}</div>
      </div></div></div>`;
    return { html, title: 'Заказ ' + o.number + ' оформлен — ГРАФИТ', description: 'Заказ принят и передан в обработку.' };
  }

  // ------------------------------------------------------------------ SEARCH / FAV / COMPARE
  async function searchView(params, query) {
    const q = query.get('q') || '';
    if (q) G.rememberSearch(q);
    const data = q ? await api('/api/catalog?q=' + encodeURIComponent(q) + '&limit=24&' + (query.get('sort') ? 'sort=' + query.get('sort') : '')) : { items: [], total: 0 };
    const html = `${pageHero({ crumbs: [{ label: 'Главная', url: '/' }, { label: 'Поиск' }], eyebrow: 'Поиск по каталогу', title: q ? `Результаты по запросу «${esc(q)}»` : 'Поиск по каталогу', text: q ? `Найдено ${data.total} товаров по названию, производителю, модели, артикулу и характеристикам.` : 'Введите запрос в поисковой строке, чтобы найти товар по названию, модели или артикулу.' })}
      <div class="container section">${!q ? `<div class="empty-state">${icon('search')}<h3>Начните поиск</h3><p>Например: «Ryzen 7 7800X3D», «RTX 4070», «DDR5 32» или артикул товара.</p>${G.state.searchHistory.length ? `<div class="mt-24"><div class="eyebrow">Недавние запросы</div><div class="chip-choices mt-8">${G.state.searchHistory.map(x => `<a class="chip-choice" href="/search?q=${encodeURIComponent(x)}">${esc(x)}</a>`).join('')}</div></div>` : ''}</div>` : G.productGrid(data.items, { cols: 3 })}</div>`;
    return { html, title: (q ? `Поиск: ${q}` : 'Поиск по каталогу') + ' — ГРАФИТ', description: 'Результаты поиска по каталогу компьютерной техники ГРАФИТ.' };
  }
  async function favoritesView() {
    const ids = G.state.favorites;
    const data = ids.length ? await api('/api/products-by-ids?ids=' + ids.join(',')) : { items: [] };
    const html = `<div class="container" style="padding-top:28px;padding-bottom:80px">${G.breadcrumbs([{ label: 'Главная', url: '/' }, { label: 'Избранное' }])}<h1 style="margin:18px 0 30px">Избранные товары</h1>
      ${data.items.length ? G.productGrid(data.items) : `<div class="empty-state">${icon('heart')}<h3>В избранном пока пусто</h3><p>Нажимайте на сердечко в карточке товара, чтобы сохранить его.</p><a class="btn btn-primary mt-16" href="/catalog">Перейти в каталог</a></div>`}</div>`;
    return { html, title: 'Избранное — ГРАФИТ' };
  }
  async function compareView() {
    const ids = G.state.compare;
    const data = ids.length ? await api('/api/products-by-ids?ids=' + ids.join(',')) : { items: [] };
    const items = data.items;
    let table = '';
    if (items.length) {
      const keys = [...new Set(items.flatMap(p => Object.keys(p.attrs)))];
      table = `<div style="overflow-x:auto"><table class="spec-table" style="min-width:700px"><thead><tr><th>Характеристика</th>${items.map(p => `<th style="width:${Math.floor(70 / items.length)}%"><img src="${esc(p.image)}" alt="" style="width:100%;max-width:150px;height:90px;object-fit:cover;border-radius:4px;margin-bottom:10px"><br><a href="/product/${esc(p.slug)}">${esc(p.name)}</a><br><span class="accent">${money(p.price)}</span></th>`).join('')}</tr></thead><tbody>
        <tr><th>Артикул</th>${items.map(p => `<td>${esc(p.sku)}</td>`).join('')}</tr>
        <tr><th>Наличие</th>${items.map(p => `<td><span class="status ${G.availability(p).cls}">${esc(G.availability(p).label)}</span></td>`).join('')}</tr>
        ${keys.map(k => `<tr><th>${esc(k)}</th>${items.map(p => `<td>${esc(Array.isArray(p.attrs[k]) ? p.attrs[k].join(', ') : (p.attrs[k] ?? '—'))}</td>`).join('')}</tr>`).join('')}
        <tr><th></th>${items.map(p => `<td><button class="btn btn-primary btn-sm" data-add="${esc(p.id)}" data-product-json="${prodJson(p)}">В корзину</button></td>`).join('')}</tr></tbody></table></div>`;
    }
    const html = `<div class="container" style="padding-top:28px;padding-bottom:80px">${G.breadcrumbs([{ label: 'Главная', url: '/' }, { label: 'Сравнение' }])}<h1 style="margin:18px 0 30px">Сравнение товаров</h1>
      ${items.length ? table : `<div class="empty-state">${icon('compare')}<h3>Список сравнения пуст</h3><p>Добавьте до 4 товаров из каталога для сравнения характеристик.</p><a class="btn btn-primary mt-16" href="/catalog">Перейти в каталог</a></div>`}</div>`;
    return { html, title: 'Сравнение товаров — ГРАФИТ', mount() { const b = $('[data-clear-compare]'); if (b) b.addEventListener('click', () => { G.state.compare = []; localStorage.setItem('gf_compare', '[]'); G.render(); }); } };
  }

  // ------------------------------------------------------------------ routes
  G.register('/', home);
  G.register('/catalog', (p, q) => catalogView(CAT_ROUTES['/catalog'], q));
  Object.entries(CAT_ROUTES).forEach(([path, cfg]) => { if (path !== '/catalog') G.register(path, (p, q) => catalogView(cfg, q)); });
  G.register('/product/([^/]+)', productView);
  G.register('/cart', cartView);
  G.register('/checkout', checkoutView);
  G.register('/order/([^/]+)', orderView);
  G.register('/search', searchView);
  G.register('/favorites', favoritesView);
  G.register('/compare', compareView);
})();

/* ГРАФИТ — interactive PC configurator with compatibility checks */
(function () {
  const G = GF, { $, $$, esc, money, icon, api } = G;

  const SLOTS = [
    { key: 'cpu', label: 'Процессор', cat: 'cpu', required: true },
    { key: 'motherboard', label: 'Материнская плата', cat: 'motherboard', required: true },
    { key: 'gpu', label: 'Видеокарта', cat: 'gpu' },
    { key: 'ram', label: 'Оперативная память', cat: 'ram', required: true },
    { key: 'storage', label: 'SSD / HDD', cat: 'storage', required: true },
    { key: 'psu', label: 'Блок питания', cat: 'psu', required: true },
    { key: 'case', label: 'Корпус', cat: 'case', required: true },
    { key: 'cooling', label: 'Система охлаждения', cat: 'cooling', required: true },
    { key: 'fans', label: 'Дополнительные вентиляторы', cat: 'cooling', fans: true }
  ];
  const SLOT_BY_KEY = Object.fromEntries(SLOTS.map(s => [s.key, s]));
  let selected = {}, pool = [], assembly = true, currentName = 'Моя конфигурация';

  async function loadPool() {
    if (pool.length) return;
    const cats = [...new Set(SLOTS.map(s => s.cat))].join(',');
    const [a, b] = await Promise.all([
      api('/api/catalog?categories=' + cats + '&limit=48&page=1'),
      api('/api/catalog?categories=' + cats + '&limit=48&page=2')
    ]);
    pool = a.items.concat(b.items);
  }
  const optionsFor = slot => pool.filter(p => p.category === slot.cat && (slot.fans ? p.sub === 'Вентиляторы' : p.sub !== 'Вентиляторы'));

  // ----------------------------------------------------------- compatibility
  function powerOf(s) {
    if (!Object.keys(s).length) return 0;
    const cpu = (s.cpu && Number(s.cpu.attrs.tdp)) || 0;
    const gpu = (s.gpu && Number(s.gpu.attrs.tdp)) || 0;
    const ram = s.ram ? 12 : 0, storage = s.storage ? 10 : 0, mb = s.motherboard ? 45 : 0;
    const cool = s.cooling ? (s.cooling.attrs.type === 'Жидкостное' ? 25 : 10) : 0;
    const fans = s.fans ? 12 : 0;
    return cpu + gpu + ram + storage + mb + cool + fans + 40;
  }
  function checks(s) {
    const out = [];
    const add = (type, text) => out.push({ type, text });
    if (!Object.keys(s).length) return [{ type: 'info', text: 'Выберите компоненты — здесь появятся результаты проверки совместимости, расчёт мощности и рекомендации.' }];
    const missing = SLOTS.filter(x => x.required && !s[x.key]);
    if (missing.length) add('info', `Выбрано ${SLOTS.filter(x => s[x.key]).length} из ${SLOTS.length} позиций. Осталось: ${missing.map(x => x.label.toLowerCase()).join(', ')}.`);

    // 1. CPU socket / motherboard socket
    if (s.cpu && s.motherboard) {
      const cs = s.cpu.attrs.socket, ms = s.motherboard.attrs.socket;
      if (cs && ms) cs === ms ? add('ok', `Сокет процессора ${cs} совпадает с сокетом платы ${ms}.`) : add('err', `Несовместимость сокетов: процессор ${cs}, материнская плата ${ms}.`);
      else add('info', 'Нет данных о сокете — требуется подтверждение специалистом.');
      // 2. chipset / BIOS
      const supported = s.cpu.compat && s.cpu.compat.chipsetSupport || [];
      if (supported.length && s.motherboard.attrs.chipset) {
        supported.includes(s.motherboard.attrs.chipset)
          ? add('ok', `Чипсет ${s.motherboard.attrs.chipset} поддерживает выбранный процессор.`)
          : add('warn', `Чипсет ${s.motherboard.attrs.chipset} отсутствует в списке протестированных для этого CPU. Проверьте версию BIOS.`);
      } else add('info', 'Данных о поддержке чипсета и версии BIOS недостаточно — подтвердит специалист.');
      // 3/4. RAM type, capacity, frequency
      if (s.ram) {
        const rt = s.ram.attrs.type, mt = s.motherboard.attrs.ramType;
        if (rt && mt) rt === mt ? add('ok', `Тип памяти ${rt} поддерживается платой.`) : add('err', `Плата поддерживает ${mt}, выбран комплект ${rt}.`);
        if (s.motherboard.attrs.maxRam && Number(s.ram.attrs.capacity) > Number(s.motherboard.attrs.maxRam))
          add('err', `Объём памяти ${s.ram.attrs.capacity} ГБ превышает максимум платы ${s.motherboard.attrs.maxRam} ГБ.`);
        else add('ok', 'Объём оперативной памяти в допустимых пределах.');
        if (s.motherboard.attrs.maxFreq && Number(s.ram.attrs.frequency) > Number(s.motherboard.attrs.maxFreq))
          add('warn', `Частота ${s.ram.attrs.frequency} МГц выше заявленной для платы. Возможен запуск на базовой частоте.`);
      } else add('info', 'Память не выбрана — проверка типа и частоты недоступна.');
      // 5. form factor
      if (s.case) {
        const ff = s.motherboard.attrs.formFactor, sup = s.case.compat && s.case.compat.formFactorSupport || [];
        if (ff && sup.length) sup.includes(ff) ? add('ok', `Форм-фактор ${ff} поддерживается корпусом.`) : add('err', `Корпус не поддерживает платы ${ff}.`);
      }
    } else add('info', 'Выберите процессор и материнскую плату для проверки совместимости.');

    // 6. GPU length vs case
    if (s.gpu && s.case) {
      const len = Number(s.gpu.attrs.length), max = Number(s.case.attrs.maxGpuLength);
      if (len && max) len <= max ? add('ok', `Видеокарта ${len} мм помещается в корпус (до ${max} мм).`) : add('err', `Видеокарта ${len} мм длиннее доступных ${max} мм.`);
    } else if (s.gpu) add('info', 'Корпус не выбран — габариты видеокарты не проверены.');

    // 7/8. cooler sockets and height
    if (s.cooling && s.cpu) {
      const list = s.cooling.compat && s.cooling.compat.socketList || [];
      if (list.length) list.includes(s.cpu.attrs.socket) ? add('ok', `Охлаждение совместимо с сокетом ${s.cpu.attrs.socket}.`) : add('err', `Охлаждение не поддерживает сокет ${s.cpu.attrs.socket}.`);
      else add('info', 'Нет данных о поддерживаемых сокетах охлаждения.');
      if (s.cooling.attrs.tdp && s.cpu.attrs.tdp && Number(s.cooling.attrs.tdp) < Number(s.cpu.attrs.tdp))
        add('warn', `Рассеиваемой мощности кулера (${s.cooling.attrs.tdp} Вт) может не хватить для CPU (${s.cpu.attrs.tdp} Вт).`);
      if (s.case && s.cooling.attrs.type !== 'Жидкостное') {
        const h = Number(s.cooling.attrs.height), mh = Number(s.case.attrs.maxCoolerHeight);
        if (h && mh) h <= mh ? add('ok', `Высота кулера ${h} мм допустима для корпуса (до ${mh} мм).`) : add('err', `Кулер ${h} мм выше допустимых ${mh} мм.`);
      }
    } else if (s.cooling) add('info', 'Выберите процессор для проверки сокета охлаждения.');

    // 9. PSU wattage
    const power = powerOf(s);
    if (s.psu) {
      const w = Number(s.psu.attrs.wattage);
      const need = Math.ceil(power * 1.3);
      if (w) w >= need ? add('ok', `Блок питания ${w} Вт с запасом под расчётное потребление ${power} Вт.`) : add('warn', `Блок питания ${w} Вт может быть недостаточен: расчёт ${power} Вт, рекомендуем от ${need} Вт.`);
      // 10. connectors
      if (s.gpu && Number(s.gpu.attrs.tdp) > 260 && (s.psu.compat && s.psu.compat.connectors) !== '12V-2x6')
        add('warn', 'Для видеокарты желателен разъём 12V-2x6. Уточните комплект кабелей БП.');
      else if (s.gpu) add('ok', 'Разъёмы питания видеокарты и БП совместимы.');
    } else add('info', `Расчётное энергопотребление конфигурации — около ${power} Вт. Блок питания не выбран.`);

    if (out.filter(x => x.type === 'err').length === 0 && !missing.length) add('ok', 'Критичных конфликтов не обнаружено. Перед сборкой специалист подтвердит наличие и нюансы BIOS.');
    return out;
  }
  function issuesFor(slotKey, product) {
    const preview = Object.assign({}, selected, { [slotKey]: product });
    return checks(preview).filter(c => (c.type === 'err' || c.type === 'warn') && c.text.toLowerCase().includes(
      ({ cpu: 'сокет', motherboard: 'сокет', ram: 'памят', gpu: 'видеокарт', case: 'корпус', cooling: 'кулер', psu: 'блок питания' })[slotKey] || 'xxxxxxxx'
    ));
  }

  // ----------------------------------------------------------- rendering
  function slotHtml(slot, i) {
    const p = selected[slot.key], a = p ? G.availability(p) : null;
    return `<div class="cfg-slot ${p ? 'filled' : ''}" data-slot="${slot.key}">
      <div class="slot-num">${String(i + 1).padStart(2, '0')}</div>
      <div class="slot-img ${p ? '' : 'empty'}">${p ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : icon('plus')}</div>
      <div class="slot-body"><div class="slot-label">${esc(slot.label)}${slot.required ? ' · обязательно' : ''}</div>
        <div class="slot-name">${p ? esc(p.name) : 'Не выбрано'}</div>
        <div class="slot-spec">${p ? esc((p.shortSpecs || []).slice(0, 2).join(' · ')) : 'Нажмите «Выбрать», чтобы подобрать компонент'}</div>
        ${p ? `<div class="status ${a.cls} text-xs mt-8">${esc(a.label)}</div>` : ''}</div>
      <div class="slot-actions"><div class="slot-price">${p ? money(p.price) : '—'}</div>
        <button class="btn ${p ? 'btn-ghost' : 'btn-primary'} btn-sm" data-choose="${slot.key}">${p ? 'Заменить' : 'Выбрать'}</button>
        ${p ? `<button class="link" data-remove-slot="${slot.key}">Убрать</button>` : ''}</div>
    </div>`;
  }
  function summaryHtml() {
    const items = SLOTS.map(s => selected[s.key]).filter(Boolean);
    const total = items.reduce((a, p) => a + p.price, 0) + (items.length && assembly ? (G.state.settings.assemblyFee || 4900) : 0);
    const power = powerOf(selected);
    const psuW = selected.psu ? Number(selected.psu.attrs.wattage) : 0;
    const pct = power ? (psuW ? Math.min(100, Math.round(power / psuW * 100)) : Math.min(100, Math.round(power / 850 * 100))) : 0;
    const cs = checks(selected);
    const errs = cs.filter(c => c.type === 'err').length, warns = cs.filter(c => c.type === 'warn').length;
    return `<div class="cfg-summary"><div class="eyebrow plain">Итоговая конфигурация</div>
      <div class="cfg-total" id="cfg-total">${money(total)}</div>
      <div class="text-xs muted">${items.length} компонентов${items.length && assembly ? ' · сборка и тест включены' : items.length ? ' · без сборки' : ' · начните с процессора'}</div>
      <label class="radio-card mt-16" style="cursor:pointer"><input type="checkbox" id="assembly-toggle" ${assembly ? 'checked' : ''}><span class="rc-dot" style="border-radius:3px"></span><span><strong>Сборка и тестирование</strong><span>+ ${money(G.state.settings.assemblyFee || 4900)} · стресс-тест, гарантия</span></span></label>
      <div class="divider mt-16 mb-16"></div>
      <div class="between text-sm"><span class="muted">Расчётное потребление</span><strong>≈ ${power} Вт</strong></div>
      <div class="power-bar"><i style="width:${pct}%"></i></div>
      <div class="text-xs muted">${!power ? 'Энергопотребление рассчитается после выбора компонентов' : psuW ? `Блок питания ${psuW} Вт · загруженность ~${pct}%` : 'Рекомендуем БП от ' + Math.ceil(power * 1.3) + ' Вт'}</div>
      <div class="cfg-checks">${cs.map(c => `<div class="check-item ${c.type}"><span class="ci">${c.type === 'ok' ? '✓' : c.type === 'err' ? '!' : c.type === 'warn' ? '!' : 'i'}</span><span>${esc(c.text)}</span></div>`).join('')}</div>
      <div class="flex gap-8 mt-16" style="flex-wrap:wrap"><span class="status-tag ${errs ? 'new' : 'done'}">${errs ? errs + ' конфликт(ов)' : 'Конфликтов нет'}</span><span class="status-tag process">${warns} предупреждений</span></div>
      <p class="form-note mt-8">Проверка носит рекомендательный характер. Если данных для автоматической проверки недостаточно, конфигурацию подтвердит специалист.</p>
      <button class="btn btn-primary btn-block btn-lg mt-16" id="cfg-to-cart" ${items.length ? '' : 'disabled'}>${icon('cart')} Добавить всё в корзину</button>
      <div class="flex gap-8 mt-8"><button class="btn btn-outline btn-sm" style="flex:1" id="cfg-save">${icon('copy')} Сохранить</button><button class="btn btn-outline btn-sm" style="flex:1" id="cfg-send">Менеджеру</button></div>
      ${G.state.user ? '<p class="form-note mt-8">Сохранённые конфигурации доступны в личном кабинете.</p>' : ''}
    </div>`;
  }
  function pageHtml() {
    return `<div class="container" style="padding-top:28px;padding-bottom:80px">
      ${G.breadcrumbs([{ label: 'Главная', url: '/' }, { label: 'Конфигуратор ПК' }])}
      <div class="between mt-16 mb-32" style="flex-wrap:wrap;gap:18px"><div><div class="eyebrow">Конфигуратор ПК</div><h1 style="font-size:clamp(30px,3.4vw,46px);margin-top:12px">Соберите свою конфигурацию</h1><p class="muted mt-8" style="max-width:660px">Выбирайте компоненты по категориям — система пересчитает стоимость, оценит энергопотребление и предупредит о несовместимости.</p></div>
        <div class="flex gap-8" style="flex-wrap:wrap"><button class="btn btn-outline btn-sm" id="cfg-demo">${icon('refresh')} Загрузить пример</button><button class="btn btn-ghost btn-sm" id="cfg-reset">Очистить</button></div></div>
      <div class="cfg-layout"><div><div class="cfg-slots">${SLOTS.map((s, i) => slotHtml(s, i)).join('')}</div>
        <div class="info-card mt-24"><h4>Как работает проверка совместимости</h4><p class="text-sm muted mt-8">Проверяются сокет CPU и платы, поддержка чипсета и BIOS, тип и объём памяти, форм-фактор, длина видеокарты, высота кулера, мощность БП и разъёмы питания. Мы показываем предупреждения, а не запрещаем выбор: финальное решение подтверждает специалист.</p></div>
      </div><div id="cfg-summary-wrap">${summaryHtml()}</div></div>
    </div>`;
  }

  // ----------------------------------------------------------- interactions
  function optionHtml(slot, p) {
    const issues = issuesFor(slot.key, p);
    const badge = issues.length ? (issues.some(x => x.type === 'err') ? '<span class="co-badge bad">Есть конфликт</span>' : '<span class="co-badge warn">Требует внимания</span>') : '<span class="co-badge good">Совместимо</span>';
    const buy = G.canBuy(p);
    return `<div class="cfg-option ${selected[slot.key] && selected[slot.key].id === p.id ? 'selected' : ''}">
      <img src="${esc(p.image)}" alt="" loading="lazy"><div><div class="co-name">${esc(p.name)}</div><div class="co-spec">${esc((p.shortSpecs || []).join(' · '))}</div>${badge}${issues.length ? `<div class="text-xs muted mt-8">${esc(issues[0].text)}</div>` : ''}</div>
      <div style="text-align:right"><div style="font-weight:600;font-size:14px">${money(p.price)}</div><div class="status ${G.availability(p).cls} text-xs mt-8">${esc(G.availability(p).label)}</div><button class="btn btn-primary btn-sm mt-8" data-pick="${esc(p.id)}" data-slot-key="${slot.key}" ${buy ? '' : 'disabled'}>Выбрать</button></div>
    </div>`;
  }
  function openChooser(slotKey) {
    const slot = SLOT_BY_KEY[slotKey];
    const opts = optionsFor(slot);
    G.drawer(`<div class="between mb-16"><div><div class="eyebrow">${esc(slot.label)}</div><p class="text-sm muted mt-8">Доступно ${opts.length} вариантов. Совместимость оценивается с учётом уже выбранных компонентов.</p></div></div>
      ${opts.map(p => optionHtml(slot, p)).join('')}`, { title: 'Выбор компонента' });
    $$('[data-pick]').forEach(b => b.addEventListener('click', () => {
      const p = pool.find(x => x.id === b.dataset.pick);
      if (!p || !G.canBuy(p)) return;
      selected[b.dataset.slotKey] = p;
      G.closeDrawer(); refresh();
    }));
  }
  function refresh() {
    const wrap = $('#cfg-summary-wrap'); if (wrap) wrap.innerHTML = summaryHtml();
    const slots = $('.cfg-slots'); if (slots) slots.innerHTML = SLOTS.map((s, i) => slotHtml(s, i)).join('');
    bind();
  }
  function bind() {
    $$('[data-choose]').forEach(b => b.addEventListener('click', () => openChooser(b.dataset.choose)));
    $$('[data-remove-slot]').forEach(b => b.addEventListener('click', () => { delete selected[b.dataset.removeSlot]; refresh(); }));
    const asm = $('#assembly-toggle');
    if (asm) asm.addEventListener('change', () => { assembly = asm.checked; refresh(); });
    const toCart = $('#cfg-to-cart');
    if (toCart) toCart.addEventListener('click', () => {
      const items = SLOTS.map(s => selected[s.key]).filter(Boolean).filter(G.canBuy);
      if (!items.length) return;
      items.forEach(p => G.cart.add(p, 1, true));
      if (assembly) G.cart.add({ id: 'service-assembly', name: 'Сборка и тестирование ПК', sku: 'GF-ASSEMBLY', price: G.state.settings.assemblyFee || 4900, image: '/img/pc-gaming.webp', availability: { state: 'order', supplierConfirmed: true } }, 1, true);
      G.toast('Конфигурация добавлена в корзину', 'success'); G.refreshChrome(); G.go('/cart');
    });
    const save = $('#cfg-save');
    if (save) save.addEventListener('click', () => {
      G.modal(`<div class="modal-head"><h3>Сохранить конфигурацию</h3><button class="icon-btn" data-close-modal>${icon('close')}</button></div>
      <div class="modal-body"><div class="field"><label>Название конфигурации</label><input id="cfg-name" value="${esc(currentName)}"></div><p class="form-note mt-16">Конфигурация получит отдельную ссылку. Если вы авторизованы, она появится в личном кабинете.</p><div id="cfg-share" class="mt-16 hidden"></div></div>
      <div class="modal-foot"><button class="btn btn-outline" data-close-modal>Отмена</button><button class="btn btn-primary" id="cfg-save-go">Сохранить</button></div>`);
      $('#cfg-save-go').addEventListener('click', async () => {
        const name = $('#cfg-name').value.trim() || 'Моя конфигурация';
        const items = Object.fromEntries(Object.entries(selected).map(([k, p]) => [k, p ? p.id : null]));
        try {
          const r = await api('/api/configurations', { method: 'POST', body: { name, items, assembly } });
          currentName = name;
          const url = location.origin + r.url;
          $('#cfg-share').classList.remove('hidden');
          $('#cfg-share').innerHTML = `<div class="form-message success show" style="display:block">Сохранено. Ссылка на конфигурацию:</div><div class="promo-input"><input id="cfg-url" value="${esc(url)}" readonly><button class="btn btn-primary btn-sm" id="cfg-copy">Копировать</button></div><a class="link-arrow mt-8" href="${esc(r.url)}">Открыть конфигурацию ${icon('arrow')}</a>`;
          $('#cfg-copy').addEventListener('click', () => { $('#cfg-url').select(); document.execCommand('copy'); G.toast('Ссылка скопирована', 'success'); });
          G.toast('Конфигурация сохранена', 'success');
        } catch (e) { G.toast(e.message, 'error'); }
      });
    });
    const send = $('#cfg-send');
    if (send) send.addEventListener('click', () => {
      const items = SLOTS.map(s => selected[s.key]).filter(Boolean);
      if (!items.length) { G.toast('Выберите хотя бы один компонент', 'error'); return; }
      G.modal(`<div class="modal-head"><h3>Отправить конфигурацию менеджеру</h3><button class="icon-btn" data-close-modal>${icon('close')}</button></div>
        <div class="modal-body"><p class="text-sm muted mb-16">Специалист проверит совместимость, наличие и предложит варианты замены. Стоимость: <strong class="accent">${money(items.reduce((a, p) => a + p.price, 0))}</strong></p>
        <div class="form-grid one">${G.field('Имя', 'cname', { required: true })}${G.field('Телефон', 'cphone', { required: true, placeholder: '+7 (999) 000-00-00' })}${G.field('Комментарий', 'ccomment', { type: 'textarea', placeholder: 'Пожелания по бюджету или задачам' })}</div></div>
        <div class="modal-foot"><button class="btn btn-outline" data-close-modal>Отмена</button><button class="btn btn-primary" id="cfg-send-go">Отправить</button></div>`);
      $('#cfg-send-go').addEventListener('click', async () => {
        const name = $('#f_cname').value.trim(), phone = $('#f_cphone').value.trim();
        if (!name || phone.replace(/\D/g, '').length < 10) { G.toast('Укажите имя и телефон', 'error'); return; }
        try {
          await api('/api/requests', { method: 'POST', body: { type: 'config', source: 'Конфигуратор', payload: {
            name, phone, email: G.state.user ? G.state.user.email : '', budget: money(items.reduce((a, p) => a + p.price, 0)),
            purpose: 'Готовая конфигурация из конфигуратора', comment: $('#f_ccomment').value,
            specification: items.map(p => `${p.name} (${p.sku}) — ${money(p.price)}`).join('\n')
          } } });
          G.closeModal(); G.toast('Конфигурация отправлена менеджеру', 'success');
        } catch (e) { G.toast(e.message, 'error'); }
      });
    });
    const reset = $('#cfg-reset');
    if (reset) reset.addEventListener('click', () => { selected = {}; refresh(); });
    const demo = $('#cfg-demo');
    if (demo) demo.addEventListener('click', async () => {
      try {
        const r = await api('/api/configurations/cfg-demo');
        selected = Object.fromEntries(Object.entries(r.configuration.resolved).filter(([k, v]) => v));
        assembly = r.configuration.assembly; currentName = r.configuration.name; refresh();
        G.toast('Пример конфигурации загружен', 'success');
      } catch (e) { G.toast(e.message, 'error'); }
    });
  }

  // ----------------------------------------------------------- views
  async function configuratorView(params) {
    await loadPool();
    const preset = localStorage.getItem('gf_cfg_preset');
    if (preset) {
      const p = pool.find(x => x.id === preset);
      if (p) { const slot = SLOTS.find(s => s.cat === p.category && !s.fans && p.sub !== 'Вентиляторы'); if (slot) selected[slot.key] = p; }
      localStorage.removeItem('gf_cfg_preset');
    }
    if (params && params[0]) {
      try {
        const r = await api('/api/configurations/' + encodeURIComponent(params[0]));
        selected = Object.fromEntries(Object.entries(r.configuration.resolved).filter(([k, v]) => v));
        assembly = r.configuration.assembly; currentName = r.configuration.name;
      } catch (e) { G.toast('Не удалось загрузить конфигурацию', 'error'); }
    }
    return { html: pageHtml(), title: 'Конфигуратор ПК — собрать компьютер по компонентам | ГРАФИТ',
      description: 'Интерактивный конфигуратор компьютера: подбор процессора, видеокарты, памяти и корпуса с автоматической проверкой совместимости и расчётом мощности.',
      mount: bind };
  }

  G.register('/configurator', configuratorView);
  G.register('/configurator/c/([^/]+)', configuratorView);
})();

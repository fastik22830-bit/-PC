/* ГРАФИТ — administration panel */
(function () {
  const G = GF, { $, $$, esc, money, num, icon, api } = G;
  let section = 'overview', cache = {};

  const NAV = [
    { id: 'overview', label: 'Обзор', i: 'chart' },
    { id: 'orders', label: 'Заказы', i: 'package' },
    { id: 'requests', label: 'Заявки', i: 'file' },
    { id: 'products', label: 'Товары', i: 'box' },
    { id: 'categories', label: 'Категории и SEO', i: 'layers' },
    { id: 'content', label: 'Контент и статьи', i: 'edit' },
    { id: 'suppliers', label: 'Поставщики', i: 'truck' },
    { id: 'finance', label: 'Финансы', i: 'wallet' },
    { id: 'settings', label: 'Настройки', i: 'settings' }
  ];
  const shell = () => `<div class="admin-shell"><aside class="admin-side">
    <div class="as-title">Административная панель</div>
    ${NAV.map((n, i) => `${i === 7 ? '<div class="as-sep"></div>' : ''}<button data-asec="${n.id}" class="${section === n.id ? 'active' : ''}">${icon(n.i)} ${n.label}</button>`).join('')}
    <div class="as-sep"></div><a href="/" style="display:flex;gap:10px;align-items:center;padding:11px 12px;font-size:12.5px;color:var(--muted)">${icon('external')} На сайт</a>
    <div style="padding:12px;font-size:11px;color:var(--muted-2);line-height:1.6">Роль: <span class="accent">${esc(G.state.user ? (G.state.user.role === 'admin' ? 'Администратор' : 'Менеджер') : '')}</span><br>${esc(G.state.user ? G.state.user.email : '')}</div>
  </aside><main class="admin-main" id="admin-content"></main></div>`;

  const head = (title, sub, right = '') => `<div class="admin-head"><div><div class="eyebrow">ГРАФИТ / Управление</div><h1 style="margin-top:10px">${title}</h1><p class="muted text-sm mt-8">${sub}</p></div><div class="flex gap-8" style="flex-wrap:wrap">${right}</div></div>`;
  const kpi = (label, value, delta) => `<div class="kpi"><div class="k-label">${label}</div><div class="k-value">${value}</div><div class="k-delta">${delta || '&nbsp;'}</div></div>`;

  function chartSvg(byDay) {
    const vals = byDay.map(d => d.revenue), max = Math.max(...vals, 1);
    const w = 760, h = 180, pad = 24;
    const pts = vals.map((v, i) => [pad + i * (w - pad * 2) / Math.max(1, vals.length - 1), h - pad - (v / max) * (h - pad * 2)]);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const area = line + ` L ${pts[pts.length - 1][0].toFixed(1)} ${h - pad} L ${pad} ${h - pad} Z`;
    return `<svg class="chart-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
      <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF6A3D" stop-opacity=".28"/><stop offset="1" stop-color="#FF6A3D" stop-opacity="0"/></linearGradient></defs>
      ${[0, 1, 2, 3].map(i => `<line x1="${pad}" y1="${pad + i * (h - pad * 2) / 3}" x2="${w - pad}" y2="${pad + i * (h - pad * 2) / 3}" stroke="#262C33" stroke-dasharray="3 5"/>`).join('')}
      <path d="${area}" fill="url(#ag)"/><path d="${line}" fill="none" stroke="#FF6A3D" stroke-width="2.5" stroke-linejoin="round"/>
      ${pts.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3" fill="#FF6A3D"><title>${esc(byDay[i].date)}: ${money(vals[i])}</title></circle>`).join('')}
      ${[0, 4, 9, 13].map(i => `<text x="${pts[i] ? pts[i][0] : pad}" y="${h - 4}" fill="#68717B" font-size="9" text-anchor="middle">${esc(byDay[i] ? byDay[i].date.slice(8) + '.' + byDay[i].date.slice(5, 7) : '')}</text>`).join('')}
    </svg>`;
  }
  const statusTag = s => `<span class="status-tag ${s === 'Выполнен' || s === 'Закрыта' ? 'done' : s === 'Новый заказ' || s === 'Новая' ? 'new' : 'process'}">${esc(s)}</span>`;

  // ------------------------------------------------------------------ sections
  async function loadOverview() {
    const d = await api('/api/admin/overview'); cache.overview = d;
    $('#admin-content').innerHTML = head('Обзор', 'Ключевые показатели магазина за последние 14 дней', `<a class="btn btn-outline btn-sm" href="/api/admin/export?type=orders" download>${icon('download')} Выгрузить заказы</a>`) + `
      <div class="kpi-grid">${kpi('Выручка', money(d.revenue), '+' + d.orders + ' заказов')}${kpi('Заказы', num(d.orders), 'Средний чек ' + money(d.avgCheck))}${kpi('Валовая прибыль', money(d.grossProfit), 'Маржа ' + d.margin + '%')}${kpi('Заявки / конверсия', num(d.requests) + ' / ' + d.conversion + '%', 'B2B, сборки, апгрейды')}</div>
      <div class="grid" style="grid-template-columns:1.6fr 1fr;gap:16px">
        <div class="chart-card"><h3>Динамика продаж</h3>${chartSvg(d.byDay)}</div>
        <div class="chart-card"><h3>Продажи по категориям</h3>${d.byCategory.slice(0, 6).map((c, i) => `<div style="margin-bottom:14px"><div class="between text-sm" style="margin-bottom:6px"><span>${esc(c.name)}</span><span class="mono muted">${money(c.value)}</span></div><div class="power-bar"><i style="width:${Math.round(c.value / Math.max(1, d.byCategory[0].value) * 100)}%"></i></div></div>`).join('')}</div>
      </div>
      <div class="grid" style="grid-template-columns:1.6fr 1fr;gap:16px">
        <div class="admin-table-wrap"><div style="padding:16px 18px;font-weight:600;font-size:14px">Последние заказы</div><table class="admin-table"><thead><tr><th>№</th><th>Клиент</th><th>Сумма</th><th>Статус</th><th>Менеджер</th></tr></thead><tbody>${d.recentOrders.map(o => `<tr><td class="a-num">${esc(o.number)}</td><td>${esc(o.customer.name)}</td><td>${money(o.total)}</td><td>${statusTag(o.status)}</td><td class="muted">${esc(o.manager || '—')}</td></tr>`).join('')}</tbody></table></div>
        <div class="chart-card"><h3>Последние заявки</h3>${d.recentRequests.map(r => `<div style="padding:10px 0;border-bottom:1px solid var(--line)"><div class="between"><strong class="text-sm">${esc(r.payload.name || r.payload.contact || r.payload.company || 'Заявка')}</strong>${statusTag(r.status)}</div><div class="text-xs muted mt-8">${esc(typeLabel(r.type))} · ${G.dateShort(r.createdAt)}</div></div>`).join('') || '<p class="muted text-sm">Заявок нет</p>'}</div>
      </div>`;
  }
  const typeLabel = t => ({ build: 'Индивидуальная сборка', upgrade: 'Апгрейд', business: 'B2B-заявка', contact: 'Обращение', config: 'Конфигурация' })[t] || t;

  async function loadOrders() {
    const d = await api('/api/admin/orders'); cache.orders = d.orders;
    const html = head('Заказы', 'Поиск, изменение статусов, назначение ответственных и комментарии', `<a class="btn btn-outline btn-sm" href="/api/admin/export?type=orders" download>${icon('download')} CSV</a>`) + `
      <div class="admin-toolbar"><input id="ord-search" placeholder="Номер, имя, телефон, e-mail" style="min-width:260px"><select id="ord-status"><option value="">Все статусы</option>${d.statuses.map(s => `<option>${esc(s)}</option>`).join('')}</select><span class="muted text-sm">${d.orders.length} заказов</span></div>
      <div class="admin-table-wrap"><table class="admin-table" id="ord-table"><thead><tr><th>№ / дата</th><th>Клиент</th><th>Состав</th><th>Сумма</th><th>Оплата</th><th>Статус</th><th>Источник</th><th></th></tr></thead><tbody>
      ${d.orders.map(o => `<tr><td><span class="a-num">${esc(o.number)}</span><br><span class="text-xs muted">${G.dateShort(o.createdAt)}</span></td><td>${esc(o.customer.name)}<br><span class="text-xs muted">${esc(o.customer.phone)}</span></td><td class="muted">${esc(o.items[0] ? o.items[0].name : '')}<br><span class="text-xs">${o.items.reduce((s, i) => s + i.qty, 0)} поз.</span></td><td>${money(o.total)}</td><td class="muted text-xs">${esc(o.payment)}</td><td>${statusTag(o.status)}</td><td class="muted text-xs">${esc(o.source || '—')}</td><td><button class="btn btn-ghost btn-sm" data-order="${esc(o.id)}">Открыть</button></td></tr>`).join('')}
      </tbody></table></div>`;
    $('#admin-content').innerHTML = html;
    const filter = () => {
      const q = $('#ord-search').value.trim().toLowerCase(), st = $('#ord-status').value;
      $$('#ord-table tbody tr').forEach((tr, i) => {
        const o = d.orders[i]; if (!o) return;
        tr.style.display = ((!q || (o.number + o.customer.name + o.customer.phone + o.customer.email).toLowerCase().includes(q)) && (!st || o.status === st)) ? '' : 'none';
      });
    };
    $('#ord-search').addEventListener('input', filter); $('#ord-status').addEventListener('change', filter);
    $$('[data-order]').forEach(b => b.addEventListener('click', () => openOrder(b.dataset.order)));
  }
  async function openOrder(id) {
    const d = await api('/api/admin/orders');
    const o = d.orders.find(x => x.id === id);
    if (!o) return;
    G.drawer(`<div class="between mb-16"><div><div class="eyebrow plain">Заказ ${esc(o.number)}</div><h3 style="margin-top:8px">${esc(o.customer.name)}</h3></div>${statusTag(o.status)}</div>
      <div class="info-card" style="margin-top:0"><h4>Клиент и доставка</h4><p class="text-sm muted mt-8">${esc(o.customer.phone)} · ${esc(o.customer.email)}<br>${esc(o.customer.city)}, ${esc(o.customer.address || '—')}<br>${esc(o.delivery)} · ${esc(o.payment)}<br>Источник: ${esc(o.source || '—')}</p></div>
      <div class="info-card"><h4>Состав заказа</h4>${o.items.map(i => `<div class="between text-sm" style="padding:8px 0;border-bottom:1px solid var(--line)"><span>${esc(i.name)} × ${i.qty}<br><span class="text-xs muted">${esc(i.sku)}</span></span><span>${money(i.price * i.qty)}</span></div>`).join('')}
        <div class="summary-row"><span>Товары</span><span>${money(o.subtotal)}</span></div>${o.discount ? `<div class="summary-row"><span>Скидка (${esc(o.promo || '')})</span><span>−${money(o.discount)}</span></div>` : ''}<div class="summary-row"><span>Доставка</span><span>${money(o.deliveryCost)}</span></div><div class="summary-row total"><span>Итого</span><strong>${money(o.total)}</strong></div></div>
      <div class="info-card"><h4>История статусов</h4><ul class="timeline">${o.history.map(h => `<li><i></i><div>${esc(h.status)}<br><span>${G.dateShort(h.date)} · ${new Date(h.date).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</span></div></li>`).join('')}</ul></div>
      <div class="info-card"><h4>Обработка</h4><div class="field mt-16"><label>Статус заказа</label><select id="ord-new-status">${(cache.overview ? cache.overview.statuses : G.state.statuses).map(s => `<option ${o.status === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div>
        <div class="field mt-16"><label>Ответственный</label><input id="ord-manager" value="${esc(o.manager || '')}" placeholder="ФИО менеджера"></div>
        <div class="field mt-16"><label>Комментарий</label><textarea id="ord-comment" rows="3">${esc(o.comment || '')}</textarea></div>
        <button class="btn btn-primary btn-block mt-16" id="ord-save">Сохранить изменения</button><p class="form-note mt-8">Смена статуса фиксируется в истории и доступна клиенту в личном кабинете.</p></div>`, { title: 'Карточка заказа' });
    $('#ord-save').addEventListener('click', async () => {
      try {
        await api('/api/admin/orders/' + o.id, { method: 'PUT', body: { status: $('#ord-new-status').value, manager: $('#ord-manager').value, comment: $('#ord-comment').value } });
        G.closeDrawer(); G.toast('Заказ обновлён', 'success'); loadOrders();
      } catch (e) { G.toast(e.message, 'error'); }
    });
  }

  let reqTab = 'all';
  async function loadRequests() {
    const d = await api('/api/admin/requests'); cache.requests = d.requests;
    const tabs = [['all', 'Все'], ['build', 'Индивидуальные сборки'], ['upgrade', 'Апгрейды'], ['business', 'B2B'], ['config', 'Конфигурации'], ['contact', 'Обращения']];
    const list = reqTab === 'all' ? d.requests : d.requests.filter(r => r.type === reqTab);
    $('#admin-content').innerHTML = head('Заявки', 'Отдельные списки сборок, апгрейдов, корпоративных и общих обращений', `<a class="btn btn-outline btn-sm" href="/api/admin/export?type=requests" download>${icon('download')} CSV</a>`) + `
      <div class="admin-tabs">${tabs.map(([v, l]) => `<button data-rtab="${v}" class="${reqTab === v ? 'active' : ''}">${l} <span class="muted">(${v === 'all' ? d.requests.length : d.requests.filter(r => r.type === v).length})</span></button>`).join('')}</div>
      ${list.length ? list.map(r => `<div class="request-card"><div class="rc-head"><div><div class="eyebrow plain">${esc(typeLabel(r.type))}</div><h4 style="margin-top:8px">${esc(r.payload.company || r.payload.name || r.payload.contact || 'Заявка')} · <span class="muted text-sm">${G.dateShort(r.createdAt)}</span></h4></div>${statusTag(r.status)}</div>
        <div class="rc-fields">${Object.entries(r.payload).filter(([k, v]) => v && typeof v === 'string').slice(0, 9).map(([k, v]) => `<div><span>${esc(fieldLabel(k))}</span>${esc(String(v).slice(0, 120))}</div>`).join('')}</div>
        ${r.files && r.files.length ? `<div class="mt-16 text-sm">${r.files.map(f => `<a class="link-arrow" href="${esc(f.url)}" download>${icon('file')} ${esc(f.name)}</a>`).join(' ')}</div>` : ''}
        ${r.payload.specification ? `<div class="info-card" style="margin:12px 0 0"><pre class="text-xs muted" style="white-space:pre-wrap;margin:0">${esc(r.payload.specification)}</pre></div>` : ''}
        <div class="grid mt-16" style="grid-template-columns:1fr 1fr 1fr;gap:10px"><select class="select" data-rstatus="${esc(r.id)}">${['Новая', 'В работе', 'Ожидает ответа', 'Закрыта', 'Отклонена'].map(s => `<option ${r.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select><input class="select" data-rmanager="${esc(r.id)}" value="${esc(r.manager || '')}" placeholder="Ответственный"><button class="btn btn-ghost btn-sm" data-rsave="${esc(r.id)}">Сохранить</button></div>
        <textarea data-rcomments="${esc(r.id)}" placeholder="Комментарий менеджера...">${esc(r.comments || '')}</textarea></div>`).join('') : '<div class="empty-state">Заявок этого типа пока нет.</div>'}`;
    $$('[data-rtab]').forEach(b => b.addEventListener('click', () => { reqTab = b.dataset.rtab; loadRequests(); }));
    $$('[data-rsave]').forEach(b => b.addEventListener('click', async () => {
      const id = b.dataset.rsave;
      try {
        await api('/api/admin/requests/' + id, { method: 'PUT', body: { status: $(`[data-rstatus="${id}"]`).value, manager: $(`[data-rmanager="${id}"]`).value, comments: $(`[data-rcomments="${id}"]`).value } });
        G.toast('Заявка обновлена', 'success'); loadRequests();
      } catch (e) { G.toast(e.message, 'error'); }
    }));
  }
  const fieldLabel = k => ({ name: 'Имя', contact: 'Контакт', company: 'Организация', inn: 'ИНН', phone: 'Телефон', email: 'E-mail', budget: 'Бюджет', purpose: 'Назначение', qty: 'Количество', equipment: 'Оборудование', deadline: 'Срок', goal: 'Цель', cpu: 'Процессор', gpu: 'Видеокарта', motherboard: 'Плата', ram: 'Память', storage: 'Накопители', psu: 'БП', case: 'Корпус', oldParts: 'Старые комплектующие', wishes: 'Пожелания', comment: 'Комментарий', subject: 'Тема', priorities: 'Приоритеты', specification: 'Спецификация' })[k] || k;

  async function loadProducts() {
    const d = await api('/api/admin/products'); cache.products = d.products; cache.categories = d.categories;
    $('#admin-content').innerHTML = head('Товары', 'Создание, редактирование, цены, скидки, остатки и характеристики', `<button class="btn btn-primary btn-sm" id="prod-add">${icon('plus')} Добавить товар</button><a class="btn btn-outline btn-sm" href="/api/admin/export?type=products" download>${icon('download')} CSV</a>`) + `
      <div class="admin-toolbar"><input id="prod-search" placeholder="Название, артикул, бренд" style="min-width:260px"><select id="prod-cat"><option value="">Все категории</option>${d.categories.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select><span class="muted text-sm">${d.products.length} позиций</span></div>
      <div class="admin-table-wrap"><table class="admin-table" id="prod-table"><thead><tr><th>Товар</th><th>Категория</th><th>Артикул</th><th>Розница</th><th>Закупка</th><th>Остаток</th><th>Наличие</th><th></th></tr></thead><tbody>
      ${d.products.map(p => `<tr data-prod="${esc(p.id)}" data-cat="${esc(p.category)}"><td><div style="display:flex;gap:10px;align-items:center"><img src="${esc(p.image)}" alt="" style="width:42px;height:36px;object-fit:cover;border-radius:3px"><span>${esc(p.name)}</span></div></td><td class="muted">${esc((d.categories.find(c => c.id === p.category) || {}).short || p.category)}</td><td class="mono text-xs">${esc(p.sku)}</td><td>${money(p.price)}${p.oldPrice ? `<br><span class="text-xs muted"><s>${money(p.oldPrice)}</s></span>` : ''}</td><td class="muted">${money(p.purchasePrice)}</td><td>${p.stock}</td><td><span class="status ${G.availability(p).cls} text-xs">${esc(G.availability(p).label)}</span></td><td><button class="btn btn-ghost btn-sm" data-pedit="${esc(p.id)}">Изменить</button></td></tr>`).join('')}
      </tbody></table></div>`;
    const filter = () => {
      const q = $('#prod-search').value.trim().toLowerCase(), c = $('#prod-cat').value;
      $$('#prod-table tbody tr').forEach(tr => {
        const p = d.products.find(x => x.id === tr.dataset.prod);
        tr.style.display = ((!q || (p.name + p.sku + p.brand).toLowerCase().includes(q)) && (!c || p.category === c)) ? '' : 'none';
      });
    };
    $('#prod-search').addEventListener('input', filter); $('#prod-cat').addEventListener('change', filter);
    $('#prod-add').addEventListener('click', () => productModal(null, d.categories));
    $$('[data-pedit]').forEach(b => b.addEventListener('click', () => productModal(d.products.find(x => x.id === b.dataset.pedit), d.categories)));
  }
  function productModal(p, cats) {
    const isNew = !p;
    G.modal(`<div class="modal-head"><h3>${isNew ? 'Новый товар' : 'Редактирование товара'}</h3><button class="icon-btn" data-close-modal>${icon('close')}</button></div>
      <div class="modal-body"><form id="prod-form"><div class="admin-grid-2">
        ${G.field('Название', 'name', { required: true, value: p ? p.name : '', full: true })}
        ${G.field('Категория', 'category', { type: 'select', options: cats.map(c => c.id), value: p ? p.category : 'cpu' })}
        ${G.field('Бренд', 'brand', { value: p ? p.brand : '' })}
        ${G.field('Артикул', 'sku', { value: p ? p.sku : '', placeholder: 'Генерируется автоматически' })}
        ${G.field('Розничная цена, ₽', 'price', { type: 'number', required: true, value: p ? p.price : '' })}
        ${G.field('Старая цена, ₽', 'oldPrice', { type: 'number', value: p ? (p.oldPrice || '') : '' })}
        ${G.field('Закупочная цена, ₽', 'purchasePrice', { type: 'number', value: p ? p.purchasePrice : '' })}
        ${G.field('Остаток, шт.', 'stock', { type: 'number', value: p ? p.stock : 0 })}
        ${G.field('Гарантия, мес.', 'warrantyMonths', { type: 'number', value: p ? p.warrantyMonths : 12 })}
        ${G.field('Изображение', 'image', { value: p ? p.image : '/img/cpu.webp', full: true })}
        <div class="field full"><label>Краткие характеристики (по одной на строку)</label><textarea id="p-short" rows="3">${esc(p ? (p.shortSpecs || []).join('\n') : '')}</textarea></div>
        <div class="field full"><label>Структурированные характеристики (JSON)</label><textarea id="p-attrs" rows="4" class="mono" style="font-size:11px">${esc(p ? JSON.stringify(p.attrs, null, 2) : '{}')}</textarea><span class="hint">Используются фильтрами каталога и проверкой совместимости</span></div>
        <div class="field full"><label>Описание</label><textarea id="p-desc" rows="3">${esc(p ? p.description : '')}</textarea></div>
        <div class="field"><label class="flex gap-8"><input type="checkbox" id="p-new" style="width:auto" ${p && p.isNew ? 'checked' : ''}> Новинка</label></div>
        <div class="field"><label class="flex gap-8"><input type="checkbox" id="p-pop" style="width:auto" ${p && p.isPopular ? 'checked' : ''}> Популярный товар</label></div>
        <div class="field full"><label class="flex gap-8"><input type="checkbox" id="p-sup" style="width:auto" ${p && p.availability.supplierConfirmed ? 'checked' : ''}> Поставка подтверждена поставщиком (можно заказывать при нулевом остатке)</label></div>
      </div></form></div>
      <div class="modal-foot">${!isNew && G.state.user.role === 'admin' ? '<button class="btn btn-outline" id="prod-delete" style="margin-right:auto;color:var(--red)">Удалить</button>' : ''}<button class="btn btn-outline" data-close-modal>Отмена</button><button class="btn btn-primary" id="prod-save">Сохранить</button></div>`, { class: 'admin-modal' });
    $('#prod-save').addEventListener('click', async () => {
      const f = $('#prod-form'), v = G.formValues(f);
      if (!v.name || !v.price) { G.toast('Заполните название и цену', 'error'); return; }
      let attrs = {};
      try { attrs = JSON.parse($('#p-attrs').value || '{}'); } catch (e) { G.toast('Некорректный JSON характеристик', 'error'); return; }
      const body = Object.assign({}, v, {
        attrs, shortSpecs: $('#p-short').value.split('\n').filter(Boolean), description: $('#p-desc').value,
        isNew: $('#p-new').checked, isPopular: $('#p-pop').checked, supplierConfirmed: $('#p-sup').checked
      });
      try {
        await api(isNew ? '/api/admin/products' : '/api/admin/products/' + p.id, { method: isNew ? 'POST' : 'PUT', body });
        G.closeModal(); G.toast('Товар сохранён', 'success'); loadProducts();
      } catch (e) { G.toast(e.message, 'error'); }
    });
    const del = $('#prod-delete');
    if (del) del.addEventListener('click', async () => {
      if (!confirm('Удалить товар без возможности восстановления?')) return;
      try { await api('/api/admin/products/' + p.id, { method: 'DELETE' }); G.closeModal(); G.toast('Товар удалён'); loadProducts(); }
      catch (e) { G.toast(e.message, 'error'); }
    });
  }

  async function loadCategories() {
    const d = await api('/api/admin/categories'); cache.categories = d.categories;
    $('#admin-content').innerHTML = head('Категории и SEO', 'ЧПУ, заголовки, метатеги и набор фильтров каждой категории') +
      d.categories.map(c => `<div class="chart-card" style="margin-bottom:14px"><div class="between mb-16" style="flex-wrap:wrap;gap:10px"><div class="flex gap-16" style="align-items:center"><img src="${esc(c.image)}" alt="" style="width:64px;height:52px;object-fit:cover;border-radius:4px"><div><h3 style="font-size:17px">${esc(c.name)}</h3><div class="text-xs muted mono">${esc(c.path)} · фильтров: ${c.filters.length}</div></div></div><span class="pill">${esc(c.group)}</span></div>
      <div class="admin-grid-2"><div class="field"><label>H1</label><input data-cat-h1="${c.id}" value="${esc(c.h1 || '')}"></div><div class="field"><label>Title</label><input data-cat-title="${c.id}" value="${esc(c.seoTitle || '')}"></div><div class="field full"><label>Description</label><textarea data-cat-desc="${c.id}" rows="2">${esc(c.seoDescription || '')}</textarea></div></div>
      <div class="mt-16"><div class="text-xs muted mb-8">Активные фильтры: ${c.filters.map(f => `<span class="pill" style="margin-right:5px">${esc(f.label)}</span>`).join('')}</div></div>
      <button class="btn btn-outline btn-sm mt-16" data-cat-save="${c.id}">Сохранить SEO</button></div>`).join('');
    $$('[data-cat-save]').forEach(b => b.addEventListener('click', async () => {
      const id = b.dataset.catSave;
      try {
        await api('/api/admin/categories/' + id, { method: 'PUT', body: { h1: $(`[data-cat-h1="${id}"]`).value, seoTitle: $(`[data-cat-title="${id}"]`).value, seoDescription: $(`[data-cat-desc="${id}"]`).value } });
        G.toast('SEO-настройки сохранены', 'success');
      } catch (e) { G.toast(e.message, 'error'); }
    }));
  }

  async function loadContent() {
    const d = await api('/api/admin/articles'); const s = G.state.settings;
    $('#admin-content').innerHTML = head('Контент и статьи', 'Главная страница, баннеры, статьи, контакты и специальные предложения') + `
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:16px">
        <div class="chart-card"><h3>Блоки главной страницы</h3>${Object.entries(s.homeBlocks || {}).map(([k, v]) => `<label class="between" style="padding:10px 0;border-bottom:1px solid var(--line);font-size:13px;cursor:pointer"><span>${esc(blockLabel(k))}</span><input type="checkbox" data-block="${k}" ${v ? 'checked' : ''} style="width:auto"></label>`).join('')}<button class="btn btn-primary btn-sm mt-16" id="blocks-save">Сохранить блоки</button></div>
        <div class="chart-card"><h3>Опубликованные статьи</h3>${d.articles.map(a => `<div class="between" style="padding:9px 0;border-bottom:1px solid var(--line);gap:10px"><div><div class="text-sm" style="font-weight:600">${esc(a.title)}</div><div class="text-xs muted">${esc(a.category)} · ${G.dateShort(a.date)}</div></div><a class="btn btn-ghost btn-sm" href="/blog/${esc(a.slug)}">Открыть</a></div>`).join('')}
          <div class="field mt-16"><label>Заголовок новой статьи</label><input id="art-title" placeholder="Например: Как выбрать блок питания"></div>
          <div class="field mt-8"><label>Краткое описание</label><textarea id="art-excerpt" rows="2"></textarea></div>
          <div class="field mt-8"><label>Текст (HTML)</label><textarea id="art-body" rows="3" placeholder="<p>Текст статьи...</p>"></textarea></div>
          <button class="btn btn-outline btn-sm mt-16" id="art-add">Опубликовать статью</button></div>
      </div>
      <div class="chart-card mt-16"><h3>Специальные предложения и промокоды</h3><div class="admin-grid-3">${(s.promos || []).map(p => `<div class="info-card" style="margin:0"><div class="mono accent">${esc(p.code)}</div><div class="text-sm mt-8">Скидка ${p.percent}% · ${p.active ? 'активен' : 'выключен'}</div></div>`).join('')}</div><p class="form-note mt-16">Управление баннерами, подборками товаров и спецпредложениями вынесено в этот раздел. Изменения сохраняются без правки кода.</p></div>`;
    $('#blocks-save').addEventListener('click', async () => {
      const blocks = Object.fromEntries($$('[data-block]').map(x => [x.dataset.block, x.checked]));
      try { await api('/api/admin/settings', { method: 'PUT', body: { homeBlocks: blocks } }); G.state.settings.homeBlocks = blocks; G.toast('Блоки сохранены', 'success'); }
      catch (e) { G.toast(e.message, 'error'); }
    });
    $('#art-add').addEventListener('click', async () => {
      const title = $('#art-title').value.trim();
      if (!title) { G.toast('Введите заголовок', 'error'); return; }
      try { await api('/api/admin/articles', { method: 'POST', body: { title, excerpt: $('#art-excerpt').value, body: $('#art-body').value || '<p>Текст статьи.</p>', category: 'Новости' } }); G.toast('Статья опубликована', 'success'); loadContent(); }
      catch (e) { G.toast(e.message, 'error'); }
    });
  }
  const blockLabel = k => ({ categories: 'Категории на главной', ready: 'Готовые компьютеры', custom: 'Блок индивидуальной сборки', popular: 'Популярные товары / новинки / скидки', business: 'Блок для бизнеса', articles: 'Последние статьи', advantages: 'Преимущества компании' })[k] || k;

  async function loadSuppliers() {
    const d = await api('/api/admin/suppliers');
    $('#admin-content').innerHTML = head('Поставщики', 'Условия, контакты, артикулы, закупочные цены, сроки и дата обновления прайса', `<button class="btn btn-primary btn-sm" id="sup-add">${icon('plus')} Добавить поставщика</button>`) + `
      <div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Поставщик</th><th>Контакт</th><th>Телефон / e-mail</th><th>Условия</th><th>Артикулов</th><th>Прайс</th><th>Срок</th></tr></thead><tbody>${d.suppliers.map(s => `<tr><td><strong>${esc(s.name)}</strong></td><td>${esc(s.contact || '—')}</td><td>${esc(s.phone || '')}<br><span class="text-xs muted">${esc(s.email || '')}</span></td><td class="muted text-xs">${esc(s.terms || '')}</td><td>${num(s.skus || 0)}</td><td>${esc(s.priceUpdated || '')}</td><td>${s.leadDays || '—'} дн.</td></tr>`).join('')}</tbody></table></div>
      <div class="info-card mt-16"><h4>Импорт прайс-листов</h4><p class="text-sm muted mt-8">Запланирован на этапе автоматизации: загрузка CSV/XLSX, сопоставление артикулов, обновление закупочных цен и остатков, а также интеграции через API поставщиков. Модуль спроектирован как отдельная сущность SupplierPrices.</p></div>`;
    $('#sup-add').addEventListener('click', () => {
      G.modal(`<div class="modal-head"><h3>Новый поставщик</h3><button class="icon-btn" data-close-modal>${icon('close')}</button></div><div class="modal-body"><form id="sup-form"><div class="admin-grid-2">${G.field('Название', 'name', { required: true, full: true })}${G.field('Контактное лицо', 'contact')}${G.field('Телефон', 'phone')}${G.field('E-mail', 'email')}${G.field('Срок поставки, дней', 'leadDays', { type: 'number', value: 3 })}${G.field('Условия', 'terms', { full: true })}</div></form></div><div class="modal-foot"><button class="btn btn-outline" data-close-modal>Отмена</button><button class="btn btn-primary" id="sup-save">Сохранить</button></div>`);
      $('#sup-save').addEventListener('click', async () => {
        const v = G.formValues($('#sup-form'));
        if (!v.name) { G.toast('Укажите название', 'error'); return; }
        try { await api('/api/admin/suppliers', { method: 'POST', body: v }); G.closeModal(); G.toast('Поставщик добавлен', 'success'); loadSuppliers(); }
        catch (e) { G.toast(e.message, 'error'); }
      });
    });
  }

  async function loadFinance() {
    if (G.state.user.role !== 'admin') { $('#admin-content').innerHTML = head('Финансы', 'Раздел доступен только сотрудникам с соответствующими правами') + `<div class="empty-state">${icon('shield')}<h3>Недостаточно прав</h3><p>Закупочные цены и финансовые показатели скрыты для роли «Менеджер».</p></div>`; return; }
    const d = await api('/api/admin/finance');
    $('#admin-content').innerHTML = head('Финансовая аналитика', 'Выручка, себестоимость, валовая прибыль и наиболее продаваемые позиции') + `
      <div class="kpi-grid">${kpi('Выручка', money(d.revenue))}${kpi('Себестоимость', money(d.cost))}${kpi('Валовая прибыль', money(d.grossProfit), 'Маржа ' + d.margin + '%')}${kpi('Средний чек', money(d.avgCheck), d.orders + ' заказов')}</div>
      <div class="chart-card"><h3>Динамика выручки</h3>${chartSvg(d.byDay)}</div>
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:16px"><div class="admin-table-wrap"><div style="padding:16px;font-weight:600;font-size:14px">Топ товаров</div><table class="admin-table"><thead><tr><th>Товар</th><th>Продано</th><th>Выручка</th></tr></thead><tbody>${d.topProducts.map(p => `<tr><td>${esc(p.name)}</td><td>${p.qty} шт.</td><td>${money(p.revenue)}</td></tr>`).join('')}</tbody></table></div>
      <div class="chart-card"><h3>Выручка по категориям</h3>${d.byCategory.map(c => `<div class="between text-sm" style="padding:10px 0;border-bottom:1px solid var(--line)"><span>${esc(c.name)}</span><span class="mono">${money(c.value)}</span></div>`).join('')}</div></div>`;
  }

  function loadSettings() {
    const s = G.state.settings;
    $('#admin-content').innerHTML = head('Настройки', 'Контакты, тексты главной, стоимость услуг и логистики') + `
      <div class="chart-card"><form id="settings-form"><div class="admin-grid-2">
        ${G.field('Телефон', 'phone', { value: s.phone })}${G.field('Телефон B2B', 'phoneB2B', { value: s.phoneB2B })}
        ${G.field('E-mail', 'email', { value: s.email })}${G.field('E-mail B2B', 'emailB2B', { value: s.emailB2B })}
        ${G.field('Адрес', 'address', { value: s.address, full: true })}${G.field('Часы работы', 'hours', { value: s.hours, full: true })}
        ${G.field('Заголовок главной', 'heroTitle', { value: s.heroTitle, full: true })}${G.field('Текст главной', 'heroText', { type: 'textarea', value: s.heroText, full: true })}
        ${G.field('Стоимость сборки, ₽', 'assemblyFee', { type: 'number', value: s.assemblyFee })}${G.field('Доставка по Москве, ₽', 'deliveryMoscow', { type: 'number', value: s.deliveryMoscow })}
      </div><button class="btn btn-primary mt-24" type="submit">Сохранить настройки</button></form></div>
      <div class="chart-card mt-16"><h3>Безопасность и соответствие</h3><ul class="prose" style="font-size:13px"><li>Сессии в HttpOnly-cookie, пароли хешируются scrypt, проверка Origin для изменяющих запросов</li><li>Роли: клиент, менеджер, администратор; финансовые данные доступны только администратору</li><li>Валидация форм на сервере, ограничение частоты запросов, проверка расширений и размера загружаемых файлов</li><li>Данные банковских карт не хранятся: оплата через официальный платёжный сервис</li><li>Персональные данные обрабатываются в соответствии с 152-ФЗ; резервное копирование БД настраивается при развёртывании</li></ul></div>`;
    $('#settings-form').addEventListener('submit', async e => {
      e.preventDefault(); const v = G.formValues(e.target);
      v.assemblyFee = Number(v.assemblyFee); v.deliveryMoscow = Number(v.deliveryMoscow);
      try { const r = await api('/api/admin/settings', { method: 'PUT', body: v }); G.state.settings = r.settings; G.toast('Настройки сохранены', 'success'); }
      catch (err) { G.showFormMessage(e.target, err.message); }
    });
  }

  async function loadSection(name) {
    section = name;
    $$('[data-asec]').forEach(b => b.classList.toggle('active', b.dataset.asec === name));
    const c = $('#admin-content');
    c.innerHTML = '<div class="skeleton" style="height:300px;border-radius:10px"></div>';
    try {
      const map = { overview: loadOverview, orders: loadOrders, requests: loadRequests, products: loadProducts, categories: loadCategories, content: loadContent, suppliers: loadSuppliers, finance: loadFinance, settings: loadSettings };
      await (map[name] || loadOverview)();
    } catch (e) { c.innerHTML = `<div class="empty-state">${icon('alert')}<h3>Ошибка загрузки раздела</h3><p>${esc(e.message)}</p></div>`; }
  }
  function bindNav() { $$('[data-asec]').forEach(b => b.addEventListener('click', () => loadSection(b.dataset.asec))); }

  // ------------------------------------------------------------------ view
  async function adminView() {
    let me;
    try { me = (await api('/api/auth/me')).user; } catch (e) { me = null; }
    G.state.user = me;
    if (!me || !['admin', 'manager'].includes(me.role)) {
      const html = `<div class="container section"><div class="auth-wrap" style="max-width:520px"><div class="auth-form" style="grid-column:1/-1">
        <div class="eyebrow">Закрытый раздел</div><h1 style="font-size:32px;margin:14px 0 10px">Административная панель</h1>
        <p class="muted text-sm mb-24">Войдите под учётной записью сотрудника. Заказы, заявки, товары и финансы доступны только авторизованным ролям.</p>
        <form id="admin-login"><div class="form-grid one">${G.field('E-mail', 'email', { required: true, type: 'email', value: 'admin@grafit-pc.ru' })}${G.field('Пароль', 'password', { required: true, type: 'password', value: 'admin123' })}</div>
        <button class="btn btn-primary btn-block btn-lg mt-24" type="submit">Войти в панель</button></form>
        <div class="demo-accounts"><strong>Демо-доступы:</strong><br>Администратор: admin@grafit-pc.ru / admin123 (все разделы, включая финансы)<br>Менеджер: manager@grafit-pc.ru / manager123 (без финансов)</div>
        <a class="link-arrow mt-24" href="/">Вернуться на сайт ${icon('arrow')}</a>
      </div></div></div>`;
      return { html, title: 'Вход в административную панель — ГРАФИТ', mount() {
        $('#admin-login').addEventListener('submit', async e => {
          e.preventDefault(); const f = e.target;
          try { const r = await api('/api/auth/login', { method: 'POST', body: G.formValues(f) }); G.state.user = r.user; G.render(); }
          catch (err) { G.showFormMessage(f, err.message); }
        });
      } };
    }
    return { html: shell(), title: 'Административная панель — ГРАФИТ', description: 'Управление товарами, заказами, заявками, контентом и аналитикой.', mount() { bindNav(); loadSection('overview'); } };
  }
  G.register('/admin', adminView);
})();

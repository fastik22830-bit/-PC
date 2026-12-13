/* ГРАФИТ — services, information pages, blog and personal account */
(function () {
  const G = GF, { $, $$, esc, money, icon, api } = G;
  const pageHero = (o) => `<div class="page-hero"><div class="ph-glow"></div><div class="container">${G.breadcrumbs(o.crumbs)}${o.eyebrow ? `<div class="eyebrow">${esc(o.eyebrow)}</div>` : ''}<h1>${o.title}</h1>${o.text ? `<p>${o.text}</p>` : ''}${o.right || ''}</div></div>`;
  const crumbs = (label, extra) => [{ label: 'Главная', url: '/' }].concat(extra || []).concat([{ label }]);

  function requestFormScript(formId, type, extra) {
    const form = $('#' + formId);
    if (!form) return;
    G.bindRadioCards(form);
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const v = G.formValues(form);
      if (!String(v.name || '').trim() || String(v.phone || '').replace(/\D/g, '').length < 10) { G.showFormMessage(form, 'Укажите имя и корректный телефон'); return; }
      const btn = form.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Отправляем заявку...';
      try {
        let files = [];
        const fileInput = form.querySelector('input[type=file]');
        if (fileInput && fileInput.files[0]) {
          const f = await G.uploadFile(fileInput.files[0]);
          if (f) files = [f];
        }
        const payload = Object.assign({}, v, extra ? extra(v) : {});
        delete payload.file;
        await api('/api/requests', { method: 'POST', body: { type, payload, files, source: 'Сайт / ' + location.pathname } });
        form.innerHTML = `<div class="form-message success show">Заявка принята! Менеджер свяжется с вами в рабочее время. Мы подготовим несколько вариантов и согласуем спецификацию.</div><div class="flex gap-12 mt-24" style="flex-wrap:wrap"><a class="btn btn-primary" href="/catalog">Вернуться в каталог</a><a class="btn btn-outline" href="/configurator">Открыть конфигуратор</a></div>`;
        G.toast('Заявка отправлена', 'success');
      } catch (err) { G.showFormMessage(form, err.message); btn.disabled = false; btn.textContent = 'Отправить заявку'; }
    });
  }
  function contactFields(prefix) {
    return `<div class="form-section"><h3>Контактные данные</h3><p class="fs-sub">Мы используем данные только для связи по вашей заявке.</p><div class="form-grid">${G.field('Имя', 'name', { required: true, placeholder: 'Как к вам обращаться' })}${G.field('Телефон', 'phone', { required: true, placeholder: '+7 (999) 000-00-00' })}${G.field('Электронная почта', 'email', { required: true, type: 'email', placeholder: 'mail@example.ru' })}</div></div>`;
  }

  // ------------------------------------------------------------------ custom build
  function customBuild() {
    const purposes = ['Домашний компьютер', 'Игровой', 'Офисный', 'Работа с графикой', 'Монтаж видео', '3D и моделирование', 'Программирование', 'Другое'];
    const html = `${pageHero({ crumbs: crumbs('Индивидуальная сборка'), eyebrow: 'Индивидуальная сборка', title: 'Компьютер под ваши задачи и бюджет', text: 'Не хотите самостоятельно подбирать комплектующие? Опишите задачу — мы подготовим 2–3 варианта спецификации с прозрачной сметой и обоснуем каждый выбор.' })}
    <div class="container section"><div class="grid grid-3" style="gap:16px;margin-bottom:56px">
      <div class="service-card"><div class="sv-num">01</div><h4>Экономичный</h4><p>Рациональная база под текущие задачи с понятным путём апгрейда.</p></div>
      <div class="service-card"><div class="sv-num">02</div><h4>Оптимальный</h4><p>Баланс цены и производительности — самый востребованный вариант.</p></div>
      <div class="service-card"><div class="sv-num">03</div><h4>Производительный</h4><p>Запас мощности на несколько лет и под тяжёлые проекты.</p></div>
    </div>
    <div class="checkout-grid"><form id="build-form">
      <div class="form-section"><h3>Задача и бюджет</h3><p class="fs-sub">Чем точнее описание, тем полезнее будут варианты конфигурации.</p>
        <div class="form-grid">${G.field('Бюджет', 'budget', { required: true, type: 'select', options: ['до 60 000 ₽', '60 000 – 100 000 ₽', '100 000 – 150 000 ₽', '150 000 – 250 000 ₽', '250 000 – 400 000 ₽', 'свыше 400 000 ₽'] })}${G.field('Назначение компьютера', 'purpose', { required: true, type: 'select', options: purposes })}</div>
        <div class="field mt-16"><label>Приоритеты (можно несколько)</label><div class="chip-choices">${purposes.slice(1, 7).map(p => `<span class="chip-choice" data-chip="${esc(p)}">${esc(p)}</span>`).join('')}</div><input type="hidden" name="priorities" id="build-priorities"></div>
      </div>
      <div class="form-section"><h3>Пожелания к комплектации</h3><div class="form-grid">
        ${G.field('Предпочтительный процессор или видеокарта', 'cpu', { placeholder: 'Например: Ryzen 7 или RTX 4070' })}
        ${G.field('Старые комплектующие для использования', 'oldParts', { placeholder: 'Корпус, БП, накопители...' })}
        ${G.field('Пожелания к внешнему виду', 'wishes', { full: true, placeholder: 'Без подсветки, компактный корпус, тихая система...' })}
        ${G.field('Дополнительные требования', 'comment', { full: true, type: 'textarea', placeholder: 'Периферия, монитор, ПО, сроки, особенности помещения...' })}</div></div>
      ${contactFields()}
      <button class="btn btn-primary btn-lg" type="submit">Отправить заявку на подбор ${G.icon('arrow')}</button>
      <p class="form-note mt-16">Отправляя заявку, вы соглашаетесь с обработкой персональных данных в соответствии с 152-ФЗ.</p>
    </form><aside><div class="summary-card"><h3>Как мы работаем</h3><div class="steps" style="grid-template-columns:1fr;gap:18px;margin-top:20px">
      <div class="step"><div class="step-num">01 / ЗАЯВКА</div><h4>Получаем задачу</h4><p>Изучаем бюджет, софт и пожелания к системе.</p></div>
      <div class="step"><div class="step-num">02 / ПОДБОР</div><h4>Готовим 2–3 варианта</h4><p>Спецификация, стоимость и пояснения по компонентам.</p></div>
      <div class="step"><div class="step-num">03 / СОГЛАСОВАНИЕ</div><h4>Уточняем детали</h4><p>Проверяем совместимость, наличие и сроки поставки.</p></div>
      <div class="step"><div class="step-num">04 / СБОРКА</div><h4>Собираем и тестируем</h4><p>Стресс-тест, гарантия и передача клиенту.</p></div>
    </div><div class="divider mt-24 mb-24"></div><p class="text-sm muted">Предпочитаете подобрать самостоятельно?</p><a class="btn btn-outline btn-block mt-8" href="/configurator">Открыть конфигуратор ПК</a></div></aside></div></div>`;
    return { html, title: 'Индивидуальная сборка компьютера под задачи и бюджет — Москва | ГРАФИТ', description: 'Закажите индивидуальную сборку ПК: подготовим 2–3 варианта конфигурации под игры, монтаж, 3D или офис с проверкой совместимости и гарантией.', mount() {
      $$('#build-form .chip-choice[data-chip]').forEach(c => c.addEventListener('click', () => {
        c.classList.toggle('active');
        $('#build-priorities').value = $$('#build-form .chip-choice.active[data-chip]').map(x => x.dataset.chip).join(', ');
      }));
      requestFormScript('build-form', 'build');
    } };
  }

  // ------------------------------------------------------------------ upgrade
  function upgrade() {
    const goals = ['Игры в Full HD', 'Игры в 2K / 4K', 'Монтаж видео', '3D и рендер', 'Работа с офисными приложениями', 'Разработка', 'Тихая работа', 'Другое'];
    const html = `${pageHero({ crumbs: crumbs('Апгрейд компьютера'), eyebrow: 'Апгрейд компьютера', title: 'Модернизация вашего компьютера', text: 'Подберём и заменим комплектующие с учётом текущей платформы. Сервис предназначен для апгрейда, а не для ремонта сторонней техники.' })}
    <div class="container section"><div class="grid grid-3" style="margin-bottom:48px">
      <div class="service-card"><div class="sv-num">МИНИМАЛЬНЫЙ</div><h4>Быстрый эффект</h4><p>SSD и память — заметный прирост отзывчивости при небольшом бюджете.</p></div>
      <div class="service-card"><div class="sv-num">ОПТИМАЛЬНЫЙ</div><h4>Баланс вложений</h4><p>Обновление видеокарты и блока питания с сохранением платформы.</p></div>
      <div class="service-card"><div class="sv-num">МАКСИМАЛЬНЫЙ</div><h4>В рамках бюджета</h4><p>Смена платформы целиком, если это выгоднее частичной замены.</p></div>
    </div>
    <div class="checkout-grid"><form id="upgrade-form">
      <div class="form-section"><h3>Текущая конфигурация</h3><p class="fs-sub">Заполните известные поля или приложите файл / скриншот со спецификацией.</p><div class="form-grid">
        ${G.field('Процессор', 'cpu', { placeholder: 'Intel Core i5-8400' })}${G.field('Видеокарта', 'gpu', { placeholder: 'GTX 1060 6 ГБ' })}
        ${G.field('Материнская плата', 'motherboard', { placeholder: 'ASUS B360M' })}${G.field('Оперативная память', 'ram', { placeholder: '16 ГБ DDR4' })}
        ${G.field('Накопители', 'storage', { placeholder: '256 ГБ SSD + 1 ТБ HDD' })}${G.field('Блок питания', 'psu', { placeholder: '500 Вт' })}
        ${G.field('Корпус', 'case', { placeholder: 'Модель или форм-фактор' })}${G.field('Желаемый бюджет', 'budget', { required: true, placeholder: 'до 60 000 ₽' })}
        ${G.field('Цель модернизации', 'goal', { full: true, type: 'select', options: goals })}
        ${G.field('Описание задачи или желаемый результат', 'comment', { full: true, type: 'textarea', placeholder: 'Что не устраивает сейчас, какие задачи должны решаться, что хочется сохранить...' })}
        <div class="field full"><label for="f_upfile">Файл или скриншот с характеристиками</label><input type="file" id="f_upfile" name="file" accept=".pdf,.xlsx,.xls,.csv,.doc,.docx,.png,.jpg,.jpeg,.webp"><span class="hint">PDF, XLSX, DOC, изображение, до 5 МБ</span></div>
      </div></div>
      ${contactFields()}
      <button class="btn btn-primary btn-lg" type="submit">Отправить заявку на апгрейд ${G.icon('arrow')}</button>
      <p class="form-note mt-16">Мы подбираем и устанавливаем совместимые комплектующие. Ремонт неисправной техники сторонних производителей не выполняется.</p>
    </form><aside><div class="summary-card"><h3>Что вы получите</h3><ul style="margin-top:18px"><li class="text-sm muted" style="padding:9px 0;border-bottom:1px solid var(--line)">3 варианта модернизации в рамках бюджета</li><li class="text-sm muted" style="padding:9px 0;border-bottom:1px solid var(--line)">Проверку совместимости с текущей платформой</li><li class="text-sm muted" style="padding:9px 0;border-bottom:1px solid var(--line)">Стоимость комплектующих и работ отдельно</li><li class="text-sm muted" style="padding:9px 0">Рекомендации, что имеет смысл оставить</li></ul>
      <div class="divider mt-24 mb-24"></div><p class="text-sm muted">Планируете новую систему вместо апгрейда?</p><a class="btn btn-outline btn-block mt-8" href="/custom-build">Индивидуальная сборка</a></div></aside></div></div>`;
    return { html, title: 'Апгрейд компьютера — подбор и замена комплектующих | ГРАФИТ', description: 'Заявка на модернизацию ПК: подготовим минимальный, оптимальный и максимальный вариант апгрейда в рамках бюджета с проверкой совместимости.', mount() { requestFormScript('upgrade-form', 'upgrade'); } };
  }

  // ------------------------------------------------------------------ business
  function business() {
    const html = `${pageHero({ crumbs: crumbs('Для бизнеса'), eyebrow: 'Корпоративные продажи / B2B', title: 'Поставка компьютерной техники организациям', text: 'Оснащение офисов, рабочие станции, партии комплектующих и периферии. Работаем по договору, с безналичной оплатой и полным пакетом закрывающих документов.' })}
    <div class="container section">
      <div class="service-grid" style="margin-bottom:56px">
        <div class="service-card"><div class="sv-num">01</div><h4>Оснащение офисов</h4><p>Типовые конфигурации рабочих мест с единой платформой для простого обслуживания.</p></div>
        <div class="service-card"><div class="sv-num">02</div><h4>Поставки партиями</h4><p>Компьютеры, ноутбуки и комплектующие по согласованному графику отгрузок.</p></div>
        <div class="service-card"><div class="sv-num">03</div><h4>Рабочие места под ключ</h4><p>Системный блок, монитор, периферия, сетевое оборудование и согласованная спецификация.</p></div>
        <div class="service-card"><div class="sv-num">04</div><h4>Индивидуальные спецификации</h4><p>Подбор под софт, нагрузки и требования ИТ-отдела заказчика.</p></div>
        <div class="service-card"><div class="sv-num">05</div><h4>Договор и документы</h4><p>Счёт, договор, товарная накладная, закрывающие документы, работа с НДС.</p></div>
        <div class="service-card"><div class="sv-num">06</div><h4>Логистика</h4><p>Самовывоз в Москве, доставка по городу и отправка транспортными компаниями в регионы.</p></div>
      </div>
      <div class="split-banner" style="margin-bottom:56px"><div class="sb-text" style="padding:38px"><div class="eyebrow">Процесс</div><h2>От спецификации до отгрузки</h2><div class="steps" style="grid-template-columns:repeat(2,1fr);margin-top:24px">
        <div class="step"><div class="step-num">01</div><h4>Запрос</h4><p>Присылаете спецификацию или описание задачи.</p></div>
        <div class="step"><div class="step-num">02</div><h4>КП</h4><p>Готовим расчёт, сроки и условия поставки.</p></div>
        <div class="step"><div class="step-num">03</div><h4>Договор</h4><p>Согласовываем документы и график отгрузок.</p></div>
        <div class="step"><div class="step-num">04</div><h4>Поставка</h4><p>Комплектуем, проверяем и отгружаем партию.</p></div>
      </div></div><div class="sb-img"><img src="/img/service-banner.webp" alt="" loading="lazy"></div></div>

      <div class="checkout-grid"><form id="business-form">
        <div class="form-section"><h3>Корпоративная заявка</h3><p class="fs-sub">Заявка поступит в административную панель с типом «B2B» и будет передана отделу корпоративных продаж.</p><div class="form-grid">
          ${G.field('Название организации', 'company', { required: true })}${G.field('ИНН', 'inn', { required: true, placeholder: '10 или 12 цифр' })}
          ${G.field('Контактное лицо', 'name', { required: true })}${G.field('Телефон', 'phone', { required: true })}
          ${G.field('Электронная почта', 'email', { required: true, type: 'email' })}${G.field('Количество компьютеров / рабочих мест', 'qty', { required: true, placeholder: 'например, 35' })}
          ${G.field('Тип необходимого оборудования', 'equipment', { full: true, type: 'select', options: ['Офисные ПК', 'Рабочие станции', 'Ноутбуки', 'Мониторы и периферия', 'Комплектующие', 'Сетевое оборудование', 'Комплексная поставка'] })}
          ${G.field('Бюджет', 'budget', { placeholder: 'Например: 2 500 000 ₽' })}${G.field('Срок поставки', 'deadline', { placeholder: 'Январь 2027' })}
          ${G.field('Комментарий', 'comment', { full: true, type: 'textarea', placeholder: 'Требования к конфигурациям, необходимость КП, документы, график поставки...' })}
          <div class="field full"><label for="f_bfile">Готовая спецификация (Excel / PDF)</label><input type="file" id="f_bfile" name="file" accept=".pdf,.xlsx,.xls,.csv,.doc,.docx"><span class="hint">XLSX, PDF, DOC, CSV, до 5 МБ</span></div>
        </div></div>
        <button class="btn btn-primary btn-lg" type="submit">Отправить корпоративную заявку ${G.icon('arrow')}</button>
        <p class="form-note mt-16">Также можно запросить коммерческое предложение или расчёт крупной партии — укажите это в комментарии.</p>
      </form><aside><div class="summary-card"><h3>Отдел корпоративных продаж</h3>
        <div class="mt-16"><div class="eyebrow plain">Телефон</div><a href="tel:${(G.state.settings.phoneB2B || '').replace(/[^\d+]/g, '')}" style="font-size:18px;font-weight:600">${esc(G.state.settings.phoneB2B || '')}</a></div>
        <div class="mt-16"><div class="eyebrow plain">E-mail</div><a href="mailto:${esc(G.state.settings.emailB2B || '')}" style="font-size:14px">${esc(G.state.settings.emailB2B || '')}</a></div>
        <div class="mt-16"><div class="eyebrow plain">Адрес</div><p class="text-sm muted">${esc(G.state.settings.address || '')}</p></div>
        <div class="divider mt-24 mb-24"></div><p class="text-sm muted">Работаем с юридическими лицами и ИП: договор, безналичная оплата, закрывающие документы, отсрочка по согласованию.</p>
        <a class="btn btn-outline btn-block mt-16" href="/contacts">Все контакты</a>
      </div></aside></div>
    </div>`;
    return { html, title: 'Компьютерная техника для бизнеса — корпоративные поставки | ГРАФИТ', description: 'Комплексные поставки компьютерной техники организациям: оснащение офисов, партии ПК, спецификации, договор, безналичная оплата и закрывающие документы.', mount() { requestFormScript('business-form', 'business'); } };
  }

  // ------------------------------------------------------------------ info pages
  const infoNav = [
    { url: '/about', label: 'О компании' }, { url: '/delivery', label: 'Доставка и оплата' },
    { url: '/warranty', label: 'Гарантия' }, { url: '/contacts', label: 'Контакты' },
    { url: '/blog', label: 'Блог и статьи' }
  ];
  function infoLayout(active, content) {
    return `<div class="container section"><div class="info-layout"><nav class="side-nav">${infoNav.map(x => `<a href="${x.url}" class="${active === x.url ? 'active' : ''}">${x.label}</a>`).join('')}</nav><div class="prose">${content}</div></div></div>`;
  }
  function about() {
    const html = `${pageHero({ crumbs: crumbs('О компании'), eyebrow: 'О компании', title: 'ГРАФИТ — техника, в которой мы отвечаем за каждую деталь', text: 'Интернет-магазин компьютерной техники, комплектующих и готовых систем собственной сборки. Работаем с частными покупателями и организациями в Москве и регионах.' })}
      ${infoLayout('/about', `<h2>Чем мы занимаемся</h2><p>Мы продаём компьютерную технику и комплектующие, собираем готовые системы, подбираем конфигурации под конкретные задачи и поставляем оборудование организациям. Основной акцент — торговля, комплектация и собственные сборки, а не ремонт сторонней техники.</p>
      <ul><li>Розничная продажа готовых компьютеров и комплектующих</li><li>Индивидуальный подбор конфигурации и сборка под заказ</li><li>Продажа ноутбуков, мониторов, периферии и сетевого оборудования</li><li>Модернизация компьютеров путём подбора и замены комплектующих</li><li>Комплексные поставки оборудования для юридических лиц</li></ul>
      <h2>Принципы работы</h2><div class="info-card"><h3>Прозрачная спецификация</h3><p>Каждая позиция в смете видна клиенту: модель, цена, срок поставки и причина выбора. Мы объясняем, где увеличение бюджета даёт прирост, а где нет.</p></div>
      <div class="info-card"><h3>Честное наличие</h3><p>Товар нельзя добавить в корзину, если его нет в наличии и поставка не подтверждена поставщиком. Статусы остатков обновляются после оформления заказа.</p></div>
      <div class="info-card"><h3>Проверка перед выдачей</h3><p>Готовые системы проходят сборку, проверку кабель-менеджмента, стресс-тест и контроль температур. Результаты фиксируются в заказе.</p></div>
      <h2>Собственная сборка</h2><p>Наша мастерская — это производственный участок при магазине, а не сервис по ремонту чужой техники. Здесь комплектуют, собирают и тестируют заказанные у нас конфигурации, а также проводят согласованный апгрейд.</p>
      <div class="contact-grid mt-24"><div class="contact-card"><div class="cc-label">Город</div><strong>Москва</strong><p>${esc(G.state.settings.address || '')}</p></div><div class="contact-card"><div class="cc-label">Связь</div><strong>${esc(G.state.settings.phone || '')}</strong><p>${esc(G.state.settings.email || '')}</p></div></div>
      <h2>Реквизиты и документы</h2><p>Работаем с юридическими лицами по договору, предоставляем счёт, спецификацию и закрывающие документы. Для получения реквизитов и образцов документов обратитесь в отдел корпоративных продаж: ${esc(G.state.settings.emailB2B || '')}.</p>`)}`;
    return { html, title: 'О компании ГРАФИТ — магазин и собственная сборка компьютеров', description: 'ГРАФИТ: продажа компьютерной техники, комплектующих и готовых ПК собственной сборки, индивидуальный подбор и поставки для организаций в Москве.' };
  }
  function delivery() {
    const html = `${pageHero({ crumbs: crumbs('Доставка и оплата'), eyebrow: 'Информация', title: 'Доставка и оплата', text: 'Условия получения заказа в Москве и других регионах, а также доступные способы оплаты.' })}
      ${infoLayout('/delivery', `<h2>Способы получения</h2>
      <div class="info-card"><h3>Самовывоз из офиса в Москве</h3><p>Бесплатно. Адрес: ${esc(G.state.settings.address || '')}. Выдача в часы работы: ${esc(G.state.settings.hours || '')}. Перед визитом дождитесь подтверждения готовности заказа от менеджера.</p></div>
      <div class="info-card"><h3>Доставка по Москве</h3><p>Стоимость ${money(G.state.settings.deliveryMoscow || 490)}, срок 1–2 рабочих дня с момента подтверждения. Для крупногабаритных заказов и корпоративных поставок сроки согласовываются отдельно.</p></div>
      <div class="info-card"><h3>Доставка транспортной компанией в регионы</h3><p>Стоимость от 990 ₽ плюс тариф транспортной компании. Отправка после согласования упаковки, сроков и страхования груза. Системные блоки дополнительно фиксируются и упаковываются.</p></div>
      <h2>Способы оплаты</h2>
      <ul><li><strong>Банковская карта онлайн</strong> — через официальный платёжный сервис. Данные карты не передаются и не хранятся на сервере сайта.</li><li><strong>СБП</strong> — оплата по QR-коду через приложение банка.</li><li><strong>Оплата по счёту для юридических лиц</strong> — безналичный расчёт, договор и закрывающие документы.</li><li><strong>Оплата при получении</strong> — доступна для самовывоза и части схем доставки по Москве, если это разрешено выбранной логистикой.</li></ul>
      <div class="info-card"><h3>Онлайн-касса и фискальные данные</h3><p>Интеграция с онлайн-кассой и передача фискальных данных подключается через официальный API выбранного сервиса при запуске боевой версии. Кассовый чек направляется на электронную почту, указанную в заказе.</p></div>
      <h2>Статусы заказа</h2><p>После оформления заказ появляется в административной панели. Менеджер подтверждает наличие, сроки и оплату, после чего заказ проходит этапы комплектации, сборки, тестирования и передачи в доставку. Статус и комментарии доступны в личном кабинете.</p>
      <p class="muted text-sm">Информация на странице носит справочный характер и не является публичной офертой. Фактические условия фиксируются в заказе и документах.</p>`)}`;
    return { html, title: 'Доставка и оплата — Москва и регионы | ГРАФИТ', description: 'Самовывоз в Москве, доставка по городу и транспортными компаниями. Оплата картой, СБП, по счёту для юрлиц и при получении.' };
  }
  function warranty() {
    const html = `${pageHero({ crumbs: crumbs('Гарантия'), eyebrow: 'Информация', title: 'Гарантия и обслуживание', text: 'Общие условия гарантийного сопровождения, сроки обращения и порядок взаимодействия с поставщиками.' })}
      ${infoLayout('/warranty', `<h2>Общие условия</h2><p>На товары действует гарантия производителя или поставщика, срок указывается в карточке товара и в документах к заказу. На компьютеры собственной сборки ГРАФИТ предоставляется собственная гарантия на сборку — до 36 месяцев в зависимости от конфигурации. Гарантия на отдельные комплектующие определяется их производителем.</p>
      <div class="info-card"><h3>Что фиксируется в заказе</h3><p>Состав конфигурации, артикулы, серийные номера, дата покупки и гарантийные сроки. Это позволяет быстро определить, на какой компонент распространяется гарантия, и подобрать совместимую замену.</p></div>
      <h2>Порядок обращения</h2>
      <ul><li>Свяжитесь с нами по телефону ${esc(G.state.settings.phone || '')} или e-mail ${esc(G.state.settings.email || '')}, назовите номер заказа.</li><li>Опишите проявление неисправности и условия эксплуатации; при необходимости предоставьте фото или видео.</li><li>Менеджер зарегистрирует обращение, согласует диагностику и способ передачи товара.</li><li>По итогам проверки принимается решение о гарантийном ремонте, замене или взаимодействии с сервисным центром производителя.</li></ul>
      <h2>Взаимодействие с поставщиками и сервисными центрами</h2><p>Если случай признан гарантийным и требует участия производителя или авторизованного сервисного центра, мы помогаем подготовить документы и передать обращение. Сроки рассмотрения определяются регламентом производителя и законодательством РФ.</p>
      <h2>Когда гарантия не применяется</h2><p>Гарантия не распространяется на повреждения, вызванные нарушением правил эксплуатации, самостоятельным вмешательством в конструкцию, скачками напряжения, попаданием жидкости, а также на расходные материалы с ограниченным ресурсом. Полный перечень условий содержится в гарантийном талоне и документах производителя.</p>
      <div class="info-card"><h3>Права потребителя</h3><p>Условия гарантии не ограничивают права, предусмотренные Законом РФ «О защите прав потребителей» и другими применимыми нормативными актами. Формулировки на этой странице носят информационный характер и должны быть приведены в соответствие с фактическими условиями поставки перед коммерческим запуском.</p></div>
      <h2>Контакты по гарантийным вопросам</h2><p>${esc(G.state.settings.phone || '')} · ${esc(G.state.settings.email || '')} · ${esc(G.state.settings.address || '')}</p>`)}`;
    return { html, title: 'Гарантия на компьютеры и комплектующие — ГРАФИТ', description: 'Гарантийные условия на компьютеры собственной сборки и комплектующие, порядок обращения и взаимодействие с сервисными центрами.' };
  }
  function contacts() {
    const s = G.state.settings;
    const html = `${pageHero({ crumbs: crumbs('Контакты'), eyebrow: 'Контакты', title: 'Свяжитесь с нами', text: 'Поможем с подбором конфигурации, уточним наличие и ответим на вопросы по заказу.' })}
    <div class="container section"><div class="contact-grid" style="grid-template-columns:repeat(2,1fr);margin-bottom:40px">
      <div class="contact-card"><div class="cc-label">Телефон</div><strong>${esc(s.phone || '')}</strong><p>${esc(s.hours || '')}</p></div>
      <div class="contact-card"><div class="cc-label">Отдел корпоративных продаж</div><strong>${esc(s.phoneB2B || '')}</strong><p><a href="mailto:${esc(s.emailB2B || '')}">${esc(s.emailB2B || '')}</a></p></div>
      <div class="contact-card"><div class="cc-label">E-mail</div><strong>${esc(s.email || '')}</strong><p>Заказы, гарантия, общие вопросы</p></div>
      <div class="contact-card"><div class="cc-label">Адрес и самовывоз</div><strong>Москва</strong><p>${esc(s.address || '')}<br>${esc(s.hours || '')}</p></div>
    </div>
    <div class="map-stub" style="margin-bottom:48px"><svg viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true"><g stroke="#2A323A" stroke-width="1" fill="none"><path d="M0 60h1200M0 150h1200M0 240h1200M120 0v300M320 0v300M540 0v300M760 0v300M980 0v300"/><path d="M0 105h1200M0 195h1200M220 0v300M430 0v300M650 0v300M870 0v300M1090 0v300" opacity=".5"/><path d="M-20 280C200 210 330 230 520 160S860 60 1220 90" stroke="#3A434D" stroke-width="14" opacity=".6"/><path d="M-20 280C200 210 330 230 520 160S860 60 1220 90" stroke="#FF6A3D" stroke-width="1" opacity=".35"/></g></svg><span class="map-pin"></span><div style="position:absolute;left:calc(52% + 28px);top:calc(46% - 8px);background:var(--panel-2);border:1px solid var(--line-2);padding:10px 14px;border-radius:4px;font-size:12px">ГРАФИТ · офис и выдача заказов</div></div>
    <div class="checkout-grid"><form id="contact-form"><div class="form-section"><h3>Написать нам</h3><p class="fs-sub">Общее обращение поступит менеджеру в административную панель.</p><div class="form-grid">
      ${G.field('Имя', 'name', { required: true })}${G.field('Телефон', 'phone', { required: true })}${G.field('E-mail', 'email', { full: true, required: true, type: 'email' })}
      ${G.field('Тема', 'subject', { full: true, type: 'select', options: ['Вопрос по товару', 'Индивидуальная сборка', 'Корпоративная поставка', 'Гарантийный вопрос', 'Статус заказа', 'Другое'] })}
      ${G.field('Сообщение', 'comment', { full: true, required: true, type: 'textarea' })}</div></div>
      <button class="btn btn-primary btn-lg" type="submit">Отправить обращение ${G.icon('arrow')}</button></form>
      <aside><div class="summary-card"><h3>Быстрые ссылки</h3><div style="display:flex;flex-direction:column;gap:10px;margin-top:18px"><a class="btn btn-outline btn-block" href="/custom-build">Индивидуальная сборка</a><a class="btn btn-outline btn-block" href="/configurator">Конфигуратор ПК</a><a class="btn btn-outline btn-block" href="/upgrade">Апгрейд компьютера</a><a class="btn btn-outline btn-block" href="/business">Корпоративным клиентам</a></div>
      <div class="divider mt-24 mb-24"></div><p class="text-sm muted">Ответим в рабочее время: ${esc(s.hours || '')}.</p></div></aside></div></div>`;
    return { html, title: 'Контакты интернет-магазина ГРАФИТ — Москва', description: 'Телефон, адрес самовывоза, e-mail и форма обращения. Отдел корпоративных продаж и гарантийные вопросы.', mount() { requestFormScript('contact-form', 'contact'); } };
  }

  // ------------------------------------------------------------------ blog
  function blog() {
    const arts = G.state.articles;
    const html = `${pageHero({ crumbs: crumbs('Блог и статьи'), eyebrow: 'Блог', title: 'Обзоры, сравнения и рекомендации', text: 'Помогаем разобраться в характеристиках и выбрать конфигурацию осознанно.' })}
    <div class="container section"><div class="article-grid">${arts.map(a => `<a class="article-card" href="/blog/${esc(a.slug)}"><div class="a-img"><img src="${esc(a.image)}" alt="" loading="lazy"></div><div class="a-body"><div class="article-meta"><span>${esc(a.category)}</span><span>${G.dateShort(a.date)} · ${a.readTime} мин</span></div><h3>${esc(a.title)}</h3><p>${esc(a.excerpt)}</p><div class="a-foot"><span>Читать статью</span>${G.icon('arrow')}</div></div></a>`).join('')}</div></div>`;
    return { html, title: 'Блог ГРАФИТ — обзоры комплектующих и рекомендации по сборке ПК', description: 'Статьи о выборе процессоров и видеокарт, сравнения, подборки сборок под разные бюджеты и рекомендации по апгрейду.' };
  }
  async function articleView(params) {
    const data = await api('/api/articles/' + encodeURIComponent(params[0]));
    const a = data.article;
    const html = `<div class="container" style="padding-top:28px;padding-bottom:80px">${G.breadcrumbs([{ label: 'Главная', url: '/' }, { label: 'Блог', url: '/blog' }, { label: a.title }])}
      <div style="max-width:800px;margin:24px auto 30px"><div class="article-meta"><span>${esc(a.category)}</span><span>${G.date(a.date)} · ${a.readTime} мин чтения</span></div><h1 style="font-size:clamp(30px,3.6vw,50px);margin:14px 0 18px">${esc(a.title)}</h1><p style="color:var(--muted);font-size:17px">${esc(a.excerpt)}</p></div>
      <img class="article-hero-img" src="${esc(a.image)}" alt="${esc(a.title)}"><div class="article-body mt-48">${a.body}</div>
      <div class="info-card mt-48" style="max-width:760px;margin-left:auto;margin-right:auto"><h4>Нужна помощь с подбором?</h4><p class="text-sm muted mt-8">Соберите конфигурацию самостоятельно или отправьте задачу нам — подготовим несколько вариантов в рамках бюджета.</p><div class="flex gap-12 mt-16" style="flex-wrap:wrap"><a class="btn btn-primary btn-sm" href="/configurator">Конфигуратор ПК</a><a class="btn btn-outline btn-sm" href="/custom-build">Индивидуальная сборка</a></div></div>
      ${data.related.length ? `<section class="section" style="padding-bottom:0">${G.sectionHead('Читайте также', 'Другие материалы', '', { url: '/blog', label: 'Все статьи' })}<div class="article-grid">${data.related.map(x => `<a class="article-card" href="/blog/${esc(x.slug)}"><div class="a-img"><img src="${esc(x.image)}" alt=""></div><div class="a-body"><div class="article-meta"><span>${esc(x.category)}</span><span>${G.dateShort(x.date)}</span></div><h3>${esc(x.title)}</h3><p>${esc(x.excerpt)}</p></div></a>`).join('')}</div></section>` : ''}
    </div>`;
    return { html, title: a.title + ' — блог ГРАФИТ', description: a.excerpt, canonical: '/blog/' + a.slug, image: a.image,
      jsonld: { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.excerpt, datePublished: a.date, image: a.image, publisher: { '@type': 'Organization', name: 'ГРАФИТ' } } };
  }

  // ------------------------------------------------------------------ account
  async function accountView() {
    let data = null;
    try { data = await api('/api/account'); G.state.user = data.user; }
    catch (e) { data = null; }
    if (!data) return authView();
    const u = data.user, orders = data.orders, configs = data.configurations;
    const favIds = G.state.favorites;
    let favItems = [];
    if (favIds.length) favItems = (await api('/api/products-by-ids?ids=' + favIds.join(','))).items;
    const html = `<div class="container" style="padding-top:28px;padding-bottom:80px">${G.breadcrumbs([{ label: 'Главная', url: '/' }, { label: 'Личный кабинет' }])}
      <div class="between mt-16 mb-32" style="flex-wrap:wrap;gap:16px"><div><h1>Личный кабинет</h1><p class="muted mt-8">${esc(u.name)} · ${esc(u.email)}</p></div><button class="btn btn-outline btn-sm" id="logout-btn">${G.icon('logout')} Выйти</button></div>
      <div class="account-layout"><nav class="account-nav">
        <button class="active" data-atab="orders">${G.icon('package')} Мои заказы</button>
        <button data-atab="configs">${G.icon('sliders')} Конфигурации</button>
        <button data-atab="favs">${G.icon('heart')} Избранное</button>
        <button data-atab="addresses">${G.icon('pin')} Адреса</button>
        <button data-atab="profile">${G.icon('user')} Профиль</button>
        <button data-atab="computers">${G.icon('cpu')} Мои компьютеры</button>
      </nav><div>
        <div class="atab" id="atab-orders"><h3 style="margin-bottom:18px">История заказов</h3>
          ${orders.length ? `<div style="overflow-x:auto"><table class="data-table"><thead><tr><th>№ заказа</th><th>Дата</th><th>Состав</th><th>Сумма</th><th>Статус</th><th></th></tr></thead><tbody>${orders.map(o => `<tr><td class="mono"><a class="accent" href="/order/${esc(o.number)}">${esc(o.number)}</a></td><td>${G.dateShort(o.createdAt)}</td><td class="muted">${esc(o.items[0] ? o.items[0].name : '')}${o.items.length > 1 ? ' и др.' : ''}</td><td>${money(o.total)}</td><td><span class="status-tag ${o.status === 'Выполнен' ? 'done' : o.status === 'Новый заказ' ? 'new' : 'process'}">${esc(o.status)}</span></td><td><button class="btn btn-ghost btn-sm" data-reorder="${esc(o.id)}">Повторить</button></td></tr>`).join('')}</tbody></table></div>` : `<div class="empty-state">${G.icon('package')}<h3>Заказов пока нет</h3><p>Оформите первый заказ — он появится здесь.</p></div>`}
        </div>
        <div class="atab hidden" id="atab-configs"><h3 style="margin-bottom:18px">Сохранённые конфигурации</h3>
          ${configs.length ? configs.map(c => `<div class="info-card" style="margin:0 0 12px"><div class="between" style="flex-wrap:wrap;gap:12px"><div><h4>${esc(c.name)}</h4><p class="text-sm muted mt-8">Создана ${G.dateShort(c.createdAt)} · ${Object.values(c.items).filter(Boolean).length} компонентов</p></div><a class="btn btn-outline btn-sm" href="/configurator/c/${esc(c.id)}">Открыть</a></div></div>`).join('') : `<div class="empty-state">${G.icon('sliders')}<h3>Конфигураций пока нет</h3><p>Сохраните сборку в конфигураторе, чтобы вернуться к ней позже.</p><a class="btn btn-primary mt-16" href="/configurator">Открыть конфигуратор</a></div>`}
        </div>
        <div class="atab hidden" id="atab-favs"><h3 style="margin-bottom:18px">Избранные товары</h3>${favItems.length ? G.productGrid(favItems) : `<div class="empty-state">${G.icon('heart')}<h3>Список пуст</h3><a class="btn btn-primary mt-16" href="/catalog">В каталог</a></div>`}</div>
        <div class="atab hidden" id="atab-addresses"><h3 style="margin-bottom:18px">Сохранённые адреса</h3>
          ${(u.addresses || []).length ? u.addresses.map(x => `<div class="info-card"><h4>${esc(x.city || '')}</h4><p class="text-sm muted">${esc(x.address || '')}</p></div>`).join('') : '<div class="info-card"><p class="text-sm muted">Сохранённых адресов пока нет. Адрес можно указать при оформлении заказа.</p></div>'}
          <a class="btn btn-outline btn-sm mt-16" href="/checkout">Оформить заказ</a></div>
        <div class="atab hidden" id="atab-profile"><h3 style="margin-bottom:18px">Контактные данные</h3><form id="profile-form" class="form-section"><div class="form-grid">${G.field('Имя', 'name', { value: u.name })}${G.field('Телефон', 'phone', { value: u.phone })}${G.field('E-mail', 'email', { value: u.email, full: true })}</div><button class="btn btn-primary mt-16" type="submit">Сохранить изменения</button></form></div>
        <div class="atab hidden" id="atab-computers"><h3 style="margin-bottom:18px">Мои компьютеры</h3><div class="info-card"><h4>История ваших систем</h4><p class="text-sm muted mt-8">Раздел запланирован в этапе развития. Здесь будут храниться название компьютера, дата покупки, спецификация, серийные номера комплектующих, гарантийные сроки и история модернизации — чтобы мы могли предлагать только совместимые комплектующие при апгрейде.</p></div>
          <div class="mt-16">${orders.filter(o => o.items.some(i => /ГРАФИТ/.test(i.name))).map(o => `<div class="info-card"><div class="between"><div><h4>${esc(o.items[0].name)}</h4><p class="text-sm muted mt-8">Заказ ${esc(o.number)} от ${G.dateShort(o.createdAt)} · гарантия по документам заказа</p></div><a class="btn btn-outline btn-sm" href="/upgrade">Апгрейд</a></div></div>`).join('') || '<p class="muted text-sm">Купленные компьютеры появятся здесь автоматически после заказа.</p>'}</div></div>
      </div></div></div>`;
    return { html, title: 'Личный кабинет — ГРАФИТ', description: 'История заказов, сохранённые конфигурации, избранное и контактные данные.', mount() {
      $$('[data-atab]').forEach(b => b.addEventListener('click', () => {
        $$('[data-atab]').forEach(x => x.classList.remove('active')); b.classList.add('active');
        $$('.atab').forEach(x => x.classList.add('hidden')); $('#atab-' + b.dataset.atab).classList.remove('hidden');
      }));
      $('#logout-btn').addEventListener('click', async () => { await api('/api/auth/logout', { method: 'POST' }); G.state.user = null; G.render(); });
      $$('[data-reorder]').forEach(b => b.addEventListener('click', () => {
        const o = orders.find(x => x.id === b.dataset.reorder); if (!o) return;
        o.items.forEach(i => G.cart.add({ id: i.productId, name: i.name, sku: i.sku, price: i.price, image: i.image, availability: { state: 'order', supplierConfirmed: true } }));
        G.go('/cart');
      }));
      $('#profile-form').addEventListener('submit', async e => {
        e.preventDefault(); const f = e.target, v = G.formValues(f);
        try { await api('/api/account', { method: 'PUT', body: { name: v.name, phone: v.phone } }); G.toast('Данные обновлены', 'success'); G.render(); }
        catch (err) { G.showFormMessage(f, err.message); }
      });
    } };
  }
  function authView() {
    const html = `<div class="container" style="padding-top:28px;padding-bottom:80px">${G.breadcrumbs([{ label: 'Главная', url: '/' }, { label: 'Личный кабинет' }])}
      <div class="auth-wrap mt-24"><div class="auth-art"><img src="/img/hero-pc.webp" alt=""><div class="aa-text"><h3>Всё под рукой</h3><p>История заказов, статусы, сохранённые конфигурации и избранные товары в одном кабинете.</p></div></div>
      <div class="auth-form"><div class="auth-tabs"><button class="active" data-auth="login">Вход</button><button data-auth="register">Регистрация</button></div>
        <div id="auth-login"><form id="login-form"><div class="form-grid one">${G.field('E-mail', 'email', { required: true, type: 'email', value: '' })}${G.field('Пароль', 'password', { required: true, type: 'password' })}</div><button class="btn btn-primary btn-block btn-lg mt-24" type="submit">Войти</button></form>
          <div class="demo-accounts"><strong>Демо-доступы:</strong><br>Клиент: client@example.ru / client123<br>Администратор: admin@grafit-pc.ru / admin123<br>Менеджер: manager@grafit-pc.ru / manager123</div></div>
        <div id="auth-register" class="hidden"><form id="register-form"><div class="form-grid one">${G.field('Имя', 'name', { required: true })}${G.field('Телефон', 'phone', { required: true })}${G.field('E-mail', 'email', { required: true, type: 'email' })}${G.field('Пароль (не менее 8 символов)', 'password', { required: true, type: 'password' })}</div><button class="btn btn-primary btn-block btn-lg mt-24" type="submit">Создать аккаунт</button></form></div>
        <p class="form-note mt-16">Заказ можно оформить и без регистрации — <a class="accent" href="/checkout">перейти к оформлению</a>.</p>
      </div></div></div>`;
    return { html, title: 'Вход и регистрация — ГРАФИТ', description: 'Личный кабинет: история заказов, сохранённые конфигурации и избранное.', mount() {
      $$('[data-auth]').forEach(b => b.addEventListener('click', () => {
        $$('[data-auth]').forEach(x => x.classList.remove('active')); b.classList.add('active');
        $('#auth-login').classList.toggle('hidden', b.dataset.auth !== 'login');
        $('#auth-register').classList.toggle('hidden', b.dataset.auth !== 'register');
      }));
      const submit = async (id, url) => {
        const f = $('#' + id);
        f.addEventListener('submit', async e => {
          e.preventDefault(); const v = G.formValues(f);
          try { const r = await api(url, { method: 'POST', body: v }); G.state.user = r.user; G.toast('Вы вошли в аккаунт', 'success'); G.render(); }
          catch (err) { G.showFormMessage(f, err.message); }
        });
      };
      submit('login-form', '/api/auth/login'); submit('register-form', '/api/auth/register');
    } };
  }

  // ------------------------------------------------------------------ routes
  G.register('/custom-build', customBuild);
  G.register('/upgrade', upgrade);
  G.register('/business', business);
  G.register('/about', about);
  G.register('/delivery', delivery);
  G.register('/warranty', warranty);
  G.register('/contacts', contacts);
  G.register('/blog', blog);
  G.register('/blog/([^/]+)', articleView);
  G.register('/account', accountView);
  G.register('/login', accountView);
})();

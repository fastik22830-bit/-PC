/* Seed database for ГРАФИТ demo store.
   Generates data/db.json with structured product attributes, categories,
   filter schemas, users, suppliers, articles and demo orders. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const IMG = '/img/';

const categories = [
  { id: 'pc', path: '/computers', name: 'Готовые компьютеры', short: 'Готовые ПК', group: 'computers', image: IMG + 'pc-office.webp',
    h1: 'Готовые компьютеры и системные блоки', description: 'Собственные сборки ГРАФИТ: офисные, домашние, игровые и профессиональные системы. Каждый компьютер проходит стресс-тест и проверку стабильности перед выдачей.',
    seoTitle: 'Купить готовый компьютер в Москве — системные блоки ГРАФИТ', seoDescription: 'Готовые ПК и системные блоки собственной сборки: офисные, игровые, рабочие станции. Гарантия до 3 лет, доставка по Москве и России.',
    filters: [
      { key: 'sub', label: 'Тип компьютера', type: 'enum' },
      { key: 'brand', label: 'Производитель платформы', type: 'enum' },
      { key: 'cpu', label: 'Процессор', type: 'enum' },
      { key: 'gpu', label: 'Видеокарта', type: 'enum' },
      { key: 'ram', label: 'Оперативная память', type: 'enum' },
      { key: 'storage', label: 'Накопитель', type: 'enum' }
    ] },
  { id: 'cpu', path: '/cpu', name: 'Процессоры', short: 'Процессоры', group: 'components', image: IMG + 'cpu.webp',
    h1: 'Процессоры для компьютера', description: 'Процессоры Intel и AMD для игровых сборок, рабочих станций и офисных систем. Подбирайте по сокету, числу ядер и задачам.',
    seoTitle: 'Купить процессор в Москве — Intel и AMD, цены и наличие', seoDescription: 'Каталог процессоров Intel и AMD: сокеты LGA1700, LGA1851, AM5, AM4. Фильтры по ядрам, частоте и кэшу, гарантия и доставка.',
    filters: [
      { key: 'brand', label: 'Производитель', type: 'enum' },
      { key: 'socket', label: 'Сокет', type: 'enum' },
      { key: 'cores', label: 'Количество ядер', type: 'range', unit: '' },
      { key: 'threads', label: 'Количество потоков', type: 'range', unit: '' },
      { key: 'frequency', label: 'Частота, ГГц', type: 'range', unit: 'ГГц' },
      { key: 'cache', label: 'Кэш L3, МБ', type: 'range', unit: 'МБ' },
      { key: 'graphics', label: 'Встроенная графика', type: 'enum' },
      { key: 'tdp', label: 'TDP, Вт', type: 'range', unit: 'Вт' }
    ] },
  { id: 'gpu', path: '/gpu', name: 'Видеокарты', short: 'Видеокарты', group: 'components', image: IMG + 'gpu.webp',
    h1: 'Видеокарты для игр и профессиональных задач', description: 'Графические ускорители NVIDIA и AMD. Подбор по объёму памяти, длине корпуса и требуемой мощности блока питания.',
    seoTitle: 'Купить видеокарту в Москве — NVIDIA и AMD в наличии', seoDescription: 'Видеокарты RTX и Radeon: фильтр по объёму памяти, типу GDDR, длине и интерфейсу. Проверка совместимости с корпусом и БП.',
    filters: [
      { key: 'brand', label: 'Производитель GPU', type: 'enum' },
      { key: 'gpu', label: 'Модель GPU', type: 'enum' },
      { key: 'vram', label: 'Видеопамять, ГБ', type: 'range', unit: 'ГБ' },
      { key: 'memoryType', label: 'Тип памяти', type: 'enum' },
      { key: 'frequency', label: 'Частота, МГц', type: 'range', unit: 'МГц' },
      { key: 'length', label: 'Длина, мм', type: 'range', unit: 'мм' },
      { key: 'interface', label: 'Интерфейс', type: 'enum' }
    ] },
  { id: 'motherboard', path: '/motherboards', name: 'Материнские платы', short: 'Материнские платы', group: 'components', image: IMG + 'motherboard.webp',
    h1: 'Материнские платы', description: 'Платы ATX, Micro-ATX и Mini-ITX под сокеты Intel и AMD с поддержкой DDR4 и DDR5.',
    seoTitle: 'Купить материнскую плату в Москве — ATX, mATX, ITX', seoDescription: 'Материнские платы для процессоров Intel и AMD: сокет, чипсет, форм-фактор, тип и объём памяти. Подбор под конфигуратор ПК.',
    filters: [
      { key: 'brand', label: 'Производитель', type: 'enum' },
      { key: 'socket', label: 'Сокет', type: 'enum' },
      { key: 'chipset', label: 'Чипсет', type: 'enum' },
      { key: 'formFactor', label: 'Форм-фактор', type: 'enum' },
      { key: 'ramType', label: 'Тип памяти', type: 'enum' },
      { key: 'maxRam', label: 'Макс. объём RAM, ГБ', type: 'range', unit: 'ГБ' }
    ] },
  { id: 'ram', path: '/ram', name: 'Оперативная память', short: 'Оперативная память', group: 'components', image: IMG + 'ram.webp',
    h1: 'Оперативная память DDR4 и DDR5', description: 'Комплекты модулей для игровых ПК и рабочих станций. Проверяйте тип и частоту с материнской платой.',
    seoTitle: 'Купить оперативную память DDR4 и DDR5 в Москве', seoDescription: 'Оперативная память DDR4 и DDR5: объём, частота, число модулей, форм-фактор. Комплекты для игровых сборок и рабочих станций.',
    filters: [
      { key: 'brand', label: 'Производитель', type: 'enum' },
      { key: 'type', label: 'Тип DDR', type: 'enum' },
      { key: 'capacity', label: 'Объём, ГБ', type: 'range', unit: 'ГБ' },
      { key: 'frequency', label: 'Частота, МГц', type: 'range', unit: 'МГц' },
      { key: 'modules', label: 'Количество модулей', type: 'enum' },
      { key: 'formFactor', label: 'Форм-фактор', type: 'enum' }
    ] },
  { id: 'storage', path: '/storage', name: 'SSD и HDD', short: 'SSD и HDD', group: 'components', image: IMG + 'ssd.webp',
    h1: 'SSD и HDD накопители', description: 'NVMe-диски, SATA SSD и жёсткие диски для системы, игр и архивов.',
    seoTitle: 'Купить SSD и HDD в Москве — NVMe, SATA, форм-факторы', seoDescription: 'Накопители SSD M.2 NVMe, SATA и HDD: объём, интерфейс, скорость чтения и записи. Подбор под материнскую плату.',
    filters: [
      { key: 'brand', label: 'Производитель', type: 'enum' },
      { key: 'type', label: 'Тип', type: 'enum' },
      { key: 'capacity', label: 'Объём, ГБ', type: 'range', unit: 'ГБ' },
      { key: 'interface', label: 'Интерфейс', type: 'enum' },
      { key: 'formFactor', label: 'Форм-фактор', type: 'enum' },
      { key: 'read', label: 'Скорость чтения, МБ/с', type: 'range', unit: 'МБ/с' },
      { key: 'write', label: 'Скорость записи, МБ/с', type: 'range', unit: 'МБ/с' }
    ] },
  { id: 'psu', path: '/psu', name: 'Блоки питания', short: 'Блоки питания', group: 'components', image: IMG + 'psu.webp',
    h1: 'Блоки питания для ПК', description: 'Модульные БП с сертификацией 80 PLUS и современными разъёмами 12V-2x6.',
    seoTitle: 'Купить блок питания для ПК в Москве — 80 PLUS Gold', seoDescription: 'Блоки питания 550–1200 Вт: мощность, сертификат 80 PLUS, модульность, разъёмы PCIe 5.1. Расчёт мощности в конфигураторе.',
    filters: [
      { key: 'brand', label: 'Производитель', type: 'enum' },
      { key: 'wattage', label: 'Мощность, Вт', type: 'range', unit: 'Вт' },
      { key: 'certification', label: 'Сертификат', type: 'enum' },
      { key: 'modular', label: 'Модульность', type: 'enum' }
    ] },
  { id: 'case', path: '/cases', name: 'Корпуса', short: 'Корпуса', group: 'components', image: IMG + 'case.webp',
    h1: 'Корпуса для компьютера', description: 'Корпуса с продуманной вентиляцией, поддержкой длинных видеокарт и высоких башенных кулеров.',
    seoTitle: 'Купить корпус для ПК в Москве — ATX, mATX, ITX', seoDescription: 'Компьютерные корпуса: форм-фактор, максимальная длина видеокарты и высота кулера. Проверка габаритов в конфигураторе.',
    filters: [
      { key: 'brand', label: 'Производитель', type: 'enum' },
      { key: 'type', label: 'Тип', type: 'enum' },
      { key: 'maxGpuLength', label: 'Длина видеокарты, мм', type: 'range', unit: 'мм' },
      { key: 'maxCoolerHeight', label: 'Высота кулера, мм', type: 'range', unit: 'мм' }
    ] },
  { id: 'cooling', path: '/cooling', name: 'Системы охлаждения', short: 'Охлаждение', group: 'components', image: IMG + 'cooling.webp',
    h1: 'Системы охлаждения и вентиляторы', description: 'Башенные кулеры, СЖО и дополнительные вентиляторы для тихой и стабильной работы.',
    seoTitle: 'Купить кулер для процессора и СЖО в Москве', seoDescription: 'Башенные кулеры, системы жидкостного охлаждения и вентиляторы: сокеты, высота, рассеиваемая мощность.',
    filters: [
      { key: 'brand', label: 'Производитель', type: 'enum' },
      { key: 'type', label: 'Тип', type: 'enum' },
      { key: 'socket', label: 'Сокет', type: 'enum' },
      { key: 'height', label: 'Высота, мм', type: 'range', unit: 'мм' },
      { key: 'tdp', label: 'Рассеивание, Вт', type: 'range', unit: 'Вт' }
    ] },
  { id: 'laptop', path: '/laptops', name: 'Ноутбуки', short: 'Ноутбуки', group: 'devices', image: IMG + 'laptop.webp',
    h1: 'Ноутбуки для работы, учёбы и игр', description: 'Подобраные модели с актуальными процессорами, качественными экранами и запасом производительности.',
    seoTitle: 'Купить ноутбук в Москве — для работы, игр и учёбы', seoDescription: 'Ноутбуки для работы и игр: диагональ, процессор, видеокарта, объём памяти. Гарантия, самовывоз и доставка.',
    filters: [
      { key: 'brand', label: 'Производитель', type: 'enum' },
      { key: 'cpu', label: 'Процессор', type: 'enum' },
      { key: 'gpu', label: 'Видеокарта', type: 'enum' },
      { key: 'ram', label: 'Оперативная память', type: 'enum' },
      { key: 'diagonal', label: 'Диагональ, дюйм', type: 'range', unit: '"' }
    ] },
  { id: 'monitor', path: '/monitors', name: 'Мониторы', short: 'Мониторы', group: 'devices', image: IMG + 'monitor.webp',
    h1: 'Мониторы для игр и работы', description: 'IPS, VA и OLED-матрицы с высокой частотой обновления и точной цветопередачей.',
    seoTitle: 'Купить монитор в Москве — IPS, OLED, 144 Гц и 4K', seoDescription: 'Мониторы: диагональ, разрешение, частота обновления, тип матрицы и время отклика. Подбор под задачи и видеокарту.',
    filters: [
      { key: 'brand', label: 'Производитель', type: 'enum' },
      { key: 'diagonal', label: 'Диагональ, дюйм', type: 'range', unit: '"' },
      { key: 'resolution', label: 'Разрешение', type: 'enum' },
      { key: 'refresh', label: 'Частота, Гц', type: 'range', unit: 'Гц' },
      { key: 'matrix', label: 'Тип матрицы', type: 'enum' },
      { key: 'response', label: 'Отклик, мс', type: 'range', unit: 'мс' },
      { key: 'aspect', label: 'Соотношение сторон', type: 'enum' }
    ] },
  { id: 'peripherals', path: '/peripherals', name: 'Периферия', short: 'Периферия', group: 'devices', image: IMG + 'peripherals.webp',
    h1: 'Периферия и аксессуары', description: 'Клавиатуры, мыши, гарнитуры и аксессуары для рабочего места.',
    seoTitle: 'Купить периферию для ПК в Москве — клавиатуры, мыши, гарнитуры', seoDescription: 'Клавиатуры, мыши, гарнитуры, коврики и хабы. Комплектация рабочих мест и корпоративные поставки.',
    filters: [
      { key: 'brand', label: 'Производитель', type: 'enum' },
      { key: 'type', label: 'Тип устройства', type: 'enum' },
      { key: 'connection', label: 'Подключение', type: 'enum' }
    ] },
  { id: 'network', path: '/network', name: 'Сетевое оборудование', short: 'Сетевое оборудование', group: 'devices', image: IMG + 'network.webp',
    h1: 'Сетевое оборудование', description: 'Коммутаторы, маршрутизаторы и точки доступа для дома и офиса.',
    seoTitle: 'Купить сетевое оборудование в Москве — коммутаторы и роутеры', seoDescription: 'Сетевое оборудование для офиса и дома: коммутаторы, роутеры, точки доступа. Поставки партиями для организаций.',
    filters: [
      { key: 'brand', label: 'Производитель', type: 'enum' },
      { key: 'type', label: 'Тип', type: 'enum' },
      { key: 'ports', label: 'Количество портов', type: 'range', unit: '' },
      { key: 'speed', label: 'Скорость', type: 'enum' }
    ] }
];

const translitMap = { а:'a', б:'b', в:'v', г:'g', д:'d', е:'e', ё:'e', ж:'zh', з:'z', и:'i', й:'y', к:'k', л:'l', м:'m', н:'n', о:'o', п:'p', р:'r', с:'s', т:'t', у:'u', ф:'f', х:'h', ц:'ts', ч:'ch', ш:'sh', щ:'sch', ъ:'', ы:'y', ь:'', э:'e', ю:'yu', я:'ya' };
const slugify = (s) => s.toLowerCase().replace(/[«»""']/g, '').split('').map(ch => translitMap[ch] !== undefined ? translitMap[ch] : ch).join('').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');

let pid = 0;
const products = [];
function p(o) {
  pid += 1;
  const id = 'p' + String(pid).padStart(4, '0');
  const sku = o.sku || ('GF-' + String(10000 + pid * 7));
  const stock = o.stock === undefined ? 5 : o.stock;
  const state = stock > 0 ? 'in_stock' : (o.supplierConfirmed ? 'order' : (o.expected ? 'expected' : 'out'));
  const item = {
    id, slug: o.slug || slugify(o.name) + '-' + id,
    sku, name: o.name, brand: o.brand, category: o.category,
    sub: o.sub || '', price: o.price, oldPrice: o.oldPrice || null,
    purchasePrice: Math.round(o.price * (o.margin || 0.76)),
    image: o.image || (categories.find(c => c.id === o.category) || {}).image || IMG + 'cpu.webp',
    gallery: o.gallery || null,
    stock, availability: { state, qty: stock, supplierConfirmed: !!o.supplierConfirmed, leadDays: o.leadDays || (state === 'order' ? 5 : 0) },
    rating: o.rating || 4.7, reviewsCount: o.reviewsCount || 12,
    isNew: !!o.isNew, isPopular: !!o.isPopular, isSale: !!o.oldPrice,
    warrantyMonths: o.warrantyMonths || 12,
    shortSpecs: o.shortSpecs || [], attrs: o.attrs || {}, compat: o.compat || {},
    description: o.description || '', createdAt: o.createdAt || '2026-09-01',
    supplier: o.supplier || 'ООО «ТехноПоставка»'
  };
  products.push(item);
  return item;
}

const IMGNAME = {
  pc: ['pc-office.webp', 'pc-gaming.webp', 'pc-workstation.webp', 'hero-pc.webp'],
  cpu: ['cpu.webp'], gpu: ['gpu.webp'], motherboard: ['motherboard.webp'], ram: ['ram.webp'],
  storage: ['ssd.webp'], psu: ['psu.webp'], case: ['case.webp'], cooling: ['cooling.webp'],
  laptop: ['laptop.webp'], monitor: ['monitor.webp'], peripherals: ['peripherals.webp'], network: ['network.webp']
};
function img(cat, n = 0) { const a = IMGNAME[cat]; return IMG + a[n % a.length]; }

// ---------------------------------------------------------------- Готовые ПК
[
  { name: 'ГРАФИТ Office S1', sub: 'Офисный', brand: 'Intel', price: 42900, oldPrice: 46900, cpu: 'Intel Core i3-14100', gpu: 'Intel UHD 730', ram: '16 ГБ DDR4', storage: '512 ГБ SSD', psu: '450 Вт', image: img('pc', 0), isPopular: true, stock: 12, warrantyMonths: 24, margin: 0.79,
    description: 'Компактный и тихий компьютер для офисных задач, 1С, браузера и работы с документами. Собран на проверенной платформе, проходит 6-часовой стресс-тест.' },
  { name: 'ГРАФИТ Office Pro M2', sub: 'Офисный', brand: 'AMD', price: 57900, cpu: 'AMD Ryzen 5 5600G', gpu: 'Radeon Vega 7', ram: '16 ГБ DDR4', storage: '1 ТБ SSD', psu: '500 Вт', image: img('pc', 1), stock: 8, warrantyMonths: 24, margin: 0.78,
    description: 'Универсальный системный блок для офиса и дома с запасом по производительности и быстрым NVMe-накопителем.' },
  { name: 'ГРАФИТ Home H5', sub: 'Домашний', brand: 'Intel', price: 74900, oldPrice: 79900, cpu: 'Intel Core i5-14400F', gpu: 'GeForce RTX 4060 8 ГБ', ram: '16 ГБ DDR5', storage: '1 ТБ SSD', psu: '650 Вт', image: img('pc', 1), stock: 6, warrantyMonths: 24,
    description: 'Домашний компьютер для игр в Full HD, учёбы и мультимедиа. Тихая система охлаждения и аккуратная укладка кабелей.' },
  { name: 'ГРАФИТ Game G72', sub: 'Игровой', brand: 'AMD', price: 129900, oldPrice: 139900, cpu: 'AMD Ryzen 7 7800X3D', gpu: 'GeForce RTX 4070 Super 12 ГБ', ram: '32 ГБ DDR5', storage: '1 ТБ SSD', psu: '750 Вт', image: img('pc', 1), isPopular: true, isNew: true, stock: 4, warrantyMonths: 36,
    description: 'Игровая сборка на базе Ryzen 7 7800X3D и RTX 4070 Super. Стабильные 144+ FPS в 1440p, продуктивный корпус с сетчатой передней панелью.' },
  { name: 'ГРАФИТ Game G94', sub: 'Игровой', brand: 'Intel', price: 189900, cpu: 'Intel Core i7-14700KF', gpu: 'GeForce RTX 4080 Super 16 ГБ', ram: '32 ГБ DDR5', storage: '2 ТБ SSD', psu: '1000 Вт', image: img('pc', 3), isPopular: true, stock: 3, warrantyMonths: 36,
    description: 'Флагманская игровая система для 4K-гейминга и стриминга. Жидкостное охлаждение 360 мм и запас по мощности блока питания.' },
  { name: 'ГРАФИТ Studio V8', sub: 'Для работы с графикой', brand: 'Intel', price: 164900, cpu: 'Intel Core i9-14900K', gpu: 'GeForce RTX 4070 Ti Super 16 ГБ', ram: '64 ГБ DDR5', storage: '2 ТБ SSD', psu: '1000 Вт', image: img('pc', 2), stock: 2, warrantyMonths: 36,
    description: 'Система для монтажа видео, 3D и работы с графикой: 24 ядра, 64 ГБ памяти и быстрый NVMe-диск под кэш и медиатеку.' },
  { name: 'ГРАФИТ Workstation W12', sub: 'Рабочая станция', brand: 'AMD', price: 249900, cpu: 'AMD Ryzen 9 7950X', gpu: 'GeForce RTX 4080 Super 16 ГБ', ram: '128 ГБ DDR5', storage: '2 ТБ SSD + 4 ТБ HDD', psu: '1200 Вт', image: img('pc', 2), stock: 0, supplierConfirmed: true, leadDays: 7, warrantyMonths: 36,
    description: 'Рабочая станция для рендеринга, CAD и вычислений. Конфигурация согласуется с заказчиком, возможна замена на профессиональную видеокарту.' },
  { name: 'ГРАФИТ Workstation W4', sub: 'Рабочая станция', brand: 'Intel', price: 119900, cpu: 'Intel Core i7-14700', gpu: 'Intel UHD 770', ram: '64 ГБ DDR5', storage: '1 ТБ SSD', psu: '750 Вт', image: img('pc', 0), stock: 5, warrantyMonths: 36,
    description: 'Надёжная станция для инженерных и аналитических задач с упором на стабильность и тишину.' }
].forEach(o => p(Object.assign({ category: 'pc' }, o, {
  shortSpecs: [o.cpu, o.gpu, o.ram, o.storage],
  attrs: { sub: o.sub, brand: o.brand, cpu: o.cpu, gpu: o.gpu, ram: o.ram, storage: o.storage, psu: o.psu }
})));

// ---------------------------------------------------------------- Процессоры
[
  ['Intel Core i3-14100', 'Intel', 'LGA1700', 4, 8, 3.5, 12, 'Да', 60, 14900, 'DDR4 / DDR5', 18],
  ['Intel Core i5-14400F', 'Intel', 'LGA1700', 10, 16, 2.5, 20, 'Нет', 65, 22900, 'DDR4 / DDR5', 14],
  ['Intel Core i5-14600KF', 'Intel', 'LGA1700', 14, 20, 3.5, 24, 'Нет', 125, 32900, 'DDR4 / DDR5', 9],
  ['Intel Core i7-14700KF', 'Intel', 'LGA1700', 20, 28, 3.4, 33, 'Нет', 125, 44900, 'DDR4 / DDR5', 6],
  ['Intel Core i9-14900K', 'Intel', 'LGA1700', 24, 32, 3.2, 36, 'Да', 125, 59900, 'DDR4 / DDR5', 3],
  ['Intel Core Ultra 7 265K', 'Intel', 'LGA1851', 20, 20, 3.9, 30, 'Да', 125, 48900, 'DDR5', 4],
  ['AMD Ryzen 5 5600G', 'AMD', 'AM4', 6, 12, 3.9, 16, 'Да', 65, 13900, 'DDR4', 11],
  ['AMD Ryzen 5 7600X', 'AMD', 'AM5', 6, 12, 4.7, 32, 'Да', 105, 24900, 'DDR5', 7],
  ['AMD Ryzen 7 7800X3D', 'AMD', 'AM5', 8, 16, 4.2, 96, 'Да', 120, 41900, 'DDR5', 5],
  ['AMD Ryzen 9 7950X', 'AMD', 'AM5', 16, 32, 4.5, 64, 'Да', 170, 56900, 'DDR5', 2]
].forEach((r, i) => {
  const [name, brand, socket, cores, threads, frequency, cache, graphics, tdp, price, ramType, stock] = r;
  p({ name, brand, category: 'cpu', price, oldPrice: i === 4 ? 64900 : (i === 8 ? 44900 : null), stock, image: img('cpu'), isPopular: i === 8 || i === 2, isNew: i === 5, rating: 4.8, reviewsCount: 24 + i * 3,
    shortSpecs: [`${cores} ядер / ${threads} потоков`, socket, `${frequency} ГГц`, `Кэш ${cache} МБ`],
    attrs: { brand, socket, cores, threads, frequency, cache, graphics, tdp, ramType },
    compat: { socket, ramType: ramType.includes('DDR5') ? 'DDR5' : 'DDR4', ramTypeAlt: ramType, tdp, chipsetSupport: socket === 'AM5' ? ['B650', 'X670', 'B850'] : socket === 'LGA1851' ? ['Z890', 'B860'] : socket === 'AM4' ? ['B550', 'X570'] : ['B760', 'Z790', 'H610'] },
    description: `Процессор ${name} для платформы ${socket}. Подходит для сборок соответствующего класса; совместимость с материнской платой и охлаждением проверяется в конфигураторе ГРАФИТ.` });
});

// ---------------------------------------------------------------- Видеокарты
[
  ['GeForce RTX 4060 8 ГБ PALIT', 'NVIDIA', 'RTX 4060', 8, 'GDDR6', 2490, 245, 'PCIe 4.0 x8', 115, 29900, 9],
  ['GeForce RTX 4060 Ti 16 ГБ GIGABYTE', 'NVIDIA', 'RTX 4060 Ti', 16, 'GDDR6', 2580, 280, 'PCIe 4.0 x8', 165, 44900, 6],
  ['GeForce RTX 4070 Super 12 ГБ ASUS', 'NVIDIA', 'RTX 4070 Super', 12, 'GDDR6X', 2520, 300, 'PCIe 4.0 x16', 220, 69900, 5],
  ['GeForce RTX 4070 Ti Super 16 ГБ MSI', 'NVIDIA', 'RTX 4070 Ti Super', 16, 'GDDR6X', 2640, 337, 'PCIe 4.0 x16', 285, 94900, 3],
  ['GeForce RTX 4080 Super 16 ГБ GIGABYTE', 'NVIDIA', 'RTX 4080 Super', 16, 'GDDR6X', 2610, 342, 'PCIe 4.0 x16', 320, 119900, 2],
  ['GeForce RTX 5070 12 ГБ ASUS', 'NVIDIA', 'RTX 5070', 12, 'GDDR7', 2580, 305, 'PCIe 5.0 x16', 250, 79900, 4],
  ['Radeon RX 7700 XT 12 ГБ Sapphire', 'AMD', 'RX 7700 XT', 12, 'GDDR6', 2545, 320, 'PCIe 4.0 x16', 245, 52900, 4],
  ['Radeon RX 7900 XTX 24 ГБ PowerColor', 'AMD', 'RX 7900 XTX', 24, 'GDDR6', 2525, 360, 'PCIe 4.0 x16', 355, 99900, 0]
].forEach((r, i) => {
  const [name, brand, gpu, vram, memoryType, frequency, length, interface_, tdp, price, stock] = r;
  p({ name, brand, category: 'gpu', price, oldPrice: i === 1 ? 48900 : (i === 2 ? 74900 : null), stock, supplierConfirmed: i === 7, leadDays: 6, image: img('gpu'), isPopular: i === 2 || i === 0, isNew: i === 5, rating: 4.8,
    shortSpecs: [`${vram} ГБ ${memoryType}`, `${length} мм`, `TDP ${tdp} Вт`],
    attrs: { brand, gpu, vram, memoryType, frequency, length, interface: interface_, tdp, connectors: tdp > 260 ? '12V-2x6 / 3×8-pin' : '8-pin' },
    compat: { vram, length, tdp, connectors: tdp > 260 ? '12V-2x6' : '8-pin' },
    description: `Видеокарта ${name}. Перед покупкой проверьте длину ${length} мм и запас мощности блока питания — конфигуратор сделает это автоматически.` });
});

// ---------------------------------------------------------------- Материнские платы
[
  ['ASUS PRIME B760M-K D4', 'ASUS', 'LGA1700', 'B760', 'Micro-ATX', 'DDR4', 64, 5333, 16900, 10],
  ['MSI PRO B760-P WIFI DDR5', 'MSI', 'LGA1700', 'B760', 'ATX', 'DDR5', 128, 7000, 21900, 7],
  ['GIGABYTE Z790 AORUS ELITE AX', 'GIGABYTE', 'LGA1700', 'Z790', 'ATX', 'DDR5', 128, 7600, 32900, 4],
  ['ASUS TUF GAMING B650-PLUS WIFI', 'ASUS', 'AM5', 'B650', 'ATX', 'DDR5', 128, 6400, 25900, 6],
  ['MSI MAG X670E TOMAHAWK WIFI', 'MSI', 'AM5', 'X670E', 'ATX', 'DDR5', 192, 6600, 39900, 3],
  ['GIGABYTE B550M DS3H', 'GIGABYTE', 'AM4', 'B550', 'Micro-ATX', 'DDR4', 128, 4733, 11900, 8],
  ['ASRock Z890 Pro-A', 'ASRock', 'LGA1851', 'Z890', 'ATX', 'DDR5', 192, 8000, 29900, 0]
].forEach((r, i) => {
  const [name, brand, socket, chipset, formFactor, ramType, maxRam, maxFreq, price, stock] = r;
  p({ name, brand, category: 'motherboard', price, stock, supplierConfirmed: i === 6, image: img('motherboard'), isPopular: i === 3,
    shortSpecs: [socket, chipset, formFactor, ramType],
    attrs: { brand, socket, chipset, formFactor, ramType, maxRam, maxFreq, m2Slots: 3, bios: 'UEFI 2025.08' },
    compat: { socket, chipset, formFactor, ramType, maxRam, maxFreq, biosSupport: socket === 'LGA1700' ? ['Intel 12–14 gen'] : socket === 'AM5' ? ['Ryzen 7000/9000'] : ['Ryzen 5000'] },
    description: `Материнская плата ${name} (${formFactor}) с поддержкой ${ramType} до ${maxRam} ГБ. Проверка сокета, типа памяти и версии BIOS доступна в конфигураторе.` });
});

// ---------------------------------------------------------------- Оперативная память
[
  ['Kingston FURY Beast 16 ГБ DDR4-3200', 'Kingston', 'DDR4', 16, 3200, 2, 'DIMM', 4900, 20],
  ['Corsair Vengeance LPX 32 ГБ DDR4-3600', 'Corsair', 'DDR4', 32, 3600, 2, 'DIMM', 8900, 12],
  ['G.Skill Ripjaws S5 32 ГБ DDR5-6000', 'G.Skill', 'DDR5', 32, 6000, 2, 'DIMM', 13900, 9],
  ['Kingston FURY Beast 32 ГБ DDR5-5600', 'Kingston', 'DDR5', 32, 5600, 2, 'DIMM', 11900, 11],
  ['Corsair Dominator 64 ГБ DDR5-6400', 'Corsair', 'DDR5', 64, 6400, 2, 'DIMM', 26900, 4],
  ['ADATA XPG Lancer 96 ГБ DDR5-6000', 'ADATA', 'DDR5', 96, 6000, 2, 'DIMM', 38900, 0],
  ['Crucial 16 ГБ DDR5-5600 SO-DIMM', 'Crucial', 'DDR5', 16, 5600, 1, 'SO-DIMM', 5900, 7]
].forEach((r, i) => {
  const [name, brand, type, capacity, frequency, modules, formFactor, price, stock] = r;
  p({ name, brand, category: 'ram', price, oldPrice: i === 2 ? 15400 : null, stock, supplierConfirmed: i === 5, image: img('ram'), isPopular: i === 2,
    shortSpecs: [`${capacity} ГБ`, `${type}-${frequency}`, `${modules} модуля`, formFactor],
    attrs: { brand, type, capacity, frequency, modules, formFactor, timings: 'CL30–CL36' },
    compat: { ramType: type, capacity, frequency },
    description: `Комплект оперативной памяти ${name}. Совместимость по типу и частоте проверяется с выбранной материнской платой.` });
});

// ---------------------------------------------------------------- Накопители
[
  ['Samsung 980 PRO 1 ТБ NVMe', 'Samsung', 'SSD', 1000, 'PCIe 4.0 x4', 'M.2 2280', 7000, 5000, 9900, 15],
  ['WD SN850X 2 ТБ NVMe', 'WD', 'SSD', 2000, 'PCIe 4.0 x4', 'M.2 2280', 7300, 6600, 17900, 8],
  ['Crucial P3 Plus 500 ГБ NVMe', 'Crucial', 'SSD', 500, 'PCIe 4.0 x4', 'M.2 2280', 4700, 1900, 4900, 18],
  ['Kingston NV3 4 ТБ NVMe', 'Kingston', 'SSD', 4000, 'PCIe 4.0 x4', 'M.2 2280', 6000, 5000, 29900, 3],
  ['Samsung 870 EVO 1 ТБ SATA', 'Samsung', 'SSD', 1000, 'SATA III', '2.5"', 560, 530, 8900, 10],
  ['Seagate BarraCuda 4 ТБ HDD', 'Seagate', 'HDD', 4000, 'SATA III', '3.5"', 190, 180, 9900, 6],
  ['WD Red Plus 8 ТБ HDD', 'WD', 'HDD', 8000, 'SATA III', '3.5"', 210, 200, 19900, 0]
].forEach((r, i) => {
  const [name, brand, type, capacity, interface_, formFactor, read, write, price, stock] = r;
  p({ name, brand, category: 'storage', price, oldPrice: i === 0 ? 11400 : null, stock, supplierConfirmed: i === 6, image: img('storage'), isPopular: i === 0,
    shortSpecs: [`${capacity >= 1000 ? capacity / 1000 + ' ТБ' : capacity + ' ГБ'}`, interface_, formFactor, `${read} МБ/с`],
    attrs: { brand, type, capacity, interface: interface_, formFactor, read, write },
    description: `Накопитель ${name}: чтение до ${read} МБ/с, запись до ${write} МБ/с. Гарантия производителя и проверка в нашей мастерской.` });
});

// ---------------------------------------------------------------- Блоки питания
[
  ['be quiet! Pure Power 12 M 650 Вт', 'be quiet!', 650, '80 PLUS Gold', 'Полностью модульный', 8900, 9],
  ['Corsair RM750e 750 Вт', 'Corsair', 750, '80 PLUS Gold', 'Полностью модульный', 11900, 7],
  ['Seasonic Focus GX-850 850 Вт', 'Seasonic', 850, '80 PLUS Gold', 'Полностью модульный', 14900, 5],
  ['MSI MPG A1000G 1000 Вт', 'MSI', 1000, '80 PLUS Gold', 'Полностью модульный', 18900, 3],
  ['Thermaltake Toughpower 1200 Вт', 'Thermaltake', 1200, '80 PLUS Platinum', 'Полностью модульный', 26900, 0],
  ['Deepcool PK550D 550 Вт', 'Deepcool', 550, '80 PLUS Bronze', 'Немодульный', 5900, 12]
].forEach((r, i) => {
  const [name, brand, wattage, certification, modular, price, stock] = r;
  p({ name, brand, category: 'psu', price, stock, supplierConfirmed: i === 4, image: img('psu'), isPopular: i === 1,
    shortSpecs: [`${wattage} Вт`, certification, modular],
    attrs: { brand, wattage, certification, modular, connectors: wattage >= 750 ? '12V-2x6, 3×PCIe 8-pin' : '2×PCIe 8-pin' },
    compat: { wattage, connectors: wattage >= 750 ? '12V-2x6' : '8-pin' },
    description: `Блок питания ${name} с запасом по мощности и современными разъёмами. Конфигуратор рассчитает потребление всей системы.` });
});

// ---------------------------------------------------------------- Корпуса
[
  ['Fractal Design North Charcoal', 'Fractal Design', 'Mid Tower', 355, 170, 13900, 5],
  ['Lian Li Lancool 216', 'Lian Li', 'Mid Tower', 392, 180, 11900, 7],
  ['NZXT H7 Flow', 'NZXT', 'Mid Tower', 400, 185, 14900, 4],
  ['Cooler Master NR200P', 'Cooler Master', 'Mini-ITX', 330, 155, 10900, 3],
  ['be quiet! Silent Base 802', 'be quiet!', 'Full Tower', 432, 185, 19900, 2]
].forEach((r, i) => {
  const [name, brand, type, maxGpuLength, maxCoolerHeight, price, stock] = r;
  p({ name, brand, category: 'case', price, stock, image: img('case'), isPopular: i === 1,
    shortSpecs: [type, `Видеокарта до ${maxGpuLength} мм`, `Кулер до ${maxCoolerHeight} мм`],
    attrs: { brand, type, maxGpuLength, maxCoolerHeight, formFactorSupport: type === 'Mini-ITX' ? ['Mini-ITX'] : ['ATX', 'Micro-ATX', 'Mini-ITX'], fansIncluded: i === 1 ? 3 : 2 },
    compat: { maxGpuLength, maxCoolerHeight, formFactorSupport: type === 'Mini-ITX' ? ['Mini-ITX'] : ['ATX', 'Micro-ATX', 'Mini-ITX'] },
    description: `Корпус ${name}: поддержка видеокарт до ${maxGpuLength} мм и башенных кулеров до ${maxCoolerHeight} мм.` });
});

// ---------------------------------------------------------------- Охлаждение и вентиляторы
[
  ['Deepcool AK620 Digital', 'Deepcool', 'Башенный', 'LGA1700 / AM5 / AM4', 162, 260, 6900, 8],
  ['Noctua NH-D15 chromax.black', 'Noctua', 'Башенный', 'LGA1700 / LGA1851 / AM5', 165, 250, 12900, 4],
  ['Arctic Liquid Freezer III 360', 'Arctic', 'Жидкостное', 'LGA1700 / LGA1851 / AM5', 0, 350, 11900, 5],
  ['Corsair iCUE H150i Elite', 'Corsair', 'Жидкостное', 'LGA1700 / AM5 / AM4', 0, 320, 18900, 3],
  ['be quiet! Pure Rock 2', 'be quiet!', 'Башенный', 'LGA1700 / AM4', 155, 150, 4900, 10]
].forEach((r, i) => {
  const [name, brand, type, socket, height, tdp, price, stock] = r;
  p({ name, brand, category: 'cooling', price, stock, image: img('cooling'), isPopular: i === 0,
    shortSpecs: [type, socket, height ? `Высота ${height} мм` : 'Радиатор 360 мм'],
    attrs: { brand, type, socket, height, tdp, radiator: type === 'Жидкостное' ? '360 мм' : '—' },
    compat: { socketList: socket.split(' / '), height, tdp, type },
    description: `Система охлаждения ${name} с рассеиванием до ${tdp} Вт. Поддержка сокетов: ${socket}.` });
});
[
  ['Arctic P12 PWM PST 120 мм (5 шт.)', 'Arctic', 'Вентиляторы', '4-pin PWM', 120, 3900, 14],
  ['Noctua NF-A12x25 120 мм', 'Noctua', 'Вентиляторы', '4-pin PWM', 120, 3900, 6],
  ['Lian Li UNI FAN SL-Infinity 140 мм', 'Lian Li', 'Вентиляторы', 'ARGB + PWM', 140, 5900, 0]
].forEach((r, i) => {
  const [name, brand, type, connection, size, price, stock] = r;
  p({ name, brand, category: 'cooling', sub: 'Вентиляторы', price, stock, supplierConfirmed: i === 2, image: img('cooling'),
    shortSpecs: [type, `${size} мм`, connection],
    attrs: { brand, type, socket: 'Универсальный', height: 25, tdp: 0, connection, size },
    description: `Комплект вентиляторов ${name} для улучшения продуваемости корпуса.` });
});

// ---------------------------------------------------------------- Ноутбуки
[
  ['ASUS Vivobook 16 M1605', 'ASUS', 'AMD Ryzen 7 7730U', 'Radeon Graphics', '16 ГБ DDR4', '512 ГБ SSD', 16.0, 64900, 8],
  ['Lenovo IdeaPad Slim 5 14', 'Lenovo', 'Intel Core Ultra 5 125U', 'Intel Graphics', '16 ГБ DDR5', '1 ТБ SSD', 14.0, 84900, 5],
  ['HP ProBook 450 G10', 'HP', 'Intel Core i5-1335U', 'Intel Iris Xe', '16 ГБ DDR4', '512 ГБ SSD', 15.6, 79900, 6],
  ['ASUS TUF Gaming A15', 'ASUS', 'AMD Ryzen 7 7735HS', 'RTX 4060 8 ГБ', '16 ГБ DDR5', '1 ТБ SSD', 15.6, 119900, 3],
  ['Lenovo Legion Pro 7 16', 'Lenovo', 'Intel Core i9-14900HX', 'RTX 4080 12 ГБ', '32 ГБ DDR5', '2 ТБ SSD', 16.0, 219900, 0]
].forEach((r, i) => {
  const [name, brand, cpu, gpu, ram, storage, diagonal, price, stock] = r;
  p({ name, brand, category: 'laptop', price, oldPrice: i === 0 ? 69900 : null, stock, supplierConfirmed: i === 4, image: img('laptop'), isPopular: i === 0, isNew: i === 1,
    shortSpecs: [cpu, gpu, ram, `${diagonal}"`],
    attrs: { brand, cpu, gpu, ram, storage, diagonal, resolution: '1920×1200' },
    description: `Ноутбук ${name} — ${cpu}, ${ram} памяти, накопитель ${storage}. Поставляется с официальной гарантией производителя.` });
});

// ---------------------------------------------------------------- Мониторы
[
  ['Samsung Odyssey G5 27" 165 Гц', 'Samsung', 27, '2560×1440', 165, 'VA', 1, '16:9', 27900, 7],
  ['LG UltraGear 27GP850 27" 180 Гц', 'LG', 27, '2560×1440', 180, 'IPS', 1, '16:9', 34900, 5],
  ['ASUS ROG Swift PG32UCDM 32" OLED', 'ASUS', 32, '3840×2160', 240, 'OLED', 0.03, '16:9', 119900, 2],
  ['Dell UltraSharp U2723QE 27" 4K', 'Dell', 27, '3840×2160', 60, 'IPS Black', 5, '16:9', 59900, 4],
  ['LG UltraWide 34WN80C 34"', 'LG', 34, '3440×1440', 60, 'IPS', 5, '21:9', 64900, 3],
  ['AOC 24G2SPU 24" 165 Гц', 'AOC', 24, '1920×1080', 165, 'IPS', 1, '16:9', 18900, 9]
].forEach((r, i) => {
  const [name, brand, diagonal, resolution, refresh, matrix, response, aspect, price, stock] = r;
  p({ name, brand, category: 'monitor', price, oldPrice: i === 5 ? 21900 : null, stock, image: img('monitor'), isPopular: i === 1, isNew: i === 2,
    shortSpecs: [`${diagonal}"`, resolution, `${refresh} Гц`, matrix],
    attrs: { brand, diagonal, resolution, refresh, matrix, response, aspect },
    description: `Монитор ${name} с матрицей ${matrix}, разрешением ${resolution} и частотой ${refresh} Гц.` });
});

// ---------------------------------------------------------------- Периферия
[
  ['Keychron K8 Pro QMK', 'Keychron', 'Клавиатура', 'Bluetooth / USB-C', 14900, 8],
  ['Logitech MX Master 3S', 'Logitech', 'Мышь', 'Bluetooth / Bolt', 10900, 12],
  ['HyperX Cloud III', 'HyperX', 'Гарнитура', 'USB / 3.5 мм', 11900, 7],
  ['Logitech MX Keys S Combo', 'Logitech', 'Комплект', 'Bluetooth / Bolt', 19900, 4],
  ['Elgato Stream Deck MK.2', 'Elgato', 'Контроллер', 'USB-C', 16900, 3],
  ['Anker 555 USB-C Hub 8-в-1', 'Anker', 'Хаб', 'USB-C', 6900, 10]
].forEach((r, i) => {
  const [name, brand, type, connection, price, stock] = r;
  p({ name, brand, category: 'peripherals', price, stock, image: img('peripherals'), isPopular: i === 1,
    shortSpecs: [type, connection, 'Гарантия 12 мес.'],
    attrs: { brand, type, connection },
    description: `${name} — ${type.toLowerCase()} для комфортного рабочего места. Доступна комплектация рабочих мест под ключ.` });
});

// ---------------------------------------------------------------- Сеть
[
  ['MikroTik RB5009UG+S+IN', 'MikroTik', 'Маршрутизатор', 8, '10 Гбит/с', 24900, 5],
  ['Ubiquiti UniFi Switch 24 PoE', 'Ubiquiti', 'Коммутатор', 24, '1 Гбит/с', 39900, 3],
  ['TP-Link Archer AX73', 'TP-Link', 'Wi-Fi роутер', 5, '1 Гбит/с', 9900, 9],
  ['Ubiquiti U6 Long-Range', 'Ubiquiti', 'Точка доступа', 1, 'Wi-Fi 6', 14900, 6]
].forEach((r, i) => {
  const [name, brand, type, ports, speed, price, stock] = r;
  p({ name, brand, category: 'network', price, stock, image: img('network'),
    shortSpecs: [type, `${ports} порт.`, speed],
    attrs: { brand, type, ports, speed },
    description: `${name}. Поставляется для домашних и корпоративных сетей, возможна поставка партией по спецификации.` });
});

// ---------------------------------------------------------------- Пользователи
function hashPassword(pw, salt) { return crypto.scryptSync(pw, salt, 64).toString('hex'); }
const users = [
  { id: 'u1', email: 'admin@grafit-pc.ru', name: 'Алексей', surname: 'Соколов', phone: '+7 (495) 120-40-60', role: 'admin', addresses: [], createdAt: '2025-01-10' },
  { id: 'u2', email: 'manager@grafit-pc.ru', name: 'Мария', surname: 'Ковалёва', phone: '+7 (495) 120-40-61', role: 'manager', addresses: [], createdAt: '2025-03-02' },
  { id: 'u3', email: 'client@example.ru', name: 'Иван', surname: 'Петров', phone: '+7 (916) 555-22-11', role: 'customer', addresses: [{ id: 'a1', city: 'Москва', address: 'ул. Тверская, 12, кв. 45', primary: true }], createdAt: '2026-02-14' }
];
users.forEach(u => { u.salt = crypto.randomBytes(16).toString('hex'); u.passwordHash = hashPassword(u.id === 'u1' ? 'admin123' : u.id === 'u2' ? 'manager123' : 'client123', u.salt); });

// ---------------------------------------------------------------- Прочее
const suppliers = [
  { id: 's1', name: 'ООО «ТехноПоставка»', contact: 'Ирина Ким', phone: '+7 (495) 700-11-20', email: 'zakup@technopost.ru', terms: 'Отсрочка 14 дней, доставка 2 дня', priceUpdated: '2026-12-10', leadDays: 2, skus: 2140 },
  { id: 's2', name: 'ООО «Компонент Групп»', contact: 'Дмитрий Ларин', phone: '+7 (495) 700-45-12', email: 'sales@component-group.ru', terms: 'Предоплата, самовывоз', priceUpdated: '2026-12-08', leadDays: 1, skus: 980 },
  { id: 's3', name: 'ООО «Дистрибуция Плюс»', contact: 'Ольга Ветрова', phone: '+7 (499) 320-18-90', email: 'info@distri-plus.ru', terms: 'Отсрочка 21 день', priceUpdated: '2026-12-12', leadDays: 4, skus: 1560 },
  { id: 's4', name: 'ООО «Сеть и Системы»', contact: 'Павел Гущин', phone: '+7 (495) 118-70-33', email: 'b2b@netsyst.ru', terms: 'По договору, партии от 10 шт.', priceUpdated: '2026-12-05', leadDays: 7, skus: 420 }
];

const articles = [
  { id: 'art1', slug: 'kak-vybrat-processor-2026', title: 'Как выбрать процессор в 2026 году: сокет, ядра и реальные задачи', category: 'Обзоры', date: '2026-11-28', readTime: 8, image: IMG + 'cpu.webp',
    excerpt: 'Разбираем, какие характеристики процессора действительно влияют на игры, монтаж и рабочие приложения, и как не ошибиться с платформой.',
    body: `<p>Выбор процессора начинается не с количества ядер, а с платформы. Сокет определяет, какие материнские платы и память вы сможете использовать сейчас и через несколько лет.</p><h2>Сокет и платформа</h2><p>Актуальные платформы — AM5 у AMD и LGA1851 / LGA1700 у Intel. AM5 обещает поддержку нескольких поколений процессоров, поэтому сборка на ней имеет понятный путь апгрейда. LGA1700 остаётся рациональным выбором для ограниченного бюджета из-за доступных плат и поддержки DDR4.</p><h2>Сколько нужно ядер</h2><p>Для игр достаточно 6–8 производительных ядер: важнее одноядерная частота и объём кэша. Для монтажа, 3D-рендеринга и компиляции имеет смысл смотреть в сторону 12–16 ядер. Офисные задачи уверенно закрываются 4–6 ядрами.</p><h2>Тепло и питание</h2><p>Процессоры с TDP 125 Вт и выше требуют серьёзного охлаждения и запаса по блоку питания. Наш конфигуратор автоматически подскажет, если выбранный кулер не рассчитан на тепловыделение процессора.</p><h2>Итог</h2><p>Определите задачи, бюджет и горизонт апгрейда — и подбирайте связку «процессор + плата + память» целиком, а не по отдельности.</p>` },
  { id: 'art2', slug: 'rtx-4070-super-protiv-rx-7900-xt', title: 'RTX 4070 Super против RX 7900 XT: что выбрать для 1440p и 4K', category: 'Сравнения', date: '2026-11-12', readTime: 6, image: IMG + 'gpu.webp',
    excerpt: 'Сравниваем две популярные видеокарты по производительности, энергопотреблению и требованиям к корпусу и блоку питания.',
    body: `<p>Обе карты закрывают игры в 1440p, но подходят разным сценариям. Мы собрали ключевые отличия, которые важно учесть перед покупкой.</p><h2>Производительность</h2><p>RTX 4070 Super стабильна в 1440p и лучше подходит для трассировки лучей и работы с нейросетями. RX 7900 XT выигрывает в классической растеризации и имеет 20 ГБ видеопамяти — запас для тяжёлых текстур и 4K.</p><h2>Габариты и питание</h2><p>Длина карт 300–360 мм: проверьте доступное пространство в корпусе. Для старших моделей нужен блок питания от 750 Вт и разъём 12V-2x6 или три 8-pin.</p><h2>Что выбрать</h2><p>Для сбалансированной игровой сборки — 4070 Super. Для 4K и работы с большими объёмами видеопамяти — RX 7900 XT. В конфигураторе ГРАФИТ совместимость по длине и мощности проверяется автоматически.</p>` },
  { id: 'art3', slug: 'sborka-pk-do-150000', title: 'Сборка ПК до 150 000 ₽: три конфигурации под разные задачи', category: 'Подборки', date: '2026-10-30', readTime: 10, image: IMG + 'pc-gaming.webp',
    excerpt: 'Экономичный, оптимальный и производительный вариант сборки с пояснениями, почему выбраны именно эти комплектующие.',
    body: `<p>Бюджет до 150 000 ₽ позволяет собрать систему, которая не потребует апгрейда несколько лет. Ниже — три логичных варианта распределения средств.</p><h2>Экономичный: упор на платформу</h2><p>Процессор начального среднего сегмента, 32 ГБ памяти и видеокарта уровня RTX 4060. Хороший старт с возможностью замены видеокарты через два года.</p><h2>Оптимальный: баланс</h2><p>Ryzen 7 7800X3D, RTX 4070 Super, 32 ГБ DDR5 и NVMe на 1 ТБ — самая популярная конфигурация для 1440p-гейминга.</p><h2>Производительный: запас на будущее</h2><p>Более мощный процессор, блок питания 850 Вт и корпус с запасом по длине видеокарты. Бюджет смещается в сторону платформы и охлаждения.</p><p>Не уверены в выборе? Отправьте заявку на индивидуальную сборку — подготовим 2–3 варианта под ваши задачи.</p>` },
  { id: 'art4', slug: 'apgrejd-starogo-pk', title: 'Апгрейд старого ПК: с чего начать и что менять в первую очередь', category: 'Рекомендации', date: '2026-10-08', readTime: 7, image: IMG + 'motherboard.webp',
    excerpt: 'Порядок модернизации, при котором вложения дают заметный прирост, а старые комплектующие не остаются без дела.',
    body: `<p>Апгрейд — это подбор и замена комплектующих, а не ремонт. Правильная последовательность позволяет не менять всю систему целиком.</p><h2>Шаг 1. Диагностика платформы</h2><p>Зафиксируйте модель процессора, материнской платы, памяти и блока питания. От сокета и типа памяти зависит, что вообще можно установить.</p><h2>Шаг 2. Быстрый эффект</h2><p>Переход с HDD на NVMe SSD и увеличение объёма ОЗУ дают самый заметный прирост отзывчивости при минимальных затратах.</p><h2>Шаг 3. Видеокарта и питание</h2><p>Новая видеокарта часто требует замены БП и проверки длины. Мы подготовим три варианта: минимальный, оптимальный и максимальный в рамках бюджета.</p>` },
  { id: 'art5', slug: 'komplektaciya-ofisa', title: 'Комплектация офиса: как составить спецификацию на 30 рабочих мест', category: 'Для бизнеса', date: '2026-09-19', readTime: 9, image: IMG + 'pc-workstation.webp',
    excerpt: 'Типовые роли сотрудников, единая платформа, сроки поставки и документы — чек-лист для корпоративного заказчика.',
    body: `<p>Корпоративная поставка отличается от розничной покупки требованиями к одинаковости конфигураций, срокам и документам.</p><h2>Разделите сотрудников на роли</h2><p>Обычно достаточно 2–3 типовых конфигураций: офисные места, рабочие станции для графики и машины разработчиков. Унификация упрощает обслуживание и гарантийный учёт.</p><h2>Спецификация и документы</h2><p>Пришлите спецификацию в Excel или PDF — мы подготовим коммерческое предложение, договор, счёт и закрывающие документы. Работаем с НДС и безналичной оплатой.</p><h2>Логистика</h2><p>Поставка партиями по согласованному графику, самовывоз со склада в Москве или доставка транспортной компанией в регионы.</p>` }
];

const settings = {
  brand: 'ГРАФИТ', tagline: 'Компьютерная техника. Индивидуальная комплектация. Собственные сборки.',
  city: 'Москва', phone: '+7 (495) 120-40-60', phoneB2B: '+7 (495) 120-40-62',
  email: 'info@grafit-pc.ru', emailB2B: 'b2b@grafit-pc.ru',
  address: 'Москва, ул. Электрозаводская, 21, стр. 3', hours: 'Пн–Пт 10:00–20:00, Сб 11:00–18:00',
  heroTitle: 'Компьютерная техника. Индивидуальная комплектация. Собственные сборки.',
  heroText: 'Каталог комплектующих, готовые системы собственной сборки и персональный подбор конфигурации под ваши задачи и бюджет.',
  homeBlocks: { categories: true, ready: true, custom: true, popular: true, business: true, articles: true, advantages: true },
  assemblyFee: 4900, deliveryMoscow: 490, promos: [{ code: 'GRAFIT10', percent: 10, active: true }, { code: 'B2B5', percent: 5, active: true }]
};

const statuses = ['Новый заказ', 'Ожидает подтверждения', 'Ожидает оплаты', 'Оплачен', 'Комплектуется', 'Ожидает сборки', 'В сборке', 'На тестировании', 'Готов к выдаче', 'Передан в доставку', 'Выполнен', 'Отменён'];
const now = Date.now();
const demoOrders = [
  { id: 'o1', number: 'GF-1041', userId: 'u3', customer: { name: 'Иван Петров', phone: '+7 (916) 555-22-11', email: 'client@example.ru', city: 'Москва', address: 'ул. Тверская, 12, кв. 45' }, items: [{ productId: products[3].id, name: products[3].name, sku: products[3].sku, price: products[3].price, qty: 1, image: products[3].image }], subtotal: 129900, discount: 0, deliveryCost: 490, total: 130390, delivery: 'Доставка по Москве', payment: 'Банковская карта онлайн', status: 'В сборке', comment: 'Позвонить за час до доставки', source: 'Сайт / catalog', manager: 'Мария Ковалёва', createdAt: new Date(now - 2 * 86400000).toISOString(), history: [{ date: new Date(now - 2 * 86400000).toISOString(), status: 'Новый заказ' }, { date: new Date(now - 1 * 86400000).toISOString(), status: 'Оплачен' }, { date: new Date(now - 4 * 3600000).toISOString(), status: 'В сборке' }] },
  { id: 'o2', number: 'GF-1040', userId: null, customer: { name: 'ООО «Вектор»', phone: '+7 (495) 333-10-20', email: 'zakup@vector.ru', city: 'Москва', address: 'Доставка по согласованию' }, items: [{ productId: products[0].id, name: products[0].name, sku: products[0].sku, price: 42900, qty: 8, image: products[0].image }], subtotal: 343200, discount: 0, deliveryCost: 0, total: 343200, delivery: 'Доставка по Москве', payment: 'Оплата по счёту', status: 'Комплектуется', comment: 'B2B, нужны закрывающие документы', source: 'Корпоративная заявка', manager: 'Алексей Соколов', createdAt: new Date(now - 4 * 86400000).toISOString(), history: [{ date: new Date(now - 4 * 86400000).toISOString(), status: 'Новый заказ' }, { date: new Date(now - 3 * 86400000).toISOString(), status: 'Комплектуется' }] },
  { id: 'o3', number: 'GF-1039', userId: 'u3', customer: { name: 'Иван Петров', phone: '+7 (916) 555-22-11', email: 'client@example.ru', city: 'Москва', address: 'Самовывоз' }, items: [{ productId: products[18].id, name: products[18].name, sku: products[18].sku, price: products[18].price, qty: 1, image: products[18].image }], subtotal: 69900, discount: 6990, deliveryCost: 0, total: 62910, delivery: 'Самовывоз', payment: 'СБП', status: 'Выполнен', comment: '', source: 'Сайт / поиск', manager: 'Мария Ковалёва', createdAt: new Date(now - 24 * 86400000).toISOString(), history: [{ date: new Date(now - 24 * 86400000).toISOString(), status: 'Новый заказ' }, { date: new Date(now - 21 * 86400000).toISOString(), status: 'Выполнен' }] }
];

const demoRequests = [
  { id: 'r1', type: 'build', status: 'В работе', createdAt: new Date(now - 1 * 86400000).toISOString(), payload: { name: 'Анна', phone: '+7 (903) 111-22-33', email: 'anna@mail.ru', budget: '120 000 – 150 000 ₽', purpose: 'Монтаж видео', cpu: 'Intel', oldParts: 'Корпус Fractal Design', wishes: 'Тихая система, без подсветки', comment: 'Нужен акцент на быстрый NVMe' }, manager: 'Мария Ковалёва', comments: 'Связались, готовим 3 варианта', files: [] },
  { id: 'r2', type: 'upgrade', status: 'Новая', createdAt: new Date(now - 3 * 3600000).toISOString(), payload: { name: 'Сергей', phone: '+7 (916) 777-88-99', email: 's@example.ru', cpu: 'Intel Core i5-8400', gpu: 'GTX 1060 6 ГБ', motherboard: 'ASUS B360M', ram: '16 ГБ DDR4', storage: '256 ГБ SSD + 1 ТБ HDD', psu: '500 Вт', case: 'Cooler Master', budget: 'до 60 000 ₽', goal: 'Игры в Full HD', comment: 'Хочу оставить корпус' }, manager: '', comments: '', files: [] },
  { id: 'r3', type: 'business', status: 'Ожидает ответа', createdAt: new Date(now - 5 * 86400000).toISOString(), payload: { company: 'ООО «Альфа Консалт»', inn: '7701234567', contact: 'Елена Миронова', phone: '+7 (495) 200-11-22', email: 'e.mironova@alpha.ru', qty: '35', equipment: 'Офисные ПК, мониторы, периферия', budget: '2 500 000 ₽', deadline: 'Январь 2027', comment: 'Нужно КП и график поставки' }, manager: 'Алексей Соколов', comments: 'Запрошена спецификация', files: [] }
];

const pick = (cat, nth = 0) => products.filter(x => x.category === cat)[nth].id;
const demoConfig = {
  id: 'cfg-demo', name: 'Игровая сборка 1440p', userId: 'u3',
  createdAt: new Date(now - 10 * 86400000).toISOString(),
  items: { cpu: pick('cpu', 8), motherboard: pick('motherboard', 3), gpu: pick('gpu', 2), ram: pick('ram', 2), storage: pick('storage', 0), psu: pick('psu', 1), case: pick('case', 1), cooling: pick('cooling', 0), fans: pick('cooling', 5) },
  assembly: true
};

// Дополнительные заказы за последние 30 дней — для реалистичной аналитики
let seedRnd = 20261213;
function rnd() { seedRnd = (seedRnd * 1664525 + 1013904223) % 4294967296; return seedRnd / 4294967296; }
const customerNames = ['Артём Смирнов', 'Ольга Иванова', 'Дмитрий Кузнецов', 'Екатерина Волкова', 'Михаил Попов', 'Анастасия Соколова', 'Роман Лебедев', 'Мария Новикова', 'ООО «Прогресс»', 'ООО «Логика»'];
const sources = ['Сайт / каталог', 'Сайт / поиск', 'Сайт / главная', 'Корпоративная заявка', 'Конфигуратор', 'Повторный заказ'];
const historyOrders = [];
for (let i = 0; i < 42; i++) {
  const prod = products[Math.floor(rnd() * products.length)];
  const qty = prod.category === 'pc' || prod.category === 'laptop' ? 1 : 1 + Math.floor(rnd() * 2);
  const subtotal = prod.price * qty;
  const date = new Date(now - Math.floor(rnd() * 30) * 86400000 - Math.floor(rnd() * 20) * 3600000);
  const status = statuses[Math.floor(rnd() * 10)] === 'Отменён' ? 'Выполнен' : statuses[Math.floor(rnd() * 11)];
  historyOrders.push({
    id: 'oh' + i, number: 'GF-' + (1000 + i), userId: null,
    customer: { name: customerNames[Math.floor(rnd() * customerNames.length)], phone: '+7 (916) ' + (100 + Math.floor(rnd() * 899)) + '-' + (10 + Math.floor(rnd() * 89)) + '-' + (10 + Math.floor(rnd() * 89)), email: 'client' + i + '@example.ru', city: 'Москва', address: rnd() > 0.5 ? 'Самовывоз' : 'ул. Ленина, ' + (1 + Math.floor(rnd() * 80)) },
    items: [{ productId: prod.id, name: prod.name, sku: prod.sku, price: prod.price, qty, image: prod.image }],
    subtotal, discount: 0, deliveryCost: 490, total: subtotal + 490,
    delivery: rnd() > 0.4 ? 'Доставка по Москве' : 'Самовывоз',
    payment: rnd() > 0.5 ? 'Банковская карта онлайн' : 'СБП',
    status: i < 6 ? status : (rnd() > 0.15 ? 'Выполнен' : status),
    comment: '', source: sources[Math.floor(rnd() * sources.length)],
    manager: rnd() > 0.5 ? 'Мария Ковалёва' : 'Алексей Соколов',
    createdAt: date.toISOString(),
    history: [{ date: date.toISOString(), status: 'Новый заказ' }]
  });
}

const db = {
  users, sessions: [], categories, products, suppliers, articles, settings, statuses,
  orders: demoOrders.concat(historyOrders), orderCounter: 1042, requests: demoRequests,
  configurations: [demoConfig]
};

fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'data', 'db.json'), JSON.stringify(db, null, 2));
console.log('Seeded:', products.length, 'products,', categories.length, 'categories,', users.length, 'users,', articles.length, 'articles');
console.log('Category counts:', categories.map(c => c.id + ':' + products.filter(p => p.category === c.id).length).join(' '));

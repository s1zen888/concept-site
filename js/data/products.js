/* ==================================================================
   Каталог. Цены (сум) и фото собраны с ispace.uz 3 декабря 2026 г.
   Фото лежат на CDN iSpace — ссылки строит функция img().
   HEX-цвета свотчей подобраны на глаз по фото, это не значения Apple.

   Структура товара:
     id, cat, title, kind3d (модель для 3D-просмотра)
     colors: [{ key, name, hex, img, price?, old? }]
       img может быть строкой или объектом { [config.key]: путь },
       если фото зависит от конфигурации (размер корпуса, футляр).
       price/old у цвета перекрывают цену конфигурации.
     configs: [{ key, label, price, old? }]  — память, размер и т. п.
     configLabel: подпись группы конфигураций
     opaque: true, если у фото белый фон (тогда смешиваем через multiply)
     note: короткая честная пометка (предзаказ, цена по запросу)
   ================================================================== */

const CDN = "https://prod-cdn.prod.asbis.io/s3size/el:t/f:webp/rt:fill";
export const img = (path, w = 640) => `${CDN}/w:${w}/plain/s3://cms/${path}.webp`;

export const CATEGORIES = [
  { key: "iphone", name: "iPhone" },
  { key: "mac", name: "Mac" },
  { key: "ipad", name: "iPad" },
  { key: "watch", name: "Watch" },
  { key: "airpods", name: "AirPods" },
  { key: "home", name: "Умный дом и звук" },
  { key: "acc", name: "Зарядка" },
];

const iphone18Colors = (p) => [
  { key: "black", name: "Чёрный", hex: "#3a3b3f", img: p[0] },
  { key: "silver", name: "Серебристый", hex: "#e4e5e7", img: p[1] },
  { key: "glacier", name: "Glacier", hex: "#c3d6e6", img: p[2] },
  { key: "burgundy", name: "Бордовый", hex: "#6e2a35", img: p[3] },
];

export const PRODUCTS = [
  /* ---------------- iPhone ---------------- */
  {
    id: "iphone-18-pro", cat: "iphone", title: "iPhone 18 Pro", kind3d: "phone", flagship: true,
    tagline: "Новый Pro в четырёх цветах — до 2 ТБ памяти.",
    colors: iphone18Colors([
      "product/a6/78/a678df9e8a242cb74f157da757049d83/261014100021664202",
      "product/13/80/1380844efa310402322615442537a74f/261014100025022763",
      "product/9b/d3/9bd3ee9c2965d69f3e416e678fa543c6/261014100014396398",
      "product/4a/44/4a44709205cea8c2c9da2274e4cd263c/261026170014943143",
    ]),
    configLabel: "Память",
    configs: [
      { key: "256", label: "256 ГБ", price: 19999000, old: 20999000 },
      { key: "512", label: "512 ГБ", price: 25049000 },
      { key: "1tb", label: "1 ТБ", price: 32129000 },
      { key: "2tb", label: "2 ТБ", price: 42739000 },
    ],
  },
  {
    id: "iphone-18-pro-max", cat: "iphone", title: "iPhone 18 Pro Max", kind3d: "phone", flagship: true,
    tagline: "Самый большой экран в линейке Pro.",
    colors: iphone18Colors([
      "product/a5/d8/a5d80bd5e664060a1d1cd024fb3848c8/261014100023295696",
      "product/d2/0f/d20fc622206dbc9d57af0698395756dc/261014100018060654",
      "product/c4/0a/c40a45f9a63bcb07d722f44dff4da051/261014100016185518",
      "product/fc/fd/fcfde3c641f9ea636639f1764ab97283/261014100020013643",
    ]),
    configLabel: "Память",
    configs: [
      { key: "256", label: "256 ГБ", price: 22799000 },
      { key: "512", label: "512 ГБ", price: 26819000 },
      { key: "1tb", label: "1 ТБ", price: 33899000 },
      { key: "2tb", label: "2 ТБ", price: 44509000 },
    ],
  },
  {
    id: "iphone-duo", cat: "iphone", title: "iPhone Duo", kind3d: "duo", note: "Предзаказ",
    tagline: "Складной iPhone. Оформите предзаказ в iSpace.",
    colors: [{ key: "star-white", name: "Star White", hex: "#efece6", img: "product/8c/ed/8cedd097eb2e136b02d54b6f0fdb0e4b/261008080021391137" }],
    configs: [{ key: "base", label: "Базовая", price: 34799000 }],
  },
  {
    id: "iphone-air", cat: "iphone", title: "iPhone Air", kind3d: "phone",
    tagline: "Самый тонкий iPhone.",
    colors: [
      { key: "cloud-white", name: "Cloud White", hex: "#f1f1ef", img: "product/48/9c/489cd239008d0f99e1cbc9f650f68649/250915140015381670" },
      { key: "light-gold", name: "Light Gold", hex: "#eadcbf", img: "product/8d/61/8d61f611ce202861c46f7b156b3a0493/250915140031978418" },
      { key: "sky-blue", name: "Sky Blue", hex: "#cfe1ef", img: "product/da/d5/dad5ba5bcce04d50f963570caa794cec/250915140019411801" },
      { key: "black", name: "Чёрный", hex: "#2c2c2e", img: "product/a7/72/a772f3712399605f5cf4bd453207f5b3/250915140037040439" },
    ],
    configLabel: "Память",
    configs: [
      { key: "256", label: "256 ГБ", price: 16499000 },
      { key: "512", label: "512 ГБ", price: 19739000 },
      { key: "1tb", label: "1 ТБ", price: 26589000 },
    ],
  },
  {
    id: "iphone-17", cat: "iphone", title: "iPhone 17", kind3d: "phone",
    tagline: "Пять цветов на выбор.",
    colors: [
      { key: "lavender", name: "Lavender", hex: "#d8cdea", img: "product/4a/e5/4ae568bd1d72a18862aea4e490828233/250915140032801867" },
      { key: "mist-blue", name: "Mist Blue", hex: "#b7cadf", img: "product/1e/cb/1ecb02632ae66c1fde378919715ba52c/250915140024563527" },
      { key: "sage", name: "Sage", hex: "#c1ceb1", img: "product/10/9f/109f16653f2e18eac1062a4c749aaaf2/250915140039737613" },
      { key: "white", name: "Белый", hex: "#f5f5f2", img: "product/90/f7/90f7885626d17a76ad59c0bab782705a/250915140037852219" },
      { key: "black", name: "Чёрный", hex: "#2f3033", img: "product/2f/c0/2fc0659d10952ce971af72dad42fcf19/250915140041255872" },
    ],
    configLabel: "Память",
    configs: [
      { key: "256", label: "256 ГБ", price: 15899000 },
      { key: "512", label: "512 ГБ", price: 19109000 },
    ],
  },

  /* ---------------- Mac ---------------- */
  {
    id: "macbook-pro-14-m6", cat: "mac", title: "MacBook Pro 14″ M6", kind3d: "macbook", flagship: true,
    tagline: "M6: 12-ядерный CPU и 12-ядерный GPU, SSD 1 ТБ.",
    colors: [{ key: "space-black", name: "Чёрный космос", hex: "#2b2c30", img: "product/14/c7/14c7a4cff1142d61240c19ff654d9e22/261029150022562211" }],
    configLabel: "Оперативная память",
    configs: [
      { key: "16", label: "16 ГБ", price: 30599000 },
      { key: "24", label: "24 ГБ", price: 33699000 },
      { key: "32", label: "32 ГБ", price: 36699000 },
    ],
  },
  {
    id: "macbook-pro-14-m5-pro", cat: "mac", title: "MacBook Pro 14,2″ M5 Pro", kind3d: "macbook",
    tagline: "15-ядерный CPU, 16-ядерный GPU, 24 ГБ, SSD 1 ТБ.",
    colors: [
      { key: "silver", name: "Серебристый", hex: "#e3e4e6", img: "product/ce/53/ce537bd8e92dcf49e2e1ae0d6fb7a83b/261116170009854322" },
      { key: "space-black", name: "Чёрный космос", hex: "#2b2c30", img: "product/a1/d9/a1d96bf0cb414705dbf529d480174db5/261116170012236118" },
    ],
    configs: [{ key: "24-1tb", label: "24 ГБ · 1 ТБ", price: 44199000 }],
  },
  {
    id: "macbook-pro-16-m5-max", cat: "mac", title: "MacBook Pro 16,3″ M5 Max", kind3d: "macbook",
    tagline: "18-ядерный CPU, 40-ядерный GPU, 48 ГБ, SSD 2 ТБ.",
    colors: [
      { key: "space-black", name: "Чёрный космос", hex: "#2b2c30", img: "product/5d/e9/5de993fc1da06daee551ba07c66b2b42/261117080027739495" },
      { key: "silver", name: "Серебристый", hex: "#e3e4e6", img: "product/3a/7f/3a7f33a6f8cb259b83fdfc2545d50274/261117080025846745" },
    ],
    configs: [{ key: "48-2tb", label: "48 ГБ · 2 ТБ", price: 82099000 }],
  },
  {
    id: "macbook-air-13-m5", cat: "mac", title: "MacBook Air 13,6″ M5", kind3d: "macbook",
    tagline: "Лёгкий ноутбук на M5 в трёх цветах.",
    colors: [
      { key: "sky-blue", name: "Небесно-голубой", hex: "#c6d6e3", img: "product/40/39/4039bf1da78dfc7a1711d4734959da4f/260304170012335507" },
      { key: "silver", name: "Серебристый", hex: "#e3e4e5", img: "product/99/5b/995be9e24751b969450a8b60e2578829/260304170026730879" },
      { key: "midnight", name: "Тёмная ночь", hex: "#2e3642", img: "product/22/db/22db394fdb956aef60ce3127f7e4e194/260304170022455792" },
    ],
    configLabel: "Конфигурация",
    configs: [
      { key: "16-512", label: "16 ГБ · 512 ГБ", price: 19899000 },
      { key: "16-1tb", label: "16 ГБ · 1 ТБ", price: 24499000 },
      { key: "24-1tb", label: "24 ГБ · 1 ТБ", price: 27499000 },
    ],
  },

  /* ---------------- iPad ---------------- */
  {
    id: "ipad-air-13-m4", cat: "ipad", title: "iPad Air 13″ M4", kind3d: "ipad", flagship: true,
    tagline: "Большой iPad Air на M4, Wi-Fi.",
    colors: [
      { key: "space-gray", name: "Серый космос", hex: "#6c6e73", img: "product/86/86/868664f9d715eae4ad81a93428026da3/260303190022769545" },
      { key: "starlight", name: "Сияющая звезда", hex: "#ebe2d3", img: "product/2a/90/2a9067a6d4194abdcb43f27278c8374e/260303190022254243" },
      { key: "blue", name: "Синий", hex: "#a8bed6", img: "product/95/a5/95a5c1558597618243f81678cff00526/260303190015605673" },
      { key: "purple", name: "Фиолетовый", hex: "#c8bedc", img: "product/a1/94/a194b874a0098da5e31e076f1c2fa2d3/260303190018121936" },
    ],
    configLabel: "Память",
    configs: [
      { key: "128", label: "128 ГБ", price: 11999000, old: 15199000 },
      { key: "256", label: "256 ГБ", price: 16699000 },
      { key: "512", label: "512 ГБ", price: 19799000 },
    ],
  },
  {
    id: "ipad-air-11-m4", cat: "ipad", title: "iPad Air 11″ M4", kind3d: "ipad",
    tagline: "Компактный iPad Air на M4, Wi-Fi.",
    colors: [
      { key: "space-gray", name: "Серый космос", hex: "#6c6e73", img: "product/1a/cc/1acc4fddfad8f894b0ff6a74b7f80688/260303170017477142" },
      { key: "starlight", name: "Сияющая звезда", hex: "#ebe2d3", img: "product/9e/dd/9eddbf1b0c993366fb667db0093efa98/260303170023235129" },
      { key: "blue", name: "Синий", hex: "#a8bed6", img: "product/40/85/408598a8d61712a18cf6ee4b368d68b1/260303170012863037" },
    ],
    configLabel: "Память",
    configs: [{ key: "128", label: "128 ГБ", price: 9199000, old: 11899000 }],
  },
  {
    id: "ipad-mini-a20-pro", cat: "ipad", title: "iPad mini A20 Pro", kind3d: "ipad", opaque: true,
    tagline: "Маленький iPad на чипе A20 Pro. Цвет уточняйте при заказе.",
    colors: [{ key: "family", name: "Цвет уточняется", hex: "#b9b3c9", img: "category/4a/b0/4ab07ba01acd0b98f751197385067c04/ipad_mini_a20_pro_family_stripe" }],
    configs: [{ key: "base", label: "Базовая", price: 11099000 }],
  },

  /* ---------------- Watch ---------------- */
  {
    id: "apple-watch-s12", cat: "watch", title: "Apple Watch Series 12 GPS", kind3d: "watch",
    tagline: "Алюминиевый корпус 42 или 46 мм.",
    colors: [
      { key: "space-gray", name: "Серый космос", hex: "#5c5e62", img: {
        42: "product/6a/9d/6a9dc2a3031690bf47b02e968397346a/260914140011272889",
        46: "product/7f/b0/7fb0f4ff7949388343029e1f655c478f/260914140016717332" } },
      { key: "dark-bronze", name: "Dark Bronze", hex: "#6b4f3a", img: {
        42: "product/7f/1a/7f1a3f80c773528f70f92b6cb6dd4d9d/260914140014098288",
        46: "product/2f/f7/2ff7143b6c4fc6cb14a7b004fbdadbde/260914140014997959" } },
      { key: "light-gold", name: "Light Gold", hex: "#e2cea6", img: {
        42: "product/ba/32/ba32840656979bc7fc1152dd13f8bef4/260914140017615582",
        46: "product/77/aa/77aafc0d80222a79fb4b37b3a841671a/260914140012323071" } },
      { key: "black", name: "Чёрный", hex: "#232325", img: {
        42: "product/05/c4/05c43beda32b49858c3fe5e76e22bca8/260914140009243824",
        46: "product/aa/ad/aaadc0ee4db9851cf8c997d1b5c399ac/260914140013133997" } },
    ],
    configLabel: "Размер корпуса",
    configs: [
      { key: "42", label: "42 мм", price: 6779000 },
      { key: "46", label: "46 мм", price: 7609000 },
    ],
  },

  /* ---------------- AirPods ---------------- */
  {
    id: "airpods-max-2", cat: "airpods", title: "AirPods Max 2", kind3d: "headphones", flagship: true,
    tagline: "Пять цветов. Оранжевый и фиолетовый — со скидкой.",
    colors: [
      { key: "starlight", name: "Сияющая звезда", hex: "#e8e0d1", img: "product/20/bf/20bf66d31e987026f4fa15ae27040257/260317150011629696" },
      { key: "blue", name: "Синий", hex: "#9db4cd", img: "product/d7/4c/d74c2626e6c1935be8a07aa7a2b1893c/260317150014868397" },
      { key: "midnight", name: "Тёмная ночь", hex: "#2f3540", img: "product/e0/b1/e0b1dad660673d0a5c4f500d8e28d782/260317150014398046" },
      { key: "orange", name: "Оранжевый", hex: "#ee9c5f", img: "product/f6/77/f677b51525fae11aab4c11e6bf7ea3a5/260317150016860604", price: 8299000, old: 8899000 },
      { key: "purple", name: "Фиолетовый", hex: "#b4a5d2", img: "product/35/56/3556f145aa2085467a9be4713d0b7e43/260317150017742421", price: 8299000, old: 8899000 },
    ],
    configs: [{ key: "base", label: "Стандарт", price: 8599000 }],
  },
  {
    id: "airpods-pro-3", cat: "airpods", title: "AirPods Pro 3", kind3d: "airpods",
    tagline: "Флагманские вкладыши Apple.",
    colors: [{ key: "white", name: "Белый", hex: "#f4f4f2", img: "product/77/b2/77b2b078ccedce46f18e0514e7476d28/250910160020664746" }],
    configs: [{ key: "base", label: "Стандарт", price: 3899000 }],
  },
  {
    id: "airpods-5", cat: "airpods", title: "AirPods 5", kind3d: "airpods",
    tagline: "Два варианта футляра.",
    colors: [{ key: "white", name: "Белый", hex: "#f4f4f2", img: {
      std: "product/45/d8/45d80527b4e9abe50fd29c1d8265e16f/260910160026114051",
      wl: "product/4e/06/4e060feb5d087c6b1b5b1bbefc52028f/260910160013655533" } }],
    configLabel: "Футляр",
    configs: [
      { key: "std", label: "Обычный", price: 1999000 },
      { key: "wl", label: "Беспроводной", price: 2329000 },
    ],
  },

  /* ---------------- Умный дом и звук ---------------- */
  {
    id: "yandex-station-max", cat: "home", title: "Яндекс Станция Макс", kind3d: "speaker",
    tagline: "Умная колонка с Алисой.",
    colors: [
      { key: "beige", name: "Бежевый", hex: "#d8c9b1", img: "product/6e/d7/6ed7ee46234bb9914bc3cdc703f0f903/231101110014798619", price: 4595000, old: 5900000 },
      { key: "graphite", name: "Графит", hex: "#3b3d40", img: "product/49/f1/49f1af971549a9a19b9c79406b90fd40/231101110011964103", price: null },
    ],
    configs: [{ key: "base", label: "Стандарт", price: 4595000 }],
  },
  {
    id: "yandex-station-duo-max", cat: "home", title: "Яндекс Станция Дуо Макс", kind3d: "speaker",
    tagline: "Колонка с экраном и Алисой.",
    colors: [
      { key: "green", name: "Зелёный", hex: "#506c56", img: "product/a1/4a/a14a51b6755dcf9ff7be14deb4980d98/260216145459687671" },
      { key: "black", name: "Чёрный", hex: "#232427", img: "product/7c/82/7c821468761126ef546366ca139ec073/241216170017710478" },
    ],
    configs: [{ key: "base", label: "Стандарт", price: 7550000 }],
  },
  {
    id: "yandex-station-midi", cat: "home", title: "Яндекс Станция Миди", kind3d: "speaker",
    tagline: "Средняя колонка с Алисой.",
    colors: [
      { key: "emerald", name: "Изумруд", hex: "#1f6f5c", img: "product/92/5d/925d6b91668a58debba64bb7d88b8a4c/231123170013248037" },
      { key: "orange", name: "Оранжевый", hex: "#ee7a36", img: "product/ff/2c/ff2ca3a94cf5e7c71298adf1f5f22e59/241216170012508473" },
    ],
    configs: [{ key: "base", label: "Стандарт", price: 2195000, old: 2540000 }],
  },
  {
    id: "yandex-station-mini-3", cat: "home", title: "Яндекс Станция Мини 3", kind3d: "speaker",
    tagline: "Компактная колонка с Алисой.",
    colors: [
      { key: "turquoise", name: "Бирюзовый", hex: "#3db4ad", img: "product/78/09/7809112a2ceab804d8d0f1483a7ba90b/250812100011378770" },
      { key: "gray", name: "Серый", hex: "#8a8d91", img: "product/d3/1f/d31f9e895d577bca823469e91ff4e040/250204110010715317" },
    ],
    configs: [{ key: "base", label: "Стандарт", price: 1365000, old: 1650000 }],
  },
  {
    id: "klipsch-miami", cat: "home", title: "Klipsch Miami Partybox", kind3d: "speaker",
    tagline: "Большая колонка для вечеринок.",
    colors: [{ key: "base", name: "Основной", hex: "#2a2a2c", img: "product/74/c8/74c80be13f270b6b2e2ec6845e3ae2e0/260414112501023562" }],
    configs: [{ key: "base", label: "Стандарт", price: 7159000 }],
  },
  {
    id: "klipsch-detroit", cat: "home", title: "Klipsch Detroit", kind3d: "speaker",
    tagline: "Портативная колонка Klipsch.",
    colors: [{ key: "base", name: "Основной", hex: "#2a2a2c", img: "product/38/7f/387ff07b8de44b362d2aa47c8ef572f8/250613160012362773" }],
    configs: [{ key: "base", label: "Стандарт", price: 3669000 }],
  },
  {
    id: "klipsch-nashville", cat: "home", title: "Klipsch Nashville", kind3d: "speaker",
    tagline: "Компактная колонка Klipsch.",
    colors: [{ key: "base", name: "Основной", hex: "#2a2a2c", img: "product/b2/31/b23166856f2a8c48ba4c8af0f667fe27/250613160016127561" }],
    configs: [{ key: "base", label: "Стандарт", price: 1579000 }],
  },

  /* ---------------- Зарядка ---------------- */
  {
    id: "belkin-qi2-25w", cat: "acc", title: "Belkin беспроводная зарядка 25 Вт", kind3d: null,
    tagline: "Цена зависит от цвета.",
    colors: [
      { key: "white", name: "Белый", hex: "#f3f3f1", img: "product/62/0a/620a354f2e56501917abd5d496d1bbe0/251204110011181263", price: 620000, old: 1329900 },
      { key: "black", name: "Чёрный", hex: "#232325", img: "product/6c/95/6c95f7075b932fc3b67ce944ba1c48c6/251204110010939372", price: 620000 },
      { key: "sand", name: "Песочный", hex: "#d8c7a7", img: "product/90/68/9068d190c4236d458d9bff5b13e6f702/251204110011358279", price: 2029900 },
    ],
    configs: [{ key: "base", label: "Стандарт", price: 620000 }],
  },
  {
    id: "satechi-25w", cat: "acc", title: "Satechi беспроводная зарядка 25 Вт", kind3d: null,
    tagline: "Беспроводная зарядка 25 Вт.",
    colors: [{ key: "black", name: "Чёрный", hex: "#232325", img: "product/06/dd/06dd4f446741d332140a4769a73769b6/260520160011905976" }],
    configs: [{ key: "base", label: "Стандарт", price: 1400000 }],
  },
  {
    id: "apple-wireless-charger", cat: "acc", title: "Apple беспроводная зарядка", kind3d: null,
    tagline: "Оригинальная зарядка Apple.",
    colors: [{ key: "white", name: "Белый", hex: "#f3f3f1", img: "product/aa/76/aa762b7b068de9c031d31667220610a5/250710160011892946" }],
    configs: [{ key: "base", label: "Стандарт", price: 399000 }],
  },
];

/* ---------- помощники над данными ---------- */
export const byId = (id) => PRODUCTS.find((p) => p.id === id);
export const colorOf = (p, key) => p.colors.find((c) => c.key === key) || p.colors[0];
export const configOf = (p, key) => p.configs.find((c) => c.key === key) || p.configs[0];

/** Путь к фото с учётом цвета и конфигурации. */
export function photoPath(p, color, config) {
  const c = typeof color === "string" ? colorOf(p, color) : color;
  if (typeof c.img === "string") return c.img;
  const cfg = config ? (typeof config === "string" ? configOf(p, config) : config) : p.configs[0];
  return c.img[cfg.key] || Object.values(c.img)[0];
}

/** Цена: у цвета есть приоритет над конфигурацией. null — цена по запросу. */
export function priceOf(p, color, config) {
  const c = typeof color === "string" ? colorOf(p, color) : color;
  const cfg = config ? (typeof config === "string" ? configOf(p, config) : config) : p.configs[0];
  if (c && "price" in c) return { price: c.price, old: c.old ?? null };
  return { price: cfg.price, old: cfg.old ?? null };
}

/** Минимальная цена товара — для сортировки и «от … сум». */
export function minPrice(p) {
  const all = [];
  for (const c of p.colors) for (const cfg of p.configs) {
    const { price } = priceOf(p, c, cfg); if (price != null) all.push(price);
  }
  return Math.min(...all);
}
export const hasSale = (p) => p.colors.some((c) => c.old) || p.configs.some((c) => c.old);

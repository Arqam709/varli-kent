import { roomCopy } from './roomDesign.js'

// Keep the editor's order, including untagged work in every style.
export function interiorGallery(images, style) {
  if (!Array.isArray(images)) return []
  return images.filter(item => item?.visible !== false && typeof item?.url === 'string'
    && item.url.trim() && (!style || !item.style || item.style === style))
}

// Two materials can share a colour. Match the actual option, or its stable
// catalogue id when the visitor changes language.
export function chosenFinish(items, previous, fallback = 0) {
  if (previous?.custom) return customFinish(previous.color) || items[fallback] || items[0]
  return items.find(item => item === previous || (item.id && item.id === previous?.id)) || items[fallback] || items[0]
}

// These are ordinary, editable lines in the existing contact message.
// Do not send extra fields, colours or tracking data to the contact API.
export function interiorMessage(copy, greeting, style, wall, floor) {
  const lines = [style, wall && copy.wallLabel + ' · ' + wall, floor && copy.floorLabel + ' · ' + floor]
  return [greeting, '', copy.selections, ...lines.filter(Boolean)].join('\n')
}

export function customFinish(value) {
  if (typeof value !== 'string' || !/^#?[a-f\d]{6}$/i.test(value.trim())) return null
  const color = '#' + value.trim().replace('#', '').toUpperCase()
  return { custom: true, color, label: color }
}

export function renovationMessage(copy, greeting, material, wall, floor, light, upper) {
  return [greeting, '', copy.h1,
    ...(upper ? [copy.upperLabel + ' · ' + upper] : []),
    copy.materialLabel + ' · ' + material,
    copy.wallLabel + ' · ' + wall,
    copy.floorLabel + ' · ' + floor,
    copy.lightingLabel + ' · ' + light,
  ].join('\n')
}

// Scroll by one card. At an edge wrap to the other end. Measure actual
// offsets so that the rail also works with RTL layouts and mobile sizing.
export function moveStyleRail(rail, step) {
  if (!rail || rail.children.length < 2) return
  const delta = rail.children[1].offsetLeft - rail.children[0].offsetLeft
  if (!delta) return
  const extent = rail.scrollWidth - rail.clientWidth
  const position = Math.abs(rail.scrollLeft)
  const dest = step > 0 && position >= extent - 2 ? 0
    : step < 0 && position <= 2 ? extent : position + step * Math.abs(delta)
  rail.scrollTo({
    left: Math.sign(delta) * Math.max(0, Math.min(extent, dest)),
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  })
}

// The six additional rooms occupy styleMore.webp, left to right. Original
// style IDs remain stable because the CMS can tag works with those IDs.
const studioRoomIds = ['japandi', 'midcentury', 'industrial', 'mediterranean', 'neoclassical', 'bohemian']
// Upper and lower doors use the same CMS materials with separate selections.
const cabinetLabels = {
  tr: ['Üst dolaplar', 'Alt dolaplar', 'Doğal meşe'],
  en: ['Upper cabinets', 'Base cabinets', 'Natural oak'],
  ar: ['الخزائن العلوية', 'الخزائن السفلية', 'بلوط طبيعي'],
  de: ['Oberschränke', 'Unterschränke', 'Eiche natur'],
  ru: ['Верхние шкафы', 'Нижние шкафы', 'Натуральный дуб'],
  ur: ['اوپر کی الماریاں', 'نیچے کی الماریاں', 'قدرتی بلوط'],
  es: ['Armarios altos', 'Armarios bajos', 'Roble natural'],
  zh: ['吊柜', '地柜', '天然橡木'],
  ja: ['吊り戸棚', '下部収納', 'ナチュラルオーク'],
}

const studioTexts = {
  tr: {
    styleCount: '10 farklı tarz',
    customLabel: 'Kendi renginizi seçin',
    hint: 'Beğendiğiniz tarzı seçin, teklif talebinize ekleyelim.',
    kitchen: 'Mutfak yenileme',
    rooms: [
      ['Japandi', 'Doğal ahşap · Keten · Kâğıt'],
      ['Mid-century modern', 'Ceviz · Deri · Hardal sarısı'],
      ['Endüstriyel', 'Tuğla · Çelik · Beton'],
      ['Akdeniz', 'Kireç sıva · Pişmiş toprak · Zeytin'],
      ['Neoklasik', 'Mermer · Silme · Kristal'],
      ['Bohem', 'Hasır · Renkli kilimler · Bitkiler'],
    ],
    interior: [
      ['Renkli 2D ve 3D kat planları', 'Odaların ölçülerini, mobilyaların yerini ve geçiş alanlarını tek bakışta görebileceğiniz renkli planlar hazırlıyoruz.'],
      ['3D iç mekân görselleştirme', 'Malzemelerin ve aydınlatmanın mekânı nasıl değiştirdiğini uygulamadan önce farklı açılardan karşılaştırın.'],
      ['3D dış cephe görselleştirme', 'Cephe kaplamalarını, renkleri ve mimari detayları gündüz ve gece görselleriyle birlikte değerlendirin.'],
      ['Konut ve ticari mekân danışmanlığı', 'Eviniz, ofisiniz veya mağazanız için yerleşim, renk ve malzeme kararlarını bütçenize göre birlikte alıyoruz.'],
    ],
    renovation: [
      ['Mutfak ve banyo', 'Dolap, tezgâh, seramik ve armatürleri mekânın ölçülerine ve mevcut tesisata göre seçip uyguluyoruz.'],
      ['Salon ve yatak odası', 'Parkeden duvar rengine, aydınlatmadan gömme dolaba kadar odanın her detayını kullanımınıza göre yeniliyoruz.'],
      ['İş yeri ve ticari mekânlar', 'Mağaza, kafe ve ofis tadilatını müşteri akışına, çalışma düzeninize ve açılış takviminize göre planlıyoruz.'],
      ['Anahtar teslim tadilat', 'Eviniz veya iş yeriniz için söküm, malzeme temini, uygulama ve son kontrolleri tek ekip olarak yönetiyoruz.'],
    ],
  },
  en: {
    styleCount: '10 interior styles',
    customLabel: 'Choose your own colour',
    hint: 'Choose a style to include in your quote request.',
    kitchen: 'Kitchen renovation',
    rooms: [
      ['Japandi', 'Natural wood · Linen · Paper'],
      ['Mid-century modern', 'Walnut · Leather · Mustard'],
      ['Industrial', 'Brick · Steel · Concrete'],
      ['Mediterranean', 'Lime plaster · Terracotta · Olive'],
      ['Neoclassical', 'Marble · Mouldings · Crystal'],
      ['Bohemian', 'Rattan · Woven rugs · Greenery'],
    ],
    interior: [
      ['Colour 2D and 3D floor plans', 'See room sizes, furniture layouts and circulation at a glance.'],
      ['3D interior renders', 'Compare materials and lighting from different angles before work starts.'],
      ['3D exterior renders', 'Explore façade colours, cladding and architectural details in daylight and at night.'],
      ['Home and commercial design advice', 'We plan the layout, colours and materials for your home or business around your needs and budget.'],
    ],
    renovation: [
      ['Kitchens and bathrooms', 'We fit cabinets, worktops, tiles and fixtures around the dimensions and connections in your space.'],
      ['Living rooms and bedrooms', 'We coordinate flooring, paint, lighting and built-in storage to suit each room.'],
      ['Commercial spaces', 'We plan shop, café and office renovations around customer flow and your opening date.'],
      ['Turnkey renovation', 'For homes and businesses, one team manages every stage from strip-out and procurement to fitting and final checks.'],
    ],
  },
  de: {
    styleCount: '10 Einrichtungsstile',
    customLabel: 'Eigene Farbe wählen',
    hint: 'Wählen Sie einen Stil für Ihre Angebotsanfrage.',
    kitchen: 'Küchenrenovierung',
    rooms: [
      ['Japandi', 'Naturholz · Leinen · Papier'],
      ['Mid-Century Modern', 'Nussbaum · Leder · Senfgelb'],
      ['Industriell', 'Backstein · Stahl · Beton'],
      ['Mediterran', 'Kalkputz · Terrakotta · Olivgrün'],
      ['Neoklassisch', 'Marmor · Stuck · Kristall'],
      ['Boho', 'Rattan · Kelims · Pflanzen'],
    ],
    interior: [
      ['Farbige 2D- und 3D-Grundrisse', 'Raummaße, Möbel und Laufwege lassen sich auf einen Blick erfassen.'],
      ['3D-Innenansichten', 'Vergleichen Sie Materialien und Licht aus verschiedenen Blickwinkeln, bevor die Arbeiten beginnen.'],
      ['3D-Außenansichten', 'Sehen Sie sich Fassadenfarben, Bekleidungen und Details bei Tageslicht und bei Nacht an.'],
      ['Wohn- und Gewerbeberatung', 'Wir stimmen Raumaufteilung, Farben und Materialien auf Ihre Nutzung und Ihr Budget ab.'],
    ],
    renovation: [
      ['Küche und Bad', 'Wir passen Schränke, Arbeitsplatten, Fliesen und Armaturen an die Maße und Anschlüsse vor Ort an.'],
      ['Wohn- und Schlafzimmer', 'Böden, Wandfarben, Beleuchtung und Einbauschränke werden auf die Nutzung jedes Raums abgestimmt.'],
      ['Gewerberäume', 'Bei Läden, Cafés und Büros berücksichtigen wir Kundenwege und den geplanten Eröffnungstermin.'],
      ['Schlüsselfertige Renovierung', 'Für private und gewerbliche Räume koordinieren wir Rückbau, Materialbeschaffung, Ausbau und Abnahme.'],
    ],
  },
  ar: {
    styleCount: '١٠ أنماط للتصميم الداخلي',
    customLabel: 'اختر لونك الخاص',
    hint: 'اختر النمط الذي يعجبك لإضافته إلى طلب عرض السعر.',
    kitchen: 'تجديد المطبخ',
    rooms: [
      ['جاباندي', 'خشب طبيعي · كتان · ورق'],
      ['منتصف القرن الحديث', 'جوز · جلد · أصفر خردلي'],
      ['صناعي', 'طوب · فولاذ · خرسانة'],
      ['متوسطي', 'جص كلسي · فخار · زيتوني'],
      ['كلاسيكي جديد', 'رخام · زخارف · كريستال'],
      ['بوهيمي', 'خوص · سجاد منسوج · نباتات'],
    ],
    interior: [
      ['مخططات ملوّنة ثنائية وثلاثية الأبعاد', 'توضح المخططات أبعاد الغرف ومواقع الأثاث ومسارات الحركة بنظرة واحدة.'],
      ['تصوّر داخلي ثلاثي الأبعاد', 'قارن المواد والإضاءة من زوايا مختلفة قبل بدء التنفيذ.'],
      ['تصوّر خارجي ثلاثي الأبعاد', 'شاهد ألوان الواجهات وكسوتها وتفاصيلها المعمارية في النهار والليل.'],
      ['استشارات للمنازل والمساحات التجارية', 'نختار معك التوزيع والألوان والمواد المناسبة لاستخدامك وميزانيتك.'],
    ],
    renovation: [
      ['المطابخ والحمامات', 'نركّب الخزائن وأسطح العمل والبلاط والتجهيزات وفق المقاسات والتوصيلات القائمة.'],
      ['غرف المعيشة والنوم', 'ننسّق الأرضيات والدهان والإضاءة والخزائن المدمجة وفق استخدام كل غرفة.'],
      ['المساحات التجارية', 'نخطط لتجديد المتاجر والمقاهي والمكاتب مع مراعاة حركة الزبائن وموعد الافتتاح.'],
      ['تجديد متكامل وتسليم جاهز', 'نتولى أعمال المنازل والمحال من الفك والتوريد إلى التنفيذ والفحص النهائي والتسليم.'],
    ],
  },
  ru: {
    styleCount: '10 стилей интерьера',
    customLabel: 'Выбрать свой цвет',
    hint: 'Выберите стиль, чтобы добавить его к запросу сметы.',
    kitchen: 'Ремонт кухни',
    rooms: [
      ['Джапанди', 'Дерево · Лён · Бумага'],
      ['Модерн середины века', 'Орех · Кожа · Горчичный цвет'],
      ['Лофт', 'Кирпич · Сталь · Бетон'],
      ['Средиземноморский', 'Известь · Терракота · Олива'],
      ['Неоклассика', 'Мрамор · Лепнина · Хрусталь'],
      ['Бохо', 'Ротанг · Килимы · Растения'],
    ],
    interior: [
      ['Цветные планы в 2D и 3D', 'На плане видны размеры комнат, расстановка мебели и ширина проходов.'],
      ['3D-визуализация интерьера', 'Сравните материалы и освещение с разных ракурсов до начала работ.'],
      ['3D-визуализация фасада', 'Оцените отделку фасада, цвет и архитектурные детали днём и вечером.'],
      ['Дизайн жилья и коммерческих помещений', 'Поможем выбрать планировку, цвета и материалы с учётом ваших задач и бюджета.'],
    ],
    renovation: [
      ['Кухни и ванные', 'Подбираем и устанавливаем шкафы, столешницы, плитку и сантехнику с учётом размеров и коммуникаций.'],
      ['Гостиные и спальни', 'Обновляем пол, стены, освещение и встроенную мебель с учётом назначения комнаты.'],
      ['Коммерческие помещения', 'При ремонте магазинов, кафе и офисов учитываем маршруты посетителей и сроки открытия.'],
      ['Ремонт под ключ', 'В жилье и коммерческих помещениях ведём все работы от демонтажа и закупок до отделки и сдачи.'],
    ],
  },
  // Legacy Urdu pages already have translated services and palettes.
  ur: {
    styleCount: 'اندرونی ڈیزائن کے ۱۰ انداز',
    customLabel: 'اپنا رنگ منتخب کریں',
    hint: 'اپنی پسند کا انداز منتخب کریں تاکہ ہم اسے تخمینے کی درخواست میں شامل کر سکیں۔',
    kitchen: 'باورچی خانے کی تزئین و آرائش',
    rooms: [
      ['جاپانڈی', 'قدرتی لکڑی · لینن · کاغذ'],
      ['وسط صدی کا جدید انداز', 'اخروٹ کی لکڑی · چمڑا · سرسوں کا رنگ'],
      ['صنعتی', 'اینٹ · اسٹیل · کنکریٹ'],
      ['بحیرۂ روم کا انداز', 'چونے کا پلستر · پکی مٹی · زیتونی سبز'],
      ['نو کلاسیکی', 'سنگِ مرمر · آرائشی پٹیاں · کرسٹل'],
      ['بوہیمین', 'بید · رنگین قالین · پودے'],
    ],
  },
  es: {
    styleCount: '10 estilos de interior',
    customLabel: 'Elige tu propio color',
    rooms: [
      ['Japandi', 'Madera natural · Lino · Papel'],
      ['Moderno de mediados de siglo', 'Nogal · Cuero · Mostaza'],
      ['Industrial', 'Ladrillo · Acero · Hormigón'],
      ['Mediterráneo', 'Cal · Terracota · Verde oliva'],
      ['Neoclásico', 'Mármol · Molduras · Cristal'],
      ['Bohemio', 'Ratán · Kilims · Plantas'],
    ],
  },
  zh: {
    styleCount: '10 种设计风格',
    customLabel: '自选颜色',
    rooms: [
      ['日式北欧风', '原木 · 亚麻 · 和纸'],
      ['中古现代风', '胡桃木 · 皮革 · 芥末黄'],
      ['工业风', '红砖 · 钢材 · 混凝土'],
      ['地中海风', '石灰墙 · 赤陶 · 橄榄绿'],
      ['新古典风', '大理石 · 石膏线 · 水晶'],
      ['波西米亚风', '藤编 · 编织地毯 · 绿植'],
    ],
  },
  ja: {
    styleCount: '10のインテリアスタイル',
    customLabel: 'お好みの色を選ぶ',
    rooms: [
      ['ジャパンディ', '無垢材 · リネン · 和紙'],
      ['ミッドセンチュリー', 'ウォールナット · 革 · マスタード'],
      ['インダストリアル', 'レンガ · スチール · コンクリート'],
      ['地中海風', '漆喰 · テラコッタ · オリーブ'],
      ['ネオクラシック', '大理石 · モールディング · クリスタル'],
      ['ボヘミアン', 'ラタン · キリム · 観葉植物'],
    ],
  },
}

export function studioPage(page, language, key) {
  const copy = studioTexts[language] || studioTexts.en
  const services = copy[key]?.map(([title, desc], index) => ({ num: '0' + (index + 1), title, desc })) || page.services
  const rooms = roomCopy(language)
  const [upperLabel, materialLabel, oakLabel] = cabinetLabels[language] || cabinetLabels.en
  const result = { ...page, services, customLabel: copy.customLabel, rooms, upperLabel, materialLabel, oakLabel }
  if (key === 'renovation') {
    result.studioDesc = rooms.intro
    result.transformLabel = copy.kitchen || page.transformLabel
  } else {
    result.finishesHeading = rooms.title
    result.previewLabel = rooms.preview
    result.styleCount = copy.styleCount
    result.stylesFilterHint = copy.hint || page.stylesFilterHint
    result.styles = { ...page.styles }
    copy.rooms.forEach(([label, materials], i) => {
      result.styles[studioRoomIds[i]] = { label, materials }
    })
  }
  return result
}

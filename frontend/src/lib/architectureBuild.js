// Each diagram stage has its own caption. These stages describe the sequence
// of work, independently of the optional published project's completion data.
const guide = {
  tr: {
    metrics: ['Tamamlanan proje', 'Projelerde çizilen alan', 'Yıllık deneyim', 'Müşteri memnuniyeti'],
    scope: [
      ['Arsa ve imar incelemesi', 'Parselin ölçülerini, eğimini ve imar koşullarını inceleyerek yapı için olası yerleşimleri çıkarıyoruz.'],
      ['Kat planları', 'Gün ışığı, oda yerleşimi ve net kullanım alanını farklı planlar üzerinde karşılaştırıyoruz.'],
      ['Cephe tasarımı', 'Pencere oranları, malzemeler ve renkler değiştiğinde binanızın nasıl görüneceğini gösteriyoruz.'],
      ['Ruhsat projesi', 'Seçtiğiniz tasarımın plan, kesit ve görünüşlerini ruhsat başvurusu için hazırlıyoruz.'],
    ],
    intro: 'Bir yapının nasıl şekillendiğini görmek için aşamaları seçin veya sürgüyü hareket ettirin.',
    steps: [
      ['Hafriyat', 'Yapının konumu ve kotları belirlenir. Kazı yapılır, çıkan malzeme sahadan taşınır.'],
      ['Temel betonu', 'Temel hazırlığı, yalıtım ve donatı kontrollerinin ardından beton dökülür.'],
      ['Taşıyıcı sistem', 'Kolonlar, perdeler, kirişler ve döşemeler kat kat yükselir.'],
      ['Duvarlar', 'İç bölmeler ve dış duvarlarla odalar, pencere ve kapı açıklıkları şekillenir.'],
      ['Çatı ve yalıtım', 'Çatı kaplaması, su yalıtımı ve yağmur suyu tahliyesi tamamlanır.'],
      ['Tesisat ve cephe', 'Mekanik ve elektrik hatları, doğramalar ve cephe kaplamaları uygulanır.'],
      ['İnce işler', 'Zeminler, boya, sabit mobilyalar ve aydınlatmalarla mekânlar kullanıma hazırlanır.'],
      ['Peyzaj ve teslim', 'Bahçe ve yürüyüş yolları düzenlenir. Son kontroller yapılır, eksikler giderilir.'],
    ],
  },
  en: {
    metrics: ['Completed projects', 'Designed floor area', 'Years of experience', 'Client satisfaction'],
    scope: [
      ['Site and planning review', 'We compare the plot dimensions, slope and planning rules to identify feasible layouts.'],
      ['Floor plans', 'We compare daylight, circulation and usable floor space across different layouts.'],
      ['Façade design', 'See how the window proportions, materials and colours change the look of your building.'],
      ['Permit drawings', 'We develop your chosen design into plans, sections and elevations for the permit application.'],
    ],
    intro: 'Select a stage or move the slider to see how a building takes shape.',
    steps: [
      ['Excavation', 'The team sets out the site, excavates the footprint and removes spoil.'],
      ['Foundations', 'After the base, waterproofing and reinforcement checks, the foundation concrete is poured.'],
      ['Structural frame', 'Columns, shear walls, beams and slabs rise floor by floor.'],
      ['Walls', 'Partitions and external walls define rooms, windows and door openings.'],
      ['Roof and insulation', 'Roofing, waterproofing and rainwater drainage complete the roof.'],
      ['Services and façade', 'The team installs utility lines, windows and exterior cladding.'],
      ['Interior finishes', 'Flooring, paint, lighting and built-in furniture bring each space together.'],
      ['Landscape and handover', 'Garden paths and planting are completed, then final checks and corrections follow.'],
    ],
  },
  de: {
    metrics: ['Abgeschlossene Projekte', 'Geplante Fläche', 'Jahre Erfahrung', 'Kundenzufriedenheit'],
    scope: [
      ['Grundstück und Baurecht', 'Aus Maßen, Gefälle und Bauvorgaben leiten wir mögliche Gebäudeanordnungen ab.'],
      ['Grundrisse', 'Wir vergleichen Tageslicht, Raumaufteilung und Nutzfläche verschiedener Grundrisse.'],
      ['Fassadengestaltung', 'Sehen Sie, wie Fensterformate, Materialien und Farben das Gebäude prägen.'],
      ['Genehmigungsplanung', 'Für den Bauantrag erstellen wir Grundrisse, Schnitte und Ansichten Ihres Entwurfs.'],
    ],
    intro: 'Wählen Sie einen Schritt oder bewegen Sie den Regler, um die Bauphasen zu sehen.',
    steps: [
      ['Aushub', 'Die Lage wird abgesteckt, die Baugrube ausgehoben und das Erdreich abtransportiert.'],
      ['Fundament', 'Nach Prüfung von Untergrund, Abdichtung und Bewehrung wird das Fundament betoniert.'],
      ['Tragwerk', 'Stützen, Wände, Träger und Decken entstehen Geschoss für Geschoss.'],
      ['Mauerwerk', 'Außenwände und Trennwände nehmen mit ihren Fenster- und Türöffnungen Form an.'],
      ['Dach und Dämmung', 'Dacheindeckung, Abdichtung und Entwässerung werden ausgeführt.'],
      ['Technik und Fassade', 'Leitungen, Fenster und Fassadenbekleidungen werden eingebaut.'],
      ['Innenausbau', 'Die Räume erhalten Böden, Anstriche, Einbaumöbel und Beleuchtung.'],
      ['Außenanlagen und Übergabe', 'Garten und Wege werden angelegt, letzte Mängel vor der Übergabe behoben.'],
    ],
  },
  ar: {
    metrics: ['مشاريع مكتملة', 'المساحة المصممة', 'سنوات الخبرة', 'رضا العملاء'],
    scope: [
      ['دراسة الأرض والتنظيم', 'ندرس أبعاد الأرض وانحدارها وضوابط البناء لتحديد خيارات توزيع المبنى.'],
      ['مخططات الطوابق', 'نقارن الإضاءة الطبيعية وتوزيع الغرف والمساحة الصافية بين المخططات.'],
      ['تصميم الواجهات', 'نعرض أثر أحجام النوافذ والمواد والألوان في مظهر المبنى.'],
      ['مخططات الترخيص', 'نُعدّ المساقط والمقاطع والواجهات اللازمة لطلب ترخيص التصميم المختار.'],
    ],
    intro: 'اختر مرحلة أو حرّك المؤشر لتشاهد كيف يتشكل المبنى.',
    steps: [
      ['الحفر', 'تحديد موقع المبنى ومناسيبه وحفر الموقع ونقل الأتربة.'],
      ['صب الأساسات', 'تُصب الخرسانة بعد التحقق من تجهيز القاعدة والعزل والتسليح.'],
      ['الهيكل الإنشائي', 'ترتفع الأعمدة والجدران الإنشائية والجسور والبلاطات طابقًا تلو الآخر.'],
      ['الجدران', 'تتحدد الغرف وفتحات النوافذ والأبواب مع بناء الجدران والقواطع.'],
      ['السطح والعزل', 'تُستكمل تغطية السطح وعزله وتصريف مياه الأمطار.'],
      ['التمديدات والواجهة', 'تُركّب التمديدات الكهربائية والميكانيكية والنوافذ وكسوة الواجهة.'],
      ['التشطيبات', 'تُنجز الأرضيات والدهانات والأثاث الثابت والإضاءة.'],
      ['التنسيق والتسليم', 'تُجهز الحديقة والممرات وتُعالج الملاحظات بعد الفحص النهائي.'],
    ],
  },
  ur: {
    metrics: ['مکمل منصوبے', 'ڈیزائن کیا گیا کل رقبہ', 'تجربے کے سال', 'صارفین کا اطمینان'],
    intro: 'عمارت کی تعمیر کے مراحل دیکھنے کے لیے کوئی مرحلہ منتخب کریں یا سلائیڈر کو حرکت دیں۔',
    steps: [
      ['کھدائی', 'عمارت کی جگہ اور سطح کی نشان دہی کے بعد کھدائی کی جاتی ہے اور مٹی ہٹا دی جاتی ہے۔'],
      ['بنیاد کی کنکریٹ', 'بنیاد کی تیاری، پانی سے بچاؤ کی تہہ اور سریے کی جانچ کے بعد کنکریٹ ڈالی جاتی ہے۔'],
      ['ساختی ڈھانچہ', 'ہر منزل پر ستون، بوجھ اٹھانے والی دیواریں، بیم اور سلیب تیار کیے جاتے ہیں۔'],
      ['دیواریں', 'اندرونی اور بیرونی دیواریں بناتے وقت دروازوں اور کھڑکیوں کے لیے جگہ چھوڑی جاتی ہے۔'],
      ['چھت اور موصلیت', 'چھت کی تکمیل کے ساتھ پانی کے رساؤ سے بچاؤ اور بارش کے پانی کی نکاسی کا انتظام کیا جاتا ہے۔'],
      ['تنصیبات اور بیرونی حصہ', 'پائپ، بجلی کی تاریں، کھڑکیاں اور بیرونی دیواروں کی پوشش لگائی جاتی ہے۔'],
      ['تکمیلی کام', 'فرش بچھایا جاتا ہے، رنگ و روغن کیا جاتا ہے اور الماریاں اور روشنیاں نصب کی جاتی ہیں۔'],
      ['باغ اور حوالگی', 'باغ اور راستے تیار کیے جاتے ہیں۔ آخری معائنے میں سامنے آنے والی خامیاں دور کی جاتی ہیں۔'],
    ],
  },
  ru: {
    metrics: ['Завершённых проектов', 'Площадь проектов', 'Лет опыта', 'Довольных клиентов'],
    scope: [
      ['Анализ участка', 'Сопоставляем размеры участка, уклон и условия застройки с вариантами размещения здания.'],
      ['Поэтажные планы', 'Сравниваем естественное освещение, расположение комнат и полезную площадь.'],
      ['Фасады', 'Показываем, как пропорции окон, материалы и цвет меняют облик здания.'],
      ['Чертежи для согласования', 'Готовим планы, разрезы и фасады для подачи заявления на разрешение строительства.'],
    ],
    intro: 'Выберите этап или передвиньте ползунок, чтобы увидеть, как строится здание.',
    steps: [
      ['Земляные работы', 'Размечают участок, разрабатывают котлован и вывозят грунт.'],
      ['Фундамент', 'После проверки основания, гидроизоляции и арматуры заливают бетон.'],
      ['Несущий каркас', 'Поэтажно возводят колонны, несущие стены, балки и перекрытия.'],
      ['Стены', 'Выкладывают стены и перегородки, формируют проёмы для окон и дверей.'],
      ['Кровля и изоляция', 'Устраивают кровлю, гидроизоляцию и водостоки.'],
      ['Инженерия и фасад', 'Прокладывают коммуникации, устанавливают окна и облицовывают фасад.'],
      ['Отделка', 'Укладывают полы, окрашивают стены, устанавливают мебель и светильники.'],
      ['Благоустройство и сдача', 'Озеленяют участок, оборудуют дорожки и устраняют замечания после осмотра.'],
    ],
  },
  es: {
    metrics: ['Proyectos terminados', 'Superficie proyectada', 'Años de experiencia', 'Satisfacción del cliente'],
    intro: 'Seleccione una etapa o mueva el control para ver cómo toma forma el edificio.',
    steps: [
      ['Excavación', 'Se replantea el edificio, se excava el terreno y se retira la tierra.'],
      ['Cimentación', 'Se vierte el hormigón tras revisar la base, el aislamiento y la armadura.'],
      ['Estructura', 'Pilares, vigas, muros y forjados avanzan planta por planta.'],
      ['Muros', 'Los muros y tabiques delimitan las estancias y los huecos de ventanas y puertas.'],
      ['Cubierta y aislamiento', 'Se completa la cubierta con impermeabilización y desagües.'],
      ['Instalaciones y fachada', 'Se instalan las redes de servicio, las ventanas y el revestimiento exterior.'],
      ['Acabados', 'Se completan suelos, pintura, mobiliario fijo e iluminación.'],
      ['Jardín y entrega', 'Se terminan los jardines y caminos y se subsanan las incidencias de la revisión final.'],
    ],
  },
  zh: {
    metrics: ['已完成项目', '设计总面积', '年设计经验', '客户满意度'],
    intro: '选择阶段或拖动滑块，查看建筑逐步成形的过程。',
    steps: [
      ['土方开挖', '确定建筑位置和标高，开挖基坑并运走土方。'],
      ['基础浇筑', '检查基层、防水和钢筋后，浇筑基础混凝土。'],
      ['主体结构', '逐层施工立柱、剪力墙、梁和楼板。'],
      ['墙体施工', '砌筑外墙和隔墙，划分房间并预留门窗洞口。'],
      ['屋面与防水', '完成屋面铺装、防水和雨水排放系统。'],
      ['机电与立面', '敷设机电管线，安装门窗和外墙饰面。'],
      ['室内装修', '完成地面、墙漆、固定家具和照明。'],
      ['景观与交付', '完成花园和步道，检查并整改后交付。'],
    ],
  },
  ja: {
    metrics: ['完了件数', '設計延べ面積', '設計経験年数', 'お客様満足度'],
    intro: '工程を選択するか、スライダーを動かして建物ができるまでをご覧ください。',
    steps: [
      ['掘削', '建物の位置と高さを確認し、地盤を掘削して土を搬出します。'],
      ['基礎工事', '下地、防水、配筋を確認してコンクリートを打設します。'],
      ['躯体工事', '柱、耐力壁、梁、床を各階ごとに組み上げます。'],
      ['壁工事', '外壁と間仕切りで部屋を区切り、窓やドアの開口部をつくります。'],
      ['屋根と防水', '屋根の仕上げや防水処理を行い、雨水の排水設備を整えます。'],
      ['設備と外装', '配管や配線を行い、サッシと外装材を取り付けます。'],
      ['内装仕上げ', '床、塗装、造り付け家具、照明を仕上げます。'],
      ['外構と引き渡し', '植栽と通路を整え、最終検査で判明した箇所を手直しします。'],
    ],
  },
}

export function buildingGuide(language) {
  return guide[language] || guide.en
}

// Only display the illustrative metrics in a private preview. The release
// build can opt in by supplying four reviewed integer values in this order.
export function architectureMetrics(language, values, preview) {
  const fields = String(values || '').split(',').map(s => s.trim())
  const supplied = fields.length === 4 && fields.every(s => /^[1-9][0-9]{0,8}$/.test(s)) && Number(fields[3]) <= 100
  if (!supplied && !preview) return []
  const counts = supplied ? fields.map(Number) : [200, 85000, 10, 97]
  const captions = buildingGuide(language).metrics
  return counts.map((number, index) => {
    const percent = index === 3
    const formatted = percent
      ? Intl.NumberFormat(language, { style: 'percent' }).format(number / 100)
      : Intl.NumberFormat(language).format(number) + '+'
    return { number, formatted, percent, label: captions[index], unit: index === 1 ? 'm²' : '' }
  })
}

// Model in site coordinates. Each face is projected once and tagged with
// the stages in which it is visible. The outline remains stable as you scrub.
export function constructionLayers() {
  const layers = []
  let layer
  const start = (from, to = 7) => {
    layer = { from, to, faces: [] }
    layers.push(layer)
  }
  const project = ([x, y, z]) =>
    [224 + x - y, 271 - .31 * x - .41 * y - z].map(n => +n.toFixed(1)).join(',')
  function line(vertices, fill = 'none', stroke = '#b9ad89') {
    layer.faces.push({ d: 'M' + vertices.map(project).join(' ') + (fill === 'none' ? '' : 'Z'), fill, stroke })
  }
  function surface(x, y, z, w, d, color, stroke) {
    line([[x,y,z], [x+w,y,z], [x+w,y+d,z], [x,y+d,z]], color, stroke)
  }
  function block(x, y, z, w, d, h, front, side, top, stroke) {
    line([[x,y,z+h], [x+w,y,z+h], [x+w,y,z], [x,y,z]], front, stroke)
    line([[x,y,z+h], [x,y+d,z+h], [x,y+d,z], [x,y,z]], side, stroke)
    surface(x, y, z+h, w, d, top, stroke)
  }
  const trim = '#e6cc96'
  const concrete = ['#948e78', '#5a6254', '#d6c8aa']
  const face = ['#957343', '#6b583c', '#b49665']
  start(0)
  for (let x = -30; x <= 240; x += 30) line([[x,-54,0],[x,172,0]], 'none', '#41574d')
  for (let y = -30; y <= 150; y += 30) line([[-60,y,0],[260,y,0]], 'none', '#41574d')
  start(0,6)
  line([[-10,-25,0],[220,-25,0]], 'none', trim)
  for (let x = 0; x <= 210; x += 70) line([[x-3,-22,0],[x+3,-28,0]], 'none', trim)
  line([[-24,-10,0],[-24,128,0]], 'none', trim)
  for (let y = 0; y <= 120; y += 60) line([[-27,y-3,0],[-21,y+3,0]], 'none', trim)
  start(0,0)
  surface(-9,-9,0,228,138,'#735838')
  line([[-9,-9,0],[219,-9,0],[209,1,0],[1,1,0]],'#a78355')
  line([[-9,-9,0],[-9,129,0],[1,119,0],[1,1,0]],'#967344')
  surface(1,1,0,208,118,'#473929')
  for (let x = 0; x <= 210; x += 70) {
    for (const y of [0,120]) block(x,y,0,2,2,12,'#e2c58d','#846e4a','#f3deab')
  }
  start(7)
  surface(-38,-44,0,284,199,'#526d4e','#96a77a')
  surface(-38,-44,1,284,10,'#afac90')
  surface(79,-34,1,52,34,'#afa98d')
  for (let i = 0; i < 4; i++) block(84,-28+i*7,1,42,7,1+i*1.7,...concrete)
  start(1)
  block(-4,-4,0,218,128,8,...concrete,trim)
  for (const y of [114,58,2]) {
    start(1,1)
    for (const x of [202,136,68,2]) {
      block(x,y,8,6,5,6,'#5c5749','#534e44','#968b6b')
      for (const dx of [0,6]) line([[x+dx,y,14],[x+dx,y,29]],'none',trim)
    }
  }
  for (let floor = 0; floor < 3; floor++) {
    const z = 8 + floor * 38
    start(2,2)
    for (const y of [114,58,2]) for (const x of [202,136,68,2]) {
      block(x,y,z,6,5,34,...concrete)
    }
    start(3,4)
    block(2,2,z,206,116,34,...face)
    start(5)
    block(2,2,z,206,116,34,'#dfd1b0','#918775','#d3c09a')
    for (const x of [12,79,146]) {
      const bottom = x === 79 && !floor ? z : z+6
      start(3)
      block(x,0,bottom,51,2,z+29-bottom,'#253631','#24302f','#625a47','#bbae8d')
      start(5)
      line([[x+25,0,bottom],[x+25,0,z+29]],'none','#bac8bf')
      line([[x+4,0,bottom+3],[x+18,0,bottom+15]],'none','#819a92')
      start(6)
      line([[x+27,0,bottom],[x+49,0,bottom],[x+49,0,z+28],[x+27,0,z+28]],'#ad8e54','#efd18f')
    }
    for (const y of [11,65]) {
      start(3)
      block(0,y,z+6,2,40,23,'#27392e','#1f3630','#686850')
      start(5)
      line([[0,y+20,z+6],[0,y+20,z+29]])
    }
    start(2)
    block(-1,-1,z+34,212,122,4,...concrete,'#dac7a0')
    if (floor) {
      start(5)
      block(5,-14,z-2,64,17,3,'#c7ad78','#927746','#cabea3')
      for (let x=5; x<=67; x+=6) line([[x,-14,z],[x,-14,z+10]],'none','#ecd6a7')
      line([[4,-14,z+10],[68,-14,z+10]],'none','#f0d18d')
    }
  }
  start(4)
  block(-5,-5,122,220,130,5,'#c9ac74','#877343','#706d5c',trim)
  start(4)
  block(78,52,127,53,33,12,...concrete,trim)
  start(4)
  block(-3,-3,127,216,2,3,...concrete)
  start(4)
  block(-3,-3,127,2,126,3,...concrete)
  for (const [x,y,h] of [[-21,98,26],[-22,46,30],[-18,-15,26],[47,-24,19],[176,-21,25],[228,-17,31]]) {
    start(7)
    block(x-1,y-1,0,2,2,14,'#a58957','#6f653e','#e2c799')
    line([[x-13,y,12],[x,y-9,12],[x,y,h+15]],'#798e52','#a2b271')
    line([[x,y-9,12],[x+13,y,12],[x,y,h+15]],'#496749','#a2b271')
    line([[x-13,y,12],[x,y,9],[x+13,y,12],[x,y-9,12]],'#64743c','#a2b271')
  }
  return layers
}

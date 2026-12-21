// Some existing team records repeat the Turkish source in every language.
// Only fill those gaps for these exact texts. Edited CMS copy takes precedence.
const studioTranslations = new Map([
  ['Beykent Üniversitesi mezunu Meryem Gamze Varlı; yaşam ve çalışma alanlarında ihtiyaç analizi, mekân planlama, malzeme seçimi ve görselleştirme süreçlerini yürütür.', {
    en: 'Meryem Gamze Varlı graduated from Beykent University. She assesses clients’ needs, plans layouts, selects materials and creates visualisations for homes and workplaces.',
    ur: 'Meryem Gamze Varlı نے بیکنٹ یونیورسٹی سے تعلیم مکمل کی۔ وہ گھروں اور کام کی جگہوں کے لیے ضروریات کا جائزہ لیتی ہیں، جگہ کی ترتیب طے کرتی ہیں، مواد منتخب کرتی ہیں اور مجوزہ ڈیزائن کی تصویری جھلک تیار کرتی ہیں۔',
    de: 'Meryem Gamze Varlı ist Absolventin der Universität Beykent. Für Wohn- und Arbeitsräume ermittelt sie den Bedarf, plant die Raumaufteilung, wählt Materialien aus und erstellt Visualisierungen.',
    ar: 'تخرّجت مريم غامزه وارلي من جامعة بيكنت. تدرس احتياجات العملاء في المنازل وأماكن العمل، وتخطط لتوزيع المساحات وتختار المواد وتعدّ التصورات البصرية.',
    es: 'Meryem Gamze Varlı se graduó en la Universidad de Beykent. Analiza las necesidades de los clientes, planifica la distribución, elige los materiales y crea visualizaciones para viviendas y espacios de trabajo.',
    ru: 'Мерьем Гамзе Варлы окончила университет Бейкент. Она изучает потребности заказчиков, разрабатывает планировки, подбирает материалы и создаёт визуализации жилых и рабочих пространств.',
    zh: 'Meryem Gamze Varlı 毕业于贝肯特大学，负责住宅与工作空间的需求分析、布局规划、材料选择和效果图制作。',
    ja: 'Meryem Gamze Varlı はベイケント大学を卒業し、住宅や仕事場の設計にあたって、要望の整理から空間のプランニング、素材選び、完成イメージの作成までを担当しています。',
  }],
  ['Dış Cephe Tasarımı', {
    en: 'Façade design', de: 'Fassadengestaltung', ar: 'تصميم الواجهات',
    ur: 'عمارت کے بیرونی رخ کا ڈیزائن',
    es: 'Diseño de fachadas', ru: 'Дизайн фасадов', zh: '立面设计', ja: '外観デザイン',
  }],
  ['Cephe oranı, malzeme, gölge ve çevre ilişkisini birlikte değerlendirerek yapıya güçlü ve zamansız bir kimlik kazandırıyoruz.', {
    en: 'We consider the proportions of the façade, the materials, the play of shadows and the surrounding streetscape to give each building a distinctive, timeless character.',
    ur: 'ہم عمارت کے بیرونی رخ کے تناسب، مواد، سائے اور اردگرد کے ماحول کو مدنظر رکھتے ہیں تاکہ عمارت کو ایک منفرد اور دیرپا شناخت ملے۔',
    de: 'Wir stimmen Fassadenproportionen, Materialien und Schattenwurf auf die Umgebung ab. So erhält das Gebäude einen unverwechselbaren, zeitlosen Charakter.',
    ar: 'ندرس تناسب أبعاد الواجهة واختيار المواد وتوزيع الظلال وعلاقة المبنى بمحيطه، لنمنحه طابعًا مميزًا يدوم مع الزمن.',
    es: 'Estudiamos las proporciones de la fachada, los materiales, las sombras y la relación con el entorno para dar al edificio una identidad propia y atemporal.',
    ru: 'Мы учитываем пропорции фасада, материалы, игру теней и связь здания с окружением, чтобы создать выразительный облик, который не устареет со временем.',
    zh: '我们综合考量立面比例、材料、光影以及建筑与周边环境的关系，赋予建筑鲜明而隽永的个性。',
    ja: 'ファサードの比率や素材、陰影、周辺環境との関係を総合的に考え、時を経ても印象に残る外観に仕上げます。',
  }],
  ['Mutfak Tasarımı', {
    en: 'Kitchen design', de: 'Küchenplanung', ar: 'تصميم المطابخ',
    ur: 'باورچی خانے کا ڈیزائن',
    es: 'Diseño de cocinas', ru: 'Дизайн кухни', zh: '厨房设计', ja: 'キッチン設計',
  }],
  ['Ergonomi, depolama ve malzeme bütünlüğünü günlük kullanım alışkanlıklarına göre çözümlüyoruz.', {
    en: 'We tailor the layout and storage to your daily routine, keeping the kitchen comfortable to use and choosing materials that work well together.',
    ur: 'ہم آپ کے روزمرہ کے معمول کے مطابق کام کرنے اور سامان رکھنے کی جگہیں ترتیب دیتے ہیں اور ایسے مواد کا انتخاب کرتے ہیں جو ایک دوسرے سے میل کھائیں۔',
    de: 'Wir planen ergonomische Arbeitsbereiche und Stauraum passend zu Ihren täglichen Abläufen und stimmen die Materialien aufeinander ab.',
    ar: 'نراعي عاداتكم اليومية في تصميم مساحات عمل مريحة وتوزيع أماكن التخزين واختيار مواد تنسجم معًا.',
    es: 'Adaptamos las zonas de trabajo y el almacenamiento a sus hábitos diarios, cuidando la ergonomía y la armonía entre los materiales.',
    ru: 'С учётом ваших повседневных привычек мы проектируем удобные рабочие зоны, продумываем хранение и подбираем материалы, которые сочетаются друг с другом.',
    zh: '我们根据您的日常使用习惯安排操作区和收纳空间，兼顾使用舒适度与材料搭配的协调性。',
    ja: '毎日の使い方に合わせて、体に負担の少ない作業スペースと収納を計画し、素材の組み合わせにも統一感を持たせます。',
  }],
  ['Banyo ve Balkon', {
    en: 'Bathroom & Balcony', de: 'Bad & Balkon', ar: 'الحمام والشرفة',
    ur: 'باتھ روم اور بالکنی',
    es: 'Baño y balcón', ru: 'Ванная и балкон', zh: '浴室与阳台', ja: '浴室とバルコニー',
  }],
  ['Islak hacimlerde doğru yerleşim, dayanıklı malzeme ve katmanlı aydınlatmayla sakin ve işlevsel alanlar oluşturuyoruz.', {
    en: 'In areas exposed to moisture, we combine thoughtful layouts, durable materials and layered lighting to create calm, practical spaces.',
    ur: 'نمی والی جگہوں میں ہم مناسب ترتیب، پائیدار مواد اور مختلف سطحوں پر روشنی کے ذریعے ایک پُرسکون اور کارآمد ماحول بناتے ہیں۔',
    de: 'In feuchtigkeitsbelasteten Bereichen schaffen wir mit durchdachter Raumaufteilung, robusten Materialien und abgestimmten Lichtquellen eine ruhige, funktionale Umgebung.',
    ar: 'في الأماكن المعرّضة للرطوبة، ننسّق بين التوزيع المدروس والمواد المتينة والإضاءة المتعددة المستويات لنصمم مساحات هادئة وعملية.',
    es: 'En zonas húmedas combinamos una distribución cuidada, materiales resistentes y distintos niveles de iluminación para crear ambientes tranquilos y funcionales.',
    ru: 'В зонах с повышенной влажностью мы сочетаем продуманную планировку, долговечные материалы и многоуровневое освещение, чтобы создать спокойное и удобное пространство.',
    zh: '对于容易受潮的区域，我们通过合理布局、耐用材料和多层次照明，营造舒适宁静、实用方便的空间。',
    ja: '水に触れる場所では、使いやすい配置、耐久性の高い素材、複数の照明を組み合わせ、落ち着きのある機能的な空間をつくります。',
  }],
  ['Mağaza Tasarımı', {
    en: 'Retail design', de: 'Ladengestaltung', ar: 'تصميم المتاجر',
    ur: 'دکان کا ڈیزائن',
    es: 'Diseño de tiendas', ru: 'Дизайн магазинов', zh: '店铺设计', ja: '店舗設計',
  }],
  ['Ürün sergileme, müşteri dolaşımı ve satış alanı düzenini aynı mekânsal kurgu içinde çözüyoruz.', {
    en: 'We plan product displays, customer circulation and the layout of the sales floor together.',
    ur: 'ہم مصنوعات کی نمائش، گاہکوں کی آمدورفت اور فروخت کی جگہ کی ترتیب کے لیے ایک مربوط منصوبہ بناتے ہیں۔',
    de: 'Wir verbinden Warenpräsentation, Kundenwege und die Aufteilung der Verkaufsfläche in einem gemeinsamen Raumkonzept.',
    ar: 'نخطط لعرض المنتجات ومسارات تسوّق العملاء وتوزيع مساحة البيع ضمن تصميم متكامل للمتجر.',
    es: 'Integramos la exposición de los productos, el recorrido de los clientes y la distribución de la zona de venta en un único diseño.',
    ru: 'Мы продумываем выкладку товаров, маршруты покупателей и планировку торгового зала как единое целое.',
    zh: '我们在同一套空间方案中统筹商品陈列、顾客动线和销售区布局。',
    ja: '商品の見せ方、お客様の動線、売り場のレイアウトを一体として計画します。',
  }],
])

const studioString = value => typeof value === 'string' &&
  !/MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID LANGPAIR/i.test(value) ? value.trim() : ''

export function studioPortfolioText(value, language, fallback = '') {
  const record = value && typeof value === 'object' && !Array.isArray(value) ? value : null
  const source = record ? studioString(record[record.sourceLang || 'tr']) : studioString(value)
  const current = studioString(record?.[language])
  if (current && current !== source) return current
  if (!record?.sourceLang || record.sourceLang === 'tr') {
    const translation = studioTranslations.get(source)?.[language]
    if (typeof translation === 'string') return translation
  }
  if (source && (!record || language === record.sourceLang)) return source
  return current || studioString(fallback) || source || studioString(record?.en)
}

import translations from '../locales/publicCatalog.js'

// Only inflect the default label. Never edit a custom CMS caption.
export function listingCountLabel(language, count, caption) {
  const t = translations[language] || translations.en
  if (caption !== t.browse.listings) return caption
  const category = new Intl.PluralRules(language).select(count)
  const forms = {
    en: { one: 'listing available' },
    de: { one: 'verfügbares Angebot' },
    es: { one: 'anuncio disponible' },
    ru: { one: 'доступное предложение', few: 'доступных предложения' },
    ur: { one: 'دستیاب فہرست' },
    ar: { two: 'إعلانان متاحان', few: 'إعلانات متاحة' },
  }
  return forms[language]?.[category] || caption
}

// Additional homepage labels shared by navigation, quote dialog and footer.
const labels = {
  es: {
    "partnersAndPlatforms": "Empresas y portales",
    "listingPlatform": "Portal inmobiliario",
    "references": "Referencias",
    "renewal": "Renovación urbana y permuta de suelo por viviendas",
    "renewalMessage": "Hola, quisiera hablar sobre la renovación de mi edificio o la permuta de un terreno por viviendas.",
    "realEstateMessage": "Hola, me gustaría recibir asesoramiento inmobiliario.",
    "referenceRequest": "Cuéntenos qué tiene en mente y le mostraremos proyectos similares.",
    "years": "Años de experiencia del equipo"
  },
  zh: {
    "partnersAndPlatforms": "企业与平台",
    "listingPlatform": "房源平台",
    "references": "客户与合作伙伴",
    "renewal": "城市更新与土地置换住房",
    "renewalMessage": "您好，我想咨询旧楼改建或以土地换取新房的事宜。",
    "realEstateMessage": "您好，我想咨询房产事宜。",
    "referenceRequest": "请告诉我们您的计划，我们会为您介绍类似的项目。",
    "years": "团队经验（年）"
  },
  ja: {
    "partnersAndPlatforms": "企業・掲載サイト",
    "listingPlatform": "不動産ポータル",
    "references": "実績・お客様の声",
    "renewal": "都市再生・土地の等価交換",
    "renewalMessage": "建物の建て替えや土地の等価交換について相談したいです。",
    "realEstateMessage": "不動産について相談したいです。",
    "referenceRequest": "ご計画をお聞かせください。近い事例をご紹介します。",
    "years": "チームの経験年数"
  },
  tr: {
    partnersAndPlatforms: 'Firmalar ve platformlar', listingPlatform: 'İlan platformu',
    about: 'Hakkımızda', references: 'Referanslar', renewal: 'Kentsel dönüşüm ve kat karşılığı',
    renewalMessage: 'Merhaba, kentsel dönüşüm veya kat karşılığı inşaat için ön görüşme istiyorum.',
    realEstateMessage: 'Merhaba, gayrimenkul danışmanlığı almak istiyorum.',
    referenceRequest: 'Yapmayı düşündüğünüz işi anlatın, size benzer projelerimizden örnekler gösterelim.',
    years: 'Yıllık ekip deneyimi', quote: 'Teklif iste',
  },
  en: {
    partnersAndPlatforms: 'Companies and platforms', listingPlatform: 'Listing platform',
    references: 'References', renewal: 'Urban renewal and land share projects',
    renewalMessage: 'Hello, I would like to discuss urban renewal or a land share project.',
    realEstateMessage: 'Hello, I would like advice on real estate.',
    referenceRequest: 'Tell us about your plans and we can show you examples of similar work.',
    years: 'Years of team experience',
  },
  de: {
    partnersAndPlatforms: 'Firmen und Portale', listingPlatform: 'Immobilienportal',
    references: 'Referenzen', renewal: 'Stadterneuerung und Bauen gegen Grundstücksanteile',
    renewalMessage: 'Guten Tag, ich möchte über Stadterneuerung oder ein Bauprojekt gegen Grundstücksanteile sprechen.',
    realEstateMessage: 'Guten Tag, ich wünsche eine Immobilienberatung.',
    referenceRequest: 'Beschreiben Sie Ihr Vorhaben. Wir zeigen Ihnen gern vergleichbare Projekte.',
    years: 'Jahre Teamerfahrung',
  },
  ru: {
    partnersAndPlatforms: 'Компании и площадки', listingPlatform: 'Площадка объявлений',
    references: 'Рекомендации', renewal: 'Обновление зданий и строительство в обмен на долю участка',
    renewalMessage: 'Здравствуйте! Хочу обсудить обновление здания или строительство в обмен на долю участка.',
    realEstateMessage: 'Здравствуйте! Нужна консультация по недвижимости.',
    referenceRequest: 'Расскажите о вашем проекте, и мы покажем примеры похожих работ.',
    years: 'Лет опыта команды',
  },
  ar: {
    partnersAndPlatforms: 'الشركات والمنصات', listingPlatform: 'منصة إعلانات',
    references: 'عملاؤنا', renewal: 'التجديد الحضري والبناء مقابل حصة من الأرض',
    renewalMessage: 'مرحبًا، أود مناقشة التجديد الحضري أو البناء مقابل حصة من الأرض.',
    realEstateMessage: 'مرحبًا، أرغب في استشارة عقارية.',
    referenceRequest: 'أخبرنا عن مشروعك لنعرض عليك نماذج من أعمال مشابهة.',
    years: 'سنوات خبرة الفريق',
  },
  ur: {
    partnersAndPlatforms: 'کمپنیاں اور پلیٹ فارم', listingPlatform: 'اشتہاری پلیٹ فارم',
    references: 'حوالہ جات', renewal: 'شہری تجدید اور زمین کے حصے کے عوض تعمیر',
    renewalMessage: 'سلام، میں شہری تجدید یا زمین کے حصے کے عوض تعمیر پر بات کرنا چاہتا ہوں۔',
    realEstateMessage: 'سلام، مجھے جائیداد کے بارے میں مشورہ درکار ہے۔',
    referenceRequest: 'ہمیں اپنے منصوبے کے بارے میں بتائیں تاکہ ہم آپ کو ملتے جلتے کام کی مثالیں دکھا سکیں۔',
    years: 'ٹیم کے تجربے کے سال',
  },
}

export function homeUI(language) {
  const t = translations[language] || translations.en
  return {
    about: t.nav.about, quote: t.constructionPage.ctaPrimary, close: t.common.close,
    ...(labels[language] || labels.en),
  }
}

export const serviceInterest = key => key === 'interior' ? 'interior_design' : key

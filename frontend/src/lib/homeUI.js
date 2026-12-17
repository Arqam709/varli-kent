import translations from '../locales/translations.js'

// Additional homepage labels shared by navigation, quote dialog and footer.
const labels = {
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
    references: 'References', renewal: 'Urban renewal & land share',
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

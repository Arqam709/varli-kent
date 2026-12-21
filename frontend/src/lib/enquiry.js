import { editableText } from './localizedText.js'
import { findContactInterest } from './contactInterests.js'

// Public site copy. Submitted values always come from the shared interest list.
export const enquiryCopy = {
  es: {
    "heading": [
      "Seis servicios,",
      "un solo",
      "equipo"
    ],
    "renewal": "Renovación urbana",
    "hint": "Elija un servicio e indique el distrito, la superficie aproximada y el trabajo previsto.",
    "message": "Hola, me gustaría solicitar un presupuesto.",
    "clients": "Clientes",
    "sample": "Cifras orientativas sin verificar"
  },
  zh: {
    "heading": [
      "六项服务，",
      "一个",
      "团队"
    ],
    "renewal": "城市更新",
    "hint": "请选择服务，并简述所在区、面积和项目需求。",
    "message": "您好，我想咨询报价。",
    "clients": "客户",
    "sample": "未经核实的示例数据"
  },
  ja: {
    "heading": [
      "6つのサービスを",
      "ひとつの",
      "チームで"
    ],
    "renewal": "都市再生",
    "hint": "サービスを選び、地域・おおよその面積・ご希望の内容をご記入ください。",
    "message": "見積もりをお願いしたいです。",
    "clients": "お客様",
    "sample": "参考値・未確認"
  },
  tr: {
    heading: ['Altı hizmet,', 'tek çatı', 'altında'],
    renewal: 'Kentsel Dönüşüm',
    hint: 'Hizmeti seçin. İlçeyi, yaklaşık alanı ve yapılacak işi kısaca yazın.',
    message: 'Merhaba, teklif almak istiyorum.',
    clients: 'Müşteri', sample: 'Örnek veriler · Henüz doğrulanmadı',
  },
  en: {
    heading: ['Six services,', 'under one', 'roof'],
    renewal: 'Urban Renewal',
    hint: 'Choose a service and tell us the district, approximate area and scope of work.',
    message: 'Hello, I would like a quote.',
    clients: 'Clients', sample: 'Sample figures · Unverified',
  },
  de: {
    heading: ['Sechs Leistungen', 'unter einem', 'Dach'],
    renewal: 'Stadterneuerung',
    hint: 'Wählen Sie eine Leistung und nennen Sie uns den Ort, die ungefähre Fläche und die gewünschten Arbeiten.',
    message: 'Guten Tag, ich möchte ein Angebot anfragen.',
    clients: 'Kunden', sample: 'Beispielwerte · Unbestätigt',
  },
  ru: {
    heading: ['Шесть услуг', 'под одной', 'крышей'],
    renewal: 'Реновация домов',
    hint: 'Выберите услугу, укажите район, примерную площадь и объём работ.',
    message: 'Здравствуйте! Хочу узнать стоимость работ.',
    clients: 'Клиентов', sample: 'Пример данных · Не подтверждено',
  },
  ar: {
    heading: ['ست خدمات', 'تحت سقف', 'واحد'],
    renewal: 'التجديد الحضري',
    hint: 'اختر الخدمة واذكر المنطقة والمساحة التقريبية والأعمال المطلوبة.',
    message: 'مرحبًا، أود الحصول على عرض سعر.',
    clients: 'العملاء', sample: 'أرقام توضيحية غير مؤكدة',
  },
  ur: {
    heading: ['چھ خدمات،', 'ایک چھت کے', 'نیچے'],
    renewal: 'شہری تجدید',
    hint: 'خدمت منتخب کریں اور علاقہ، تخمینی رقبہ اور مطلوبہ کام مختصراً لکھیں۔',
    message: 'السلام علیکم، میں قیمت کا تخمینہ لینا چاہتا ہوں۔',
    clients: 'گاہک', sample: 'مثالی اعداد و شمار · غیر مصدقہ',
  },
}

export function initialInterest(interests, requested) {
  return (findContactInterest(interests, requested)
    || findContactInterest(interests, 'general') || interests[0])?.value ?? ''
}

// Clearing a CMS textbox leaves a record with an empty source. Treat that
// exactly like an unsaved field, in both the editor and the public page.
// A real source or translation still wins, even if it is an older caption.
export function hasHomeCopy(field) {
  return Boolean(editableText(field).trim())
}

// The optional studio note has no built-in heading or body.
export function homeDefault(key, t, language) {
  const copy = enquiryCopy[language] || enquiryCopy.en
  return {
    heroHeading1: copy.heading[0], heroHeading2: copy.heading[1], heroHeading3: copy.heading[2],
    heroLabel: language === 'tr' ? 'Beylikdüzü · Büyükçekmece' : language === 'ur' ? 'استنبول · بیلیک دوزو' : t.aboutPage?.heroLabel || 'İstanbul · Beylikdüzü',
    heroCtaPrimary: t.constructionPage.ctaPrimary, ctaBrowse: t.constructionPage.ctaPrimary,
    trustHeading: '', trustBody: '',
  }[key]
}

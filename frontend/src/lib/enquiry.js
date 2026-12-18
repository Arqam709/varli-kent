import { findContactInterest } from './contactInterests.js'

// Public site copy. Submitted values always come from the shared interest list.
export const enquiryCopy = {
  es: {
    "heading": [
      "Cinco servicios,",
      "un solo",
      "equipo"
    ],
    "hint": "Elija un servicio e indique el distrito, la superficie aproximada y el trabajo previsto.",
    "message": "Hola, me gustaría solicitar un presupuesto.",
    "clients": "Clientes",
    "sample": "Cifras orientativas sin verificar"
  },
  zh: {
    "heading": [
      "五项服务，",
      "一个",
      "团队"
    ],
    "hint": "请选择服务，并简述所在区、面积和项目需求。",
    "message": "您好，我想咨询报价。",
    "clients": "客户",
    "sample": "未经核实的示例数据"
  },
  ja: {
    "heading": [
      "5つのサービスを",
      "ひとつの",
      "チームで"
    ],
    "hint": "サービスを選び、地域・おおよその面積・ご希望の内容をご記入ください。",
    "message": "見積もりをお願いしたいです。",
    "clients": "お客様",
    "sample": "参考値・未確認"
  },
  tr: {
    heading: ['Beş hizmet,', 'tek çatı', 'altında'],
    hint: 'Hizmeti seçin. İlçeyi, yaklaşık alanı ve yapılacak işi kısaca yazın.',
    message: 'Merhaba, teklif almak istiyorum.',
    clients: 'Müşteri', sample: 'Örnek veriler · Henüz doğrulanmadı',
  },
  en: {
    heading: ['Five services,', 'one', 'roof'],
    hint: 'Choose a service and tell us the district, approximate area and scope of work.',
    message: 'Hello, I would like a quote.',
    clients: 'Clients', sample: 'Sample figures · Unverified',
  },
  de: {
    heading: ['Fünf Leistungen', 'unter einem', 'Dach'],
    hint: 'Wählen Sie eine Leistung und nennen Sie uns den Ort, die ungefähre Fläche und die gewünschten Arbeiten.',
    message: 'Guten Tag, ich möchte ein Angebot anfragen.',
    clients: 'Kunden', sample: 'Beispielwerte · Unbestätigt',
  },
  ru: {
    heading: ['Пять услуг', 'под одной', 'крышей'],
    hint: 'Выберите услугу, укажите район, примерную площадь и объём работ.',
    message: 'Здравствуйте! Хочу узнать стоимость работ.',
    clients: 'Клиентов', sample: 'Пример данных · Не подтверждено',
  },
  ar: {
    heading: ['خمس خدمات', 'تحت سقف', 'واحد'],
    hint: 'اختر الخدمة واذكر المنطقة والمساحة التقريبية والأعمال المطلوبة.',
    message: 'مرحبًا، أود الحصول على عرض سعر.',
    clients: 'العملاء', sample: 'أرقام توضيحية غير مؤكدة',
  },
  ur: {
    heading: ['پانچ خدمات،', 'ایک چھت کے', 'نیچے'],
    hint: 'خدمت منتخب کریں اور علاقہ، تخمینی رقبہ اور مطلوبہ کام مختصراً لکھیں۔',
    message: 'السلام علیکم، میں قیمت کا تخمینہ لینا چاہتا ہوں۔',
    clients: 'گاہک', sample: 'مثالی اعداد و شمار · غیر مصدقہ',
  },
}

export function initialInterest(interests, requested) {
  return (findContactInterest(interests, requested)
    || findContactInterest(interests, 'general') || interests[0])?.value ?? ''
}

// Keep custom panel copy, replacing only the original demo captions.
export function revisedCopy(saved, next, ...previous) {
  const normalize = text => text?.trim().replace(/[—·]/g, '·').replace(/\s+/g, ' ')
  return !saved || previous.some(text => normalize(text) === normalize(saved)) ? next : saved
}


// Old CMS seeds can still be stored in the English slot. A note is optional:
// only display a locally available editor's note, never the previous template.
const studioSeeds = {
  label: 'Why VarliKent',
  heading: 'A refined approach to property — from design to delivery.',
  body: 'We bring together market intelligence, architectural expertise, and exceptional service — guiding clients through every stage of the property journey with precision and care.',
}
export function studioNoteField(key, saved, builtIn) {
  return revisedCopy(saved, key === 'label' ? builtIn : '', builtIn, studioSeeds[key])
}

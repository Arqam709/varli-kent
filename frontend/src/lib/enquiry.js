import { findContactInterest } from './contactInterests.js'

// Public site copy. Submitted values always come from the shared interest list.
export const enquiryCopy = {
  tr: {
    heading: ['Mimari projeden', 'anahtar teslim', 'uygulamaya'],
    hint: 'Hizmeti seçin. İlçeyi, yaklaşık alanı ve yapılacak işi kısaca yazın.',
    message: 'Merhaba, teklif almak istiyorum.',
    clients: 'Müşteri', sample: 'Örnek veriler · Henüz doğrulanmadı',
  },
  en: {
    heading: ['From architectural', 'design to', 'turnkey delivery'],
    hint: 'Choose a service and tell us the district, approximate area and scope of work.',
    message: 'Hello, I would like a quote.',
    clients: 'Clients', sample: 'Sample figures · Unverified',
  },
  de: {
    heading: ['Von der Planung', 'bis zur schlüsselfertigen', 'Übergabe'],
    hint: 'Wählen Sie eine Leistung und nennen Sie uns den Ort, die ungefähre Fläche und die gewünschten Arbeiten.',
    message: 'Guten Tag, ich möchte ein Angebot anfragen.',
    clients: 'Kunden', sample: 'Beispielwerte · Unbestätigt',
  },
  ru: {
    heading: ['От архитектурного', 'проекта до сдачи', 'под ключ'],
    hint: 'Выберите услугу, укажите район, примерную площадь и объём работ.',
    message: 'Здравствуйте! Хочу узнать стоимость работ.',
    clients: 'Клиентов', sample: 'Пример данных · Не подтверждено',
  },
  ar: {
    heading: ['من التصميم المعماري', 'إلى التنفيذ', 'وتسليم المفتاح'],
    hint: 'اختر الخدمة واذكر المنطقة والمساحة التقريبية والأعمال المطلوبة.',
    message: 'مرحبًا، أود الحصول على عرض سعر.',
    clients: 'العملاء', sample: 'أرقام توضيحية غير مؤكدة',
  },
  ur: {
    heading: ['تعمیراتی ڈیزائن سے', 'مکمل تیاری اور', 'حوالگی تک'],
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

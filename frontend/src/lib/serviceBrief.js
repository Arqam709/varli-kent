// Suggested details only. The shared contact form and its required fields stay unchanged.
const briefs = {
  tr: {
    heading: 'İlk mesajınızda neler yazabilirsiniz?',
    architecture: ['İlçe ve mahalle', 'Yaklaşık arsa alanı', 'Planladığınız yapı türü'],
    interior: ['Mekânın kullanım amacı', 'Yaklaşık alan (m²)', 'Tasarım istediğiniz odalar'],
    renovation: ['İlçe ve mekân türü', 'Yenilenecek alan (m²)', 'Öncelikli işler'],
    construction: ['Arsanın bulunduğu ilçe', 'Yaklaşık arsa alanı', 'Projenin mevcut aşaması'],
  },
  en: {
    heading: 'What can you include in your first message?',
    architecture: ['District and neighbourhood', 'Approximate plot size', 'Proposed building type'],
    interior: ['How you use the space', 'Approximate floor area', 'Rooms to design'],
    renovation: ['District and property type', 'Area to renovate', 'Priority work'],
    construction: ['District', 'Approximate plot size', 'Current project stage'],
  },
  de: {
    heading: 'Was hilft uns beim ersten Gespräch?',
    architecture: ['Bezirk und Viertel', 'Ungefähre Grundstücksfläche', 'Geplanter Gebäudetyp'],
    interior: ['Nutzung der Räume', 'Ungefähre Fläche', 'Gewünschte Räume'],
    renovation: ['Bezirk und Objektart', 'Zu renovierende Fläche', 'Wichtigste Arbeiten'],
    construction: ['Lage des Grundstücks', 'Ungefähre Grundstücksfläche', 'Aktueller Projektstand'],
  },
  ru: {
    heading: 'Что указать в первом сообщении?',
    architecture: ['Район и квартал', 'Примерная площадь участка', 'Тип будущего здания'],
    interior: ['Назначение помещения', 'Примерная площадь', 'Какие комнаты оформить'],
    renovation: ['Район и тип объекта', 'Площадь ремонта', 'Первоочередные работы'],
    construction: ['Район участка', 'Примерная площадь участка', 'Текущий этап проекта'],
  },
  ar: {
    heading: 'ماذا يمكنك أن تذكر في رسالتك الأولى؟',
    architecture: ['المنطقة والحي', 'مساحة الأرض التقريبية', 'نوع المبنى المطلوب'],
    interior: ['استخدام المكان', 'المساحة التقريبية', 'الغرف المراد تصميمها'],
    renovation: ['المنطقة ونوع العقار', 'مساحة التجديد', 'الأعمال ذات الأولوية'],
    construction: ['منطقة الأرض', 'مساحة الأرض التقريبية', 'المرحلة الحالية للمشروع'],
  },
  ur: {
    heading: 'پہلے پیغام میں کیا لکھیں؟',
    architecture: ['ضلع اور محلہ', 'پلاٹ کا اندازاً رقبہ', 'مجوزہ عمارت کی قسم'],
    interior: ['جگہ کا استعمال', 'اندازاً رقبہ', 'مطلوبہ کمروں کی تفصیل'],
    renovation: ['ضلع اور عمارت کی قسم', 'مرمت کا رقبہ', 'ترجیحی کام'],
    construction: ['پلاٹ کا علاقہ', 'پلاٹ کا اندازاً رقبہ', 'منصوبے کا موجودہ مرحلہ'],
  },
}

export function serviceBrief(language, key) {
  const copy = briefs[language] || briefs.en
  return { heading: copy.heading, items: copy[key] }
}

// Optional site details are passed as editable text, never in the URL or as extra API fields.
const briefs = {
  tr: {
    heading: 'İlk mesajınızda neler yazabilirsiniz?',
    architecture: ['İl, ilçe ve mahalle', 'Arsa alanınız (m²)', 'Planladığınız yapı türü'],
    interior: ['Mekânın kullanım amacı', 'Yaklaşık alan (m²)', 'Tasarım istediğiniz odalar'],
    renovation: ['İlçe ve mekân türü', 'Yenilenecek alan (m²)', 'Öncelikli işler'],
    construction: ['Arsanın bulunduğu ilçe', 'Yaklaşık arsa alanı', 'Projenin mevcut aşaması'],
  },
  en: {
    heading: 'What can you include in your first message?',
    architecture: ['Province, district and neighbourhood', 'Plot area (m²)', 'Proposed building type'],
    interior: ['How you use the space', 'Approximate floor area', 'Rooms to design'],
    renovation: ['District and property type', 'Area to renovate', 'Priority work'],
    construction: ['District', 'Approximate plot size', 'Current project stage'],
  },
  de: {
    heading: 'Was hilft uns beim ersten Gespräch?',
    architecture: ['Provinz, Bezirk und Viertel', 'Grundstücksfläche (m²)', 'Geplanter Gebäudetyp'],
    interior: ['Nutzung der Räume', 'Ungefähre Fläche', 'Gewünschte Räume'],
    renovation: ['Bezirk und Objektart', 'Zu renovierende Fläche', 'Wichtigste Arbeiten'],
    construction: ['Lage des Grundstücks', 'Ungefähre Grundstücksfläche', 'Aktueller Projektstand'],
  },
  ru: {
    heading: 'Что указать в первом сообщении?',
    architecture: ['Провинция, район и квартал', 'Площадь участка (м²)', 'Тип будущего здания'],
    interior: ['Назначение помещения', 'Примерная площадь', 'Какие комнаты оформить'],
    renovation: ['Район и тип объекта', 'Площадь ремонта', 'Первоочередные работы'],
    construction: ['Район участка', 'Примерная площадь участка', 'Текущий этап проекта'],
  },
  ar: {
    heading: 'ماذا يمكنك أن تذكر في رسالتك الأولى؟',
    architecture: ['المحافظة والمنطقة والحي', 'مساحة الأرض (م²)', 'نوع المبنى المطلوب'],
    interior: ['استخدام المكان', 'المساحة التقريبية', 'الغرف المراد تصميمها'],
    renovation: ['المنطقة ونوع العقار', 'مساحة التجديد', 'الأعمال ذات الأولوية'],
    construction: ['منطقة الأرض', 'مساحة الأرض التقريبية', 'المرحلة الحالية للمشروع'],
  },
  es: {
    heading: '¿Qué puede incluir en su mensaje?',
    architecture: ['Provincia, distrito y barrio', 'Superficie del terreno (m²)', 'Tipo de edificio previsto'],
    interior: ['Uso del espacio', 'Superficie aproximada', 'Estancias a diseñar'],
    renovation: ['Distrito y tipo de inmueble', 'Superficie a renovar', 'Trabajos prioritarios'],
    construction: ['Distrito de la parcela', 'Superficie aproximada del terreno', 'Fase del proyecto'],
  },
  zh: {
    heading: '初次咨询时可以提供哪些信息？',
    architecture: ['省、区和街区', '地块面积（平方米）', '拟建建筑类型'],
    interior: ['空间用途', '大致面积', '需要设计的房间'],
    renovation: ['所在区域和物业类型', '翻新面积', '优先事项'],
    construction: ['地块所在区域', '地块大致面积', '项目当前阶段'],
  },
  ja: {
    heading: '初回のご相談でお伝えいただきたいこと',
    architecture: ['県・区・地区', '敷地面積（㎡）', '計画中の建物の種類'],
    interior: ['空間の用途', 'おおよその面積', '設計を希望する部屋'],
    renovation: ['地区と物件の種類', '改修する面積', '優先したい工事'],
    construction: ['敷地の地区', 'おおよその敷地面積', '現在の計画段階'],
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

const plot = {
  tr: ['Arsa bilgileri', 'Bildiğiniz alanları doldurmanız yeterli.', 'İl', 'İlçe', 'Mahalle', 'Ada', 'Parsel', 'Villa, apartman, iş yeri…', 'Arsam için mimari proje teklifi almak istiyorum.'],
  en: ['Site details', 'Fill in the details you have.', 'Province', 'District', 'Neighbourhood', 'Block', 'Parcel', 'Villa, apartments, shop…', 'I would like an architectural design quote for my site.'],
  de: ['Grundstücksdaten', 'Tragen Sie die Ihnen bekannten Angaben ein.', 'Provinz', 'Bezirk', 'Viertel', 'Flur (Ada)', 'Flurstück', 'Villa, Wohnhaus, Laden…', 'Ich möchte ein Angebot für die Planung meines Bauvorhabens.'],
  ru: ['Данные участка', 'Заполните только известные вам поля.', 'Провинция', 'Район', 'Квартал', 'Кадастровый блок', 'Номер участка', 'Вилла, жилой дом, магазин…', 'Хочу получить предложение по архитектурному проекту для моего участка.'],
  ar: ['معلومات الأرض', 'املأ ما تعرفه من البيانات فقط.', 'المحافظة', 'المنطقة', 'الحي', 'الحوض', 'القطعة', 'فيلا، مبنى سكني، متجر…', 'أرغب في عرض سعر لتصميم معماري على أرضي.'],
  es: ['Datos de la parcela', 'Complete los campos que conozca.', 'Provincia', 'Distrito', 'Barrio', 'Manzana', 'Parcela', 'Villa, edificio, tienda…', 'Me interesa un presupuesto para el diseño arquitectónico de mi parcela.'],
  zh: ['地块信息', '请填写您已知的信息。', '省', '区', '街区', '地籍街区号', '宗地号', '别墅、公寓、商铺等', '我想咨询地块的建筑设计报价。'],
  ja: ['敷地情報', 'わかる範囲でご記入ください。', '県', '区', '地区', '街区番号', '区画番号', '戸建て、集合住宅、店舗など', '敷地の建築設計の見積もりを希望します。'],
  ur: ['پلاٹ کی تفصیلات', 'دستیاب معلومات درج کریں۔', 'صوبہ', 'ضلع', 'محلہ', 'بلاک', 'پلاٹ', 'ولا، رہائشی عمارت، دکان…', 'میں اپنے پلاٹ کے لیے تعمیراتی ڈیزائن کی قیمت جاننا چاہتا ہوں۔'],
}

export function plotBrief(language) {
  const data = plot[language] || plot.en
  const items = serviceBrief(language, 'architecture').items
  const labels = [...data.slice(2, 7), items[1], items[2]]
  const names = ['province', 'district', 'neighbourhood', 'block', 'parcel', 'area', 'building']
  return {
    title: data[0], hint: data[1], intro: data[8],
    fields: names.map((name, i) => ({
      name, label: labels[i], placeholder: i === 6 ? data[7] : '',
      mode: i === 5 ? 'decimal' : i === 3 || i === 4 ? 'numeric' : 'text',
    })),
  }
}

export function plotMessage(form) {
  const lines = [form.dataset.intro]
  for (const field of form.querySelectorAll('input[data-caption]')) {
    const value = field.value.trim()
    if (value) lines.push(field.dataset.caption + ' · ' + value)
  }
  return lines.join('\n')
}

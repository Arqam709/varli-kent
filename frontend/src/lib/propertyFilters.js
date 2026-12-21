// The public API accepts exactly one type. Group its public results locally,
// retaining canonical type names shared with the app, office and assistant.
const vpbTypeGroups = {
  homes: ['Apartment', 'Villa', 'Penthouse', 'Duplex', 'Studio'],
  business: ['Office', 'Commercial', 'Shop', 'Warehouse', 'Hotel'],
  land: ['Land', 'Farm'],
}

export function listingCategory(type) {
  return Object.keys(vpbTypeGroups).find(key => vpbTypeGroups[key].includes(type)) || ''
}

const vpbResidential = ['kitchenType', 'balcony', 'garden', 'pool', 'sauna', 'jacuzzi', 'steamRoom', 'turkishBath']
const vpbBuilt = ['minFee', 'maxFee', 'rooms', 'minNetSqm', 'maxNetSqm', 'buildingAge',
  'floor', 'totalFloors', 'floorLocation', 'heating', 'baths', 'parking', 'furnished',
  'elevator', 'usageStatus', 'withinSite', 'basement']

export function listingFieldAllowed(category, key) {
  if (!category) return true
  if (vpbResidential.includes(key)) return category === 'homes'
  if (vpbBuilt.includes(key)) return category !== 'land'
  return !['minCoefficient', 'maxCoefficient'].includes(key) || category === 'land'
}

// Keep sale/rental, district, area, etc. when switching. Never leave an
// invisible bedroom or amenity filter attached to a land search.
export function listingSearch(input, category = input.get('category')) {
  const query = new URLSearchParams(input)
  if (!Object.keys(vpbTypeGroups).includes(category)) {
    query.delete('category')
    return query
  }
  query.set('category', category)
  if (listingCategory(query.get('propertyType')) !== category) query.delete('propertyType')
  for (const key of [...query.keys()]) {
    if (!listingFieldAllowed(category, key)) query.delete(key)
  }
  return query
}

// Listings do not yet have a required monthly dues field. An explicit line
// in the original description (e.g. "Aidat: 1.500 TL") is usable too. Do not
// treat a missing value, an arbitrary price or a translated amount as zero.
export function listingFee(property) {
  if (Number.isFinite(property.monthlyFee) && property.monthlyFee >= 0) return property.monthlyFee
  const value = property.description
  const source = typeof value === 'string' ? value : value?.[value?.sourceLang || 'tr']
  if (typeof source !== 'string') return null
  const match = source.match(/^[ \t]*(?:ayl[ıi]k[ \t]+)?a[iİ]dat[ \t]*:[ \t]*(?:₺[ \t]*)?(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?[ \t]*(?:TL|₺|TRY)?[ \t]*$/im)
  if (!match) return null
  const amount = Number(match[1].replace(/\./g, '') + '.' + (match[2] || '00'))
  return Number.isFinite(amount) ? amount : null
}

export function listingInSelection(item, category, minFee, maxFee) {
  if (category && category !== listingCategory(item.propertyType)) return false
  if (!minFee && !maxFee) return true
  const amount = listingFee(item)
  return amount !== null && (!minFee || amount >= Number(minFee)) && (!maxFee || amount <= Number(maxFee))
}

const vpbStrings = {
  tr: ['Satılık ve kiralık ilanlar','Kategori','Konut','İş yeri','Aylık aidat (TL)','Fiyat aralığı','Yalnızca aidatı belirtilen ilanlar gösterilir.','Tümü','Arsa alanı (m²)','10’dan fazla','Stüdyo (1+0)'],
  en: ['Properties for sale and rent','Category','Homes','Commercial','Monthly dues (TRY)','Price range','Only listings with recorded dues are shown.','All','Plot area (m²)','More than 10','Studio (1+0)'],
  de: ['Immobilien zum Kauf und zur Miete','Kategorie','Wohnen','Gewerbe','Hausgeld pro Monat (TRY)','Preisspanne','Nur Angebote mit Angabe zum Hausgeld werden angezeigt.','Alle','Grundstücksfläche (m²)','Über 10','Studio (1+0)'],
  ar: ['عقارات للبيع والإيجار','الفئة','سكني','تجاري','رسوم شهرية (ليرة تركية)','نطاق السعر','تظهر فقط الإعلانات التي توضح الرسوم.','الكل','مساحة الأرض (م²)','أكثر من 10','استوديو (1+0)'],
  ur: ['فروخت اور کرائے کے لیے جائیدادیں','زمرہ','رہائشی','تجارتی','ماہانہ دیکھ بھال کی فیس (ترک لیرا)','قیمت کی حد','صرف وہ اشتہارات دکھائے جائیں گے جن میں ماہانہ فیس درج ہے۔','سبھی','پلاٹ کا رقبہ (مربع میٹر)','۱۰ سے زیادہ','اسٹوڈیو (1+0)'],
  ru: ['Продажа и аренда недвижимости','Категория','Жильё','Бизнес','Обслуживание в месяц (TRY)','Диапазон цен','Показаны только объявления с указанной платой за обслуживание.','Все','Площадь участка (м²)','Более 10','Студия (1+0)'],
  es: ['Inmuebles en venta y alquiler','Categoría','Vivienda','Comercial','Cuota mensual (TRY)','Rango de precios','Solo se muestran anuncios que indican la cuota.','Todos','Superficie de parcela (m²)','Más de 10','Estudio (1+0)'],
  zh: ['出售及出租房源','类别','住宅','商业','每月物业费（土耳其里拉）','价格范围','仅显示已注明物业费的房源。','全部','土地面积（平方米）','10间以上','单间（1+0）'],
  ja: ['売買・賃貸物件','カテゴリー','住宅','事業用','月額管理費（TRY）','価格帯','管理費が記載された物件のみを表示します。','すべて','土地面積（㎡）','10室超','ワンルーム（1+0）'],
}
export function propertyFilterCopy(language, land = 'Land') {
  const [heading, category, homes, business, fee, price, feeHint, all, parcel, large, studio] = vpbStrings[language] || vpbStrings.en
  return { heading, category, fee, price, feeHint, parcel, large, studio, tabs: { '':all, homes, business, land } }
}

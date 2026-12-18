import { homeExamples } from './homeExamples.js'

// A homepage shortcut describes the visitor's goal. Its target is an existing
// interest ID, never a new value to send to the shared contact API.
const targets = {
  selling: 'selling', buying: 'buying', renting: 'renting', valuation: 'selling',
  architectural: 'architecture', visualization: 'interior_design', kitchen: 'renovation', facade: 'architecture',
}

const copy = {
  es: {
    "selling": [
      "Vender un inmueble",
      "Hola, quiero vender mi propiedad. ¿Podemos hablar del proceso?"
    ],
    "buying": [
      "Comprar un inmueble",
      "Hola, busco una propiedad en venta. ¿Qué opciones me recomiendan?"
    ],
    "renting": [
      "Alquilar un inmueble",
      "Hola, busco un alquiler. ¿Podrían ayudarme según la zona y el presupuesto?"
    ],
    "valuation": [
      "Precio de mercado",
      "Hola, me gustaría saber por cuánto podría vender mi propiedad."
    ],
    "architectural": [
      "Proyecto arquitectónico",
      "Hola, quisiera un presupuesto para el diseño de mi edificio."
    ],
    "visualization": [
      "Visualización 3D",
      "Hola, quisiera un presupuesto para la visualización 3D de mi proyecto."
    ],
    "kitchen": [
      "Reforma de cocina",
      "Hola, me interesa reformar la cocina. ¿Podemos hablar del alcance y el coste?"
    ],
    "facade": [
      "Diseño de fachadas",
      "Hola, me gustaría recibir un presupuesto para diseñar la fachada del edificio."
    ]
  },
  zh: {
    "selling": [
      "出售房产",
      "您好，我想出售房产，能介绍一下流程吗？"
    ],
    "buying": [
      "购买房产",
      "您好，我想买房，可以推荐一些合适的房源吗？"
    ],
    "renting": [
      "租赁房产",
      "您好，能根据我希望的地段和预算推荐一些出租房源吗？"
    ],
    "valuation": [
      "房产市场估价",
      "您好，我想了解自己房产的大致售价。"
    ],
    "architectural": [
      "建筑设计",
      "您好，我想了解建筑设计报价。"
    ],
    "visualization": [
      "3D 效果图",
      "您好，我想了解项目 3D 效果图的制作费用。"
    ],
    "kitchen": [
      "厨房翻新",
      "您好，我想翻新厨房，能聊聊施工范围和费用吗？"
    ],
    "facade": [
      "外立面设计",
      "您好，我想咨询建筑外立面设计的报价。"
    ]
  },
  ja: {
    "selling": [
      "物件の売却",
      "物件の売却手順について相談したいです。"
    ],
    "buying": [
      "物件の購入",
      "購入を検討しています。条件に合う物件をご紹介ください。"
    ],
    "renting": [
      "賃貸物件探し",
      "希望のエリアと予算に合う賃貸物件について相談したいです。"
    ],
    "valuation": [
      "売却価格の目安",
      "所有する物件の売却相場を知りたいです。"
    ],
    "architectural": [
      "建築設計",
      "建築設計の見積もりをお願いします。"
    ],
    "visualization": [
      "3Dパース",
      "3Dパース制作の見積もりをお願いします。"
    ],
    "kitchen": [
      "キッチンの改装",
      "キッチン改装の内容と費用について相談したいです。"
    ],
    "facade": [
      "外観デザイン",
      "建物の外観デザインの見積もりをお願いします。"
    ]
  },
  tr: {
    selling: ['Gayrimenkul satışı', 'Merhaba, gayrimenkulümü satmak istiyorum. Satış sürecini görüşebilir miyiz?'],
    buying: ['Gayrimenkul alımı', 'Merhaba, satın almak için gayrimenkul arıyorum. Uygun seçenekleri görüşebilir miyiz?'],
    renting: ['Kiralık gayrimenkul', 'Merhaba, kiralık bir yer arıyorum. Bölge ve bütçeme uygun seçenekleri görüşebilir miyiz?'],
    valuation: ['Gayrimenkul değer analizi', 'Merhaba, gayrimenkulümün tahmini satış fiyatı hakkında bilgi almak istiyorum.'],
    architectural: ['Mimari proje', 'Merhaba, mimari projem için teklif almak istiyorum.'],
    visualization: ['3D görselleştirme', 'Merhaba, projem için 3D görselleştirme teklifi almak istiyorum.'],
    kitchen: ['Mutfak yenileme', 'Merhaba, mutfağımı yenilemek istiyorum. İşin kapsamını ve maliyetini görüşebilir miyiz?'],
    facade: ['Dış cephe tasarımı', 'Merhaba, binamızın dış cephe tasarımı için teklif almak istiyorum.'],
  },
  en: {
    selling: ['Selling a property', 'Hello, I would like to sell my property. Could we discuss the next steps?'],
    buying: ['Buying a property', 'Hello, I am looking to buy a property. Could we discuss suitable options?'],
    renting: ['Renting a property', 'Hello, I am looking for a place to rent. Could we discuss options in my area and budget?'],
    valuation: ['Property market value', 'Hello, I would like an estimate of what my property could sell for.'],
    architectural: ['Architectural design', 'Hello, I would like a quote for architectural design. Could we discuss my project?'],
    visualization: ['3D visualization', 'Hello, I would like a quote for 3D visualization of my project.'],
    kitchen: ['Kitchen renovation', 'Hello, I would like to renovate my kitchen. Could we discuss the scope and cost?'],
    facade: ['Façade design', 'Hello, I would like a quote for the façade design of our building.'],
  },
  de: {
    selling: ['Immobilienverkauf', 'Guten Tag, ich möchte meine Immobilie verkaufen. Wie gehen wir am besten vor?'],
    buying: ['Immobilienkauf', 'Guten Tag, ich suche eine Immobilie zum Kauf. Können wir über passende Angebote sprechen?'],
    renting: ['Immobilie mieten', 'Hallo, ich möchte eine Immobilie mieten. Können wir passende Angebote in meiner Wunschlage und Preisklasse besprechen?'],
    valuation: ['Marktwert einer Immobilie', 'Guten Tag, ich möchte den möglichen Verkaufspreis meiner Immobilie einschätzen lassen.'],
    architectural: ['Architekturplanung', 'Guten Tag, ich hätte gerne ein Angebot für die Architekturplanung. Können wir mein Projekt besprechen?'],
    visualization: ['3D-Visualisierung', 'Guten Tag, ich hätte gerne ein Angebot für eine 3D-Visualisierung meines Projekts.'],
    kitchen: ['Küchenrenovierung', 'Guten Tag, ich möchte meine Küche renovieren. Können wir Umfang und Kosten besprechen?'],
    facade: ['Fassadengestaltung', 'Guten Tag, ich hätte gerne ein Angebot für die Gestaltung unserer Fassade.'],
  },
  ru: {
    selling: ['Продажа недвижимости', 'Здравствуйте! Хочу продать свою недвижимость. С чего начать?'],
    buying: ['Покупка недвижимости', 'Здравствуйте! Ищу недвижимость для покупки. Можем обсудить подходящие варианты?'],
    renting: ['Аренда недвижимости', 'Здравствуйте! Я ищу недвижимость в аренду. Можем обсудить варианты в нужном районе с учётом моего бюджета?'],
    valuation: ['Рыночная стоимость недвижимости', 'Здравствуйте! Хочу узнать, за сколько примерно можно продать мою недвижимость.'],
    architectural: ['Архитектурное проектирование', 'Здравствуйте! Хочу обсудить свой проект и узнать стоимость архитектурного проектирования.'],
    visualization: ['3D-визуализация', 'Здравствуйте! Хочу узнать стоимость 3D-визуализации моего проекта.'],
    kitchen: ['Ремонт кухни', 'Здравствуйте! Планирую ремонт кухни. Можем обсудить объём работ и стоимость?'],
    facade: ['Дизайн фасада', 'Здравствуйте! Хочу получить предложение по дизайну фасада нашего здания.'],
  },
  ar: {
    selling: ['بيع عقار', 'مرحبًا، أرغب في بيع عقاري. هل يمكننا مناقشة خطوات البيع؟'],
    buying: ['شراء عقار', 'مرحبًا، أبحث عن عقار للشراء. هل يمكننا مناقشة الخيارات المناسبة؟'],
    renting: ['استئجار عقار', 'مرحبًا، أبحث عن عقار للإيجار. هل يمكننا مناقشة الخيارات المناسبة للمنطقة والميزانية؟'],
    valuation: ['القيمة السوقية للعقار', 'مرحبًا، أود معرفة سعر البيع التقريبي لعقاري.'],
    architectural: ['تصميم معماري', 'مرحبًا، أرغب في مناقشة مشروعي والحصول على عرض سعر للتصميم المعماري.'],
    visualization: ['تصوّر ثلاثي الأبعاد', 'مرحبًا، أود الحصول على عرض سعر لإعداد تصوّر ثلاثي الأبعاد لمشروعي.'],
    kitchen: ['تجديد المطبخ', 'مرحبًا، أرغب في تجديد مطبخي. هل يمكننا مناقشة الأعمال المطلوبة وتكلفتها؟'],
    facade: ['تصميم الواجهات', 'مرحبًا، أود الحصول على عرض سعر لتصميم واجهة المبنى.'],
  },
  ur: {
    selling: ['جائیداد کی فروخت', 'السلام علیکم، مجھے اپنی جائیداد فروخت کرنی ہے۔ کیا ہم فروخت کے طریقہ کار پر بات کر سکتے ہیں؟'],
    buying: ['جائیداد کی خریداری', 'السلام علیکم، مجھے خریدنے کے لیے جائیداد کی تلاش ہے۔ کیا ہم مناسب آپشنز پر بات کر سکتے ہیں؟'],
    renting: ['کرائے کی پراپرٹی', 'السلام علیکم، میں کرائے پر جگہ تلاش کر رہا ہوں۔ کیا ہم میرے علاقے اور بجٹ کے مطابق دستیاب آپشنز پر بات کر سکتے ہیں؟'],
    valuation: ['جائیداد کی مارکیٹ قیمت', 'السلام علیکم، مجھے اپنی جائیداد کی متوقع فروخت کی قیمت کا اندازہ درکار ہے۔'],
    architectural: ['آرکیٹیکچرل ڈیزائن', 'السلام علیکم، مجھے اپنے منصوبے کے آرکیٹیکچرل ڈیزائن کی لاگت کا تخمینہ درکار ہے۔'],
    visualization: ['تھری ڈی منظرکشی', 'السلام علیکم، مجھے اپنے منصوبے کی تھری ڈی منظرکشی کے لیے قیمت کا تخمینہ درکار ہے۔'],
    kitchen: ['باورچی خانے کی تزئین و آرائش', 'السلام علیکم، مجھے اپنے باورچی خانے کی تزئین و آرائش کرانی ہے۔ کیا ہم کام کی تفصیل اور لاگت پر بات کر سکتے ہیں؟'],
    facade: ['بیرونی ڈیزائن', 'السلام علیکم، مجھے عمارت کے بیرونی حصے کے ڈیزائن کے لیے قیمت معلوم کرنی ہے۔'],
  },
}

export function homeIntent(language, requested) {
  if (typeof requested !== 'string') return null
  if (requested.startsWith('example:')) {
    const item = homeExamples(language).items.find(entry => entry.id === requested.slice(8))
    if (!item) return null
    const target = item.service === 'interior' ? 'interior_design'
      : item.service === 'realestate' ? 'renting' : item.service
    return { subject: item.title, message: item.message, target }
  }
  if (!Object.prototype.hasOwnProperty.call(targets, requested)) return null
  const locale = Object.prototype.hasOwnProperty.call(copy, language) ? copy[language] : copy.en
  const [subject, message] = locale[requested]
  return { subject, message, target: targets[requested] }
}

// Never pick an unrelated service when an administrator disables a category.
// Match stable IDs only. The registered value can be customized independently.
export function intentInterest(intent, interests) {
  if (!intent) return undefined
  const property = ['selling', 'buying', 'renting'].includes(intent.target)
  const byId = id => interests.find(item => item.id === id && item.enabled !== false)
  return byId(intent.target) || (property && byId('real_estate')) || byId('general')
}

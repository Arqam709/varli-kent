// Match only the original, published copy. Translations never identify a project.
// Keep legacy strings and the CMS source language intact for the editor.
const galleryPhrases = new Map()

function galleryPhrase(source, tr, en, de, ar, es, ru, zh, ja) {
  const copy = { tr, en, de, ar, es, ru, zh, ja }
  for (const key of Array.isArray(source) ? source : [source]) galleryPhrases.set(key, copy)
}

galleryPhrase('Marina 24',
  'Marina 24', 'Marina 24', 'Marina 24', 'مارينا 24',
  'Marina 24', 'Марина 24', 'Marina 24', 'Marina 24')
galleryPhrase('Marina 24 PROJESİ',
  'Marina 24 projesi', 'Marina 24 project', 'Projekt Marina 24', 'مشروع مارينا 24',
  'Proyecto Marina 24', 'Проект «Марина 24»', 'Marina 24 项目', 'Marina 24 プロジェクト')
galleryPhrase(['Feza Park Villaları', 'Feza park villaları'],
  'Feza Park Villaları', 'Feza Park Villas', 'Villen im Feza Park', 'فلل فيزا بارك',
  'Villas Feza Park', 'Виллы Feza Park', 'Feza Park 别墅', 'Feza Park ヴィラ')
galleryPhrase('HZ ALİ CAMİİ',
  'Hz. Ali Camii', 'Hazrat Ali Mosque', 'Hazret-Ali-Moschee', 'مسجد الإمام علي',
  'Mezquita de Alí', 'Мечеть Хазрата Али', '哈兹拉特·阿里清真寺', 'ハズラト・アリー・モスク')

galleryPhrase('İstanbul Büyükçekmece\nToplam Alan: 30.000m2 Arsa Üzerinde\nBağımsız Bölüm: 367 Konut ve Ticari Bölümler\nDaire Tipleri: 1+1, 2+1, 3+1, 4+1, 5+1',
  'Büyükçekmece, İstanbul\n30.000 m² arsa üzerinde 367 konut ve ticari birim.\nDaire tipleri 1+1, 2+1, 3+1, 4+1 ve 5+1.',
  'Büyükçekmece, Istanbul\n367 residential and commercial units on a 30,000 m² site.\nApartment layouts include 1+1, 2+1, 3+1, 4+1 and 5+1.',
  'Büyükçekmece, Istanbul\n367 Wohn- und Gewerbeeinheiten auf einem 30.000 m² großen Grundstück.\nWohnungsgrundrisse in den Varianten 1+1, 2+1, 3+1, 4+1 und 5+1.',
  'بويوك تشكمجه، إسطنبول\n367 وحدة سكنية وتجارية على أرض مساحتها 30,000 م².\nتتوفر الشقق بتصاميم 1+1 و2+1 و3+1 و4+1 و5+1.',
  'Büyükçekmece, Estambul\n367 viviendas y locales comerciales en una parcela de 30.000 m².\nPisos con distribuciones de 1+1, 2+1, 3+1, 4+1 y 5+1.',
  'Бююкчекмедже, Стамбул\nНа участке площадью 30 000 м² расположено 367 жилых и коммерческих помещений.\nПланировки квартир — 1+1, 2+1, 3+1, 4+1 и 5+1.',
  '伊斯坦布尔大切克梅杰区\n项目用地面积为 30,000 平方米，共有 367 个住宅及商业单元。\n住宅户型包括 1+1、2+1、3+1、4+1 和 5+1。',
  'イスタンブール、ビュユクチェクメジェ地区\n敷地面積は30,000 m²で、住戸と商業区画は合わせて367区画です。\n住戸の間取りは1+1、2+1、3+1、4+1、5+1の5種類です。')
galleryPhrase('İstanbul Büyükçekmece\nArsa Alanı: 30.000m2\n22 Adet 3 Farklı Tipte Villadan Oluşan Proje',
  'Büyükçekmece, İstanbul\n30.000 m² arsa üzerinde üç farklı tipte 22 villa.',
  'Büyükçekmece, Istanbul\n22 villas in three distinct designs on a 30,000 m² site.',
  'Büyükçekmece, Istanbul\n22 Villen in drei Varianten auf einem 30.000 m² großen Grundstück.',
  'بويوك تشكمجه، إسطنبول\n22 فيلا بثلاثة تصاميم مختلفة على أرض مساحتها 30,000 م².',
  'Büyükçekmece, Estambul\n22 villas de tres tipos en una parcela de 30.000 m².',
  'Бююкчекмедже, Стамбул\n22 виллы трёх типов на участке площадью 30 000 м².',
  '伊斯坦布尔大切克梅杰区\n项目用地面积为 30,000 平方米，共有 22 栋别墅，分为三种户型。',
  'イスタンブール、ビュユクチェクメジェ地区\n30,000 m²の敷地に、3タイプのヴィラを計22棟配置した計画です。')
galleryPhrase('İstanbul Büyükçekmece Muratçeşme\nArsa Alanı: 2201 m2',
  'Muratçeşme, Büyükçekmece, İstanbul\n2.201 m² arsa alanı',
  'Muratçeşme, Büyükçekmece, Istanbul\n2,201 m² site',
  'Muratçeşme, Büyükçekmece, Istanbul\n2.201 m² Grundstücksfläche',
  'مراد تشيشمه، بويوك تشكمجه، إسطنبول\nتبلغ مساحة الأرض 2,201 م².',
  'Muratçeşme, Büyükçekmece, Estambul\nParcela de 2201 m²',
  'Муратчешме, Бююкчекмедже, Стамбул\nПлощадь участка — 2 201 м²',
  '伊斯坦布尔大切克梅杰区穆拉特切什梅街区\n用地面积为 2,201 平方米。',
  'イスタンブール、ビュユクチェクメジェ地区ムラトチェシュメ\n敷地面積は2,201 m²です。')

galleryPhrase('3D DIŞ CEPHE TASARIMI',
  '3D dış cephe tasarımı', '3D façade design', 'Fassadengestaltung in 3D', 'تصميم الواجهة ثلاثي الأبعاد',
  'Diseño de fachada en 3D', '3D-дизайн фасада', '建筑立面三维设计', '外観の3Dデザイン')
galleryPhrase('3D DIŞ CEPHE TASARIMI 3 BLOK',
  'Üç blok için 3D dış cephe tasarımı', '3D façade design for three buildings', '3D-Fassadenentwurf für drei Gebäude', 'تصميم واجهات ثلاثة مبانٍ بتقنية ثلاثية الأبعاد',
  'Diseño de fachadas en 3D para tres edificios', '3D-дизайн фасадов трёх корпусов', '三栋建筑的立面三维设计', '3棟の建物の外観デザイン（3D）')
galleryPhrase('3D DIŞ CEPHE TASARIMI GECE',
  '3D dış cephe tasarımı · Gece görünümü', '3D façade design · Night view', '3D-Fassadenentwurf · Nachtansicht', 'تصميم الواجهة ثلاثي الأبعاد · مشهد ليلي',
  'Diseño de fachada en 3D · Vista nocturna', '3D-дизайн фасада · Ночной вид', '建筑立面三维设计 · 夜景', '外観の3Dデザイン・夜景')
galleryPhrase('3D DIŞ CEPHE OTEL TASARIMI',
  '3D otel cephesi tasarımı', '3D hotel façade design', '3D-Entwurf einer Hotelfassade', 'تصميم واجهة فندق بتقنية ثلاثية الأبعاد',
  'Diseño de fachada de hotel en 3D', '3D-дизайн фасада отеля', '酒店立面三维设计', 'ホテル外観の3Dデザイン')

galleryPhrase('Mutfak 3d Render Çalışması',
  'Mutfak · 3D görselleştirme', 'Kitchen · 3D rendering', 'Küche · 3D-Visualisierung', 'تصوّر ثلاثي الأبعاد للمطبخ',
  'Cocina · Visualización 3D', 'Кухня · 3D-визуализация', '厨房三维效果图', 'キッチンの3Dパース')
galleryPhrase(['Banyo 3d Render Çalışması', 'banyo 3d Render Çalışması'],
  'Banyo · 3D görselleştirme', 'Bathroom · 3D rendering', 'Bad · 3D-Visualisierung', 'تصوّر ثلاثي الأبعاد للحمّام',
  'Baño · Visualización 3D', 'Ванная комната · 3D-визуализация', '卫浴空间三维效果图', 'バスルームの3Dパース')
galleryPhrase('ofis 3d Render Çalışması',
  'Ofis · 3D görselleştirme', 'Office · 3D rendering', 'Büro · 3D-Visualisierung', 'تصوّر ثلاثي الأبعاد للمكتب',
  'Oficina · Visualización 3D', 'Офис · 3D-визуализация', '办公室三维效果图', 'オフィスの3Dパース')
galleryPhrase('TOPLANTI ODASI 3d Render Çalışması',
  'Toplantı odası · 3D görselleştirme', 'Meeting room · 3D rendering', 'Besprechungsraum · 3D-Visualisierung', 'تصوّر ثلاثي الأبعاد لغرفة الاجتماعات',
  'Sala de reuniones · Visualización 3D', 'Переговорная · 3D-визуализация', '会议室三维效果图', '会議室の3Dパース')
galleryPhrase('makam ODASI 3d Render Çalışması',
  'Yönetici odası · 3D görselleştirme', 'Executive office · 3D rendering', 'Leitungsbüro · 3D-Visualisierung', 'تصوّر ثلاثي الأبعاد لمكتب المدير',
  'Despacho de dirección · Visualización 3D', 'Кабинет руководителя · 3D-визуализация', '经理办公室三维效果图', '役員室の3Dパース')
galleryPhrase('mağaza 3d Render Çalışması',
  'Mağaza · 3D görselleştirme', 'Retail store · 3D rendering', 'Ladenlokal · 3D-Visualisierung', 'تصوّر ثلاثي الأبعاد للمتجر',
  'Tienda · Visualización 3D', 'Магазин · 3D-визуализация', '店铺三维效果图', '店舗の3Dパース')
galleryPhrase('salon 3d Render Çalışması',
  'Salon · 3D görselleştirme', 'Living room · 3D rendering', 'Wohnzimmer · 3D-Visualisierung', 'تصوّر ثلاثي الأبعاد لغرفة المعيشة',
  'Salón · Visualización 3D', 'Гостиная · 3D-визуализация', '客厅三维效果图', 'リビングの3Dパース')
galleryPhrase('balkon 3d Render Çalışması',
  'Balkon · 3D görselleştirme', 'Balcony · 3D rendering', 'Balkon · 3D-Visualisierung', 'تصوّر ثلاثي الأبعاد للشرفة',
  'Balcón · Visualización 3D', 'Балкон · 3D-визуализация', '阳台三维效果图', 'バルコニーの3Dパース')

export function galleryText(value, language, fallback) {
  let source
  if (typeof value === 'string') source = value
  else if (value && typeof value === 'object' && !Array.isArray(value)) {
    source = value.sourceLang ? value[value.sourceLang] : value.tr ?? value.en
  }
  const row = galleryPhrases.get(source)
  return row && Object.prototype.hasOwnProperty.call(row, language) ? row[language] : fallback
}

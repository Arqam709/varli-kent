// Static design concepts are local to the renovation page. They are never
// submitted to the CMS, attributed to staff or counted as completed work.
const renovationConcepts = [
  ['kitchen', 'renovationHero'],
  ['visualization', 'interiorHero'],
  ['facade', 'architectureHero'],
  ['homeHero'],
]

const renovationIdeas = {
  tr: [
    'Yenileme fikirleri', 'Örnek çalışmalar', 'Tasarım önerisi',
    ['Mutfak yenileme', 'Dolap ve tezgâh', 'Mevcut dolap gövdeleri sağlamsa kapaklar yenilenebilir. Açık renk tezgâh, mat yeşil kapaklar ve tezgâh altı çekmecelerle daha aydınlık, kullanışlı bir mutfak elde edilebilir.'],
    ['Salon düzenlemesi', 'Raf ve aydınlatma', 'Pencere önünü açık bırakan bir oturma düzeni gün ışığını içeri alır. Duvara özel raflar depolama sağlarken farklı yükseklikteki lambalar akşamları okuma ve dinlenme alanlarını ayırır.'],
    ['Dış cephe yenileme', 'Kaplama ve doğrama', 'Pencere ve balkonların mevcut aksları korunarak açık renk kaplama ile ahşap görünümlü yüzeyler bir arada kullanılabilir. Uygulamadan önce yalıtım ve bağlantı detayları yerinde incelenir.'],
    ['Bina girişi ve bahçe', 'Dış aydınlatma', 'Yol boyunca alçak armatürler basamakları ve dönüşleri görünür kılar. Giriş kapısını ve bitkileri vurgulayan sıcak ışık, pencerelere doğrudan yönelmeden bahçeye derinlik verir.'],
  ],
  en: [
    'Renovation ideas', 'Sample designs', 'Design concept',
    ['Kitchen refresh', 'Cabinets and worktops', 'If the cabinet frames are sound, the doors can be replaced on their own. A pale worktop, matt green fronts and deep drawers below the counter make the kitchen lighter and easier to use.'],
    ['Living room layout', 'Shelving and lighting', 'Keeping the windows clear brings in daylight. Built-in shelves add storage, while lamps at different heights define spaces for reading and relaxing after dark.'],
    ['Façade renovation', 'Cladding and windows', 'Light cladding and wood finishes can follow the existing lines of the windows and balconies. The insulation and fixings need an on-site check before installation.'],
    ['Entrance and garden', 'Outdoor lighting', 'Low path lights highlight steps and turns. Warm lighting on the doorway and planting adds depth to the garden without shining directly into the windows.'],
  ],
  de: [
    'Ideen für die Renovierung', 'Beispielentwürfe', 'Entwurf',
    ['Küche modernisieren', 'Fronten und Arbeitsplatte', 'Bei intakten Schrankkorpussen genügt oft ein Austausch der Fronten. Eine helle Arbeitsplatte, mattgrüne Türen und tiefe Auszüge machen die Küche freundlicher und praktischer.'],
    ['Wohnzimmer neu planen', 'Regale und Licht', 'Freie Fensterflächen lassen Tageslicht in den Raum. Einbauregale schaffen Stauraum. Leuchten in unterschiedlichen Höhen gliedern den Raum abends in Lese- und Ruhebereiche.'],
    ['Fassade erneuern', 'Verkleidung und Fenster', 'Helle Fassadenplatten und Flächen in Holzoptik greifen die vorhandenen Fenster- und Balkonachsen auf. Vor der Montage werden Dämmung und Befestigungen vor Ort geprüft.'],
    ['Eingang und Garten', 'Außenbeleuchtung', 'Niedrige Wegeleuchten markieren Stufen und Kurven. Warmes Licht am Eingang und an den Pflanzen gibt dem Garten Tiefe, ohne direkt in die Fenster zu strahlen.'],
  ],
  ar: [
    'أفكار للتجديد', 'نماذج تصميمية', 'تصوّر مقترح',
    ['تجديد المطبخ', 'الخزائن وسطح العمل', 'إذا كانت هياكل الخزائن سليمة فيمكن الاكتفاء بتغيير الأبواب. يمنح سطح العمل الفاتح والأبواب الخضراء المطفأة والأدراج العميقة المطبخ إشراقًا أكبر ويسهّل استخدامها يوميًا.'],
    ['إعادة ترتيب غرفة المعيشة', 'الرفوف والإضاءة', 'يسمح ترك المساحة أمام النوافذ خالية بدخول ضوء النهار. وتوفّر الرفوف المدمجة مساحة للتخزين، بينما تحدّد المصابيح على ارتفاعات مختلفة أماكن القراءة والاسترخاء مساءً.'],
    ['تجديد الواجهة', 'الكسوة والنوافذ', 'يمكن الجمع بين كسوة فاتحة وأسطح بمظهر الخشب مع الحفاظ على محاور النوافذ والشرفات الحالية. ويُفحص العزل ونقاط التثبيت في الموقع قبل التركيب.'],
    ['المدخل والحديقة', 'الإضاءة الخارجية', 'تُبرز المصابيح المنخفضة على طول الممر الدرجات والمنعطفات. وتضفي الإضاءة الدافئة على المدخل والنباتات عمقًا على الحديقة من دون توجيه الضوء إلى النوافذ.'],
  ],
  es: [
    'Ideas para reformar', 'Ejemplos de diseño', 'Propuesta de diseño',
    ['Reforma de cocina', 'Armarios y encimera', 'Si los muebles están en buen estado, basta con cambiar los frentes. Una encimera clara, puertas en verde mate y cajones profundos aportan luz y facilitan el uso diario.'],
    ['Distribución del salón', 'Estantes e iluminación', 'Dejar libres las ventanas permite aprovechar la luz natural. Las estanterías a medida añaden espacio de almacenaje y las lámparas a distintas alturas delimitan zonas de lectura y descanso por la noche.'],
    ['Renovación de fachada', 'Revestimiento y ventanas', 'Los revestimientos claros y los acabados en madera pueden seguir las líneas de las ventanas y los balcones existentes. Antes de la instalación se revisan el aislamiento y las fijaciones en obra.'],
    ['Entrada y jardín', 'Iluminación exterior', 'Las luminarias bajas señalan los escalones y las curvas del camino. La luz cálida sobre la puerta y las plantas da profundidad al jardín sin apuntar a las ventanas.'],
  ],
  ru: [
    'Идеи для ремонта', 'Примеры решений', 'Дизайн-концепция',
    ['Обновление кухни', 'Шкафы и столешница', 'Если корпуса шкафов в хорошем состоянии, можно заменить только фасады. Светлая столешница, матовые зелёные дверцы и глубокие ящики делают кухню светлее и удобнее.'],
    ['Планировка гостиной', 'Полки и освещение', 'Свободное пространство у окон пропускает больше дневного света. Встроенные полки дают место для хранения, а светильники на разной высоте выделяют зоны для чтения и отдыха по вечерам.'],
    ['Обновление фасада', 'Облицовка и окна', 'Светлую облицовку можно сочетать с отделкой под дерево, сохранив расположение окон и балконов. Перед монтажом на месте проверяют теплоизоляцию и крепления.'],
    ['Вход и сад', 'Наружное освещение', 'Низкие светильники вдоль дорожки обозначают ступени и повороты. Тёплая подсветка входа и растений придаёт саду глубину, а свет не попадает в окна.'],
  ],
  ur: [
    'تزئین و آرائش کے خیالات', 'نمونہ ڈیزائن', 'مجوزہ ڈیزائن',
    ['باورچی خانے کی تزئین و آرائش', 'الماریاں اور کاؤنٹر', 'اگر الماریوں کے ڈھانچے مضبوط ہیں تو صرف ان کے دروازے بدلے جا سکتے ہیں۔ ہلکے رنگ کے کاؤنٹر اور مدھم سبز دروازوں سے باورچی خانہ روشن لگتا ہے۔ نیچے گہری درازوں میں برتن آسانی سے رکھے جا سکتے ہیں۔'],
    ['بیٹھک کی ترتیب', 'شیلف اور روشنی', 'کھڑکیوں کے سامنے جگہ خالی رکھنے سے دن کی روشنی اندر آتی ہے۔ دیوار میں بنے شیلف پر سامان رکھا جا سکتا ہے۔ شام کو مختلف اونچائیوں پر لیمپ لگا کر پڑھنے اور آرام کرنے کی جگہیں الگ کی جا سکتی ہیں۔'],
    ['عمارت کے بیرونی حصے کی تجدید', 'بیرونی تہہ اور کھڑکیاں', 'کھڑکیوں اور بالکونیوں کی موجودہ ترتیب برقرار رکھتے ہوئے ہلکے رنگ کی بیرونی تہہ کے ساتھ لکڑی جیسی سطحیں استعمال کی جا سکتی ہیں۔ کام سے پہلے موقع پر حرارتی موصلیت اور جوڑوں کی جانچ ضروری ہے۔'],
    ['داخلی راستہ اور باغ', 'بیرونی روشنی', 'راستے کے ساتھ کم اونچائی پر لگی بتیاں سیڑھیوں اور موڑوں کو نمایاں کرتی ہیں۔ دروازے اور پودوں پر نرم زرد روشنی ڈالنے سے باغ میں گہرائی کا احساس ہوتا ہے اور روشنی براہ راست کھڑکیوں پر نہیں پڑتی۔'],
  ],
  zh: [
    '翻新灵感', '设计示例', '概念方案',
    ['厨房翻新', '橱柜与台面', '如果柜体结构完好，可以只更换柜门。浅色台面配哑光绿色柜门，让厨房更明亮。台面下的深抽屉方便收纳和取用厨具。'],
    ['客厅布局', '收纳架与照明', '窗前留出空间，让日光洒进室内。定制嵌入式搁架增加收纳空间，不同高度的灯具在夜晚划分出阅读区和休息区。'],
    ['建筑外立面翻新', '饰面与窗框', '延续原有窗户和阳台的排列，搭配浅色饰面和木纹材料。安装前需在现场检查保温层和连接件。'],
    ['入口与庭院', '户外照明', '沿小径布置低位灯，照亮台阶和转弯处。暖光勾勒出入口和绿植的轮廓，增添庭院的层次感，同时避免光线直射窗户。'],
  ],
  ja: [
    'リフォームのアイデア', 'デザイン例', 'コンセプト案',
    ['キッチンの改装', '収納と調理台', '収納の本体が傷んでいなければ、扉だけを交換できます。明るい色の天板にマットな緑の扉を合わせ、調理台の下に深い引き出しを設けると、明るく使いやすいキッチンになります。'],
    ['リビングの模様替え', '棚と照明', '窓の前を空けて自然光を取り入れ、造り付けの棚で収納を確保します。高さの異なる照明を組み合わせると、夜は読書の場所とくつろぐ場所を分けられます。'],
    ['外壁の改修', '外装材と窓枠', '既存の窓やバルコニーの配置を生かし、淡い色の外装材と木目調の仕上げを組み合わせます。施工前に現地で断熱材や固定部分の状態を確認します。'],
    ['エントランスと庭', '屋外照明', '通路には低い位置に照明を設け、段差や曲がり角を照らします。窓に光が直接入らないよう配慮しながら、玄関や植栽を暖かな光で照らすと庭に奥行きが生まれます。'],
  ],
}

// Only a successful, genuinely empty list can show the concepts. A failed
// request, or one containing only hidden or invalid media, stays empty.
export function renovationShowroom(language, records) {
  if (!Array.isArray(records)) return { images: [] }
  if (records.length) {
    const images = records.filter(item => item?.visible !== false && typeof item?.url === 'string' && item.url.trim())
    return { images }
  }
  const [label, heading, concept, ...copy] = renovationIdeas[language] || renovationIdeas.en
  const examples = renovationConcepts.map((assets, index) => {
    const [title, topic, detailText] = copy[index]
    const caption = concept + ' · ' + topic
    const slides = assets.map(asset => ({
      _id: 'concept-' + asset, serviceType: 'renovation', title, caption, detailText,
      url: '/images/' + asset + '.webp',
    }))
    return { ...slides[0], service: 'renovation', cover: slides[0], slides }
  })
  return { label, heading, examples, images: examples.flatMap(item => item.slides) }
}

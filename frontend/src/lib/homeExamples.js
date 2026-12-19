// Keep the six illustrative briefs in cover-sheet order, separate from published work.
const services = {
  cafe: 'interior',
  bath: 'renovation',
  villa: 'architecture',
  land: 'construction',
  site: 'construction',
  rental: 'realestate',
}

const copy = {
  es: {
    "label": "Proyecto de ejemplo",
    "intro": "Es un ejemplo de encargo; las imágenes son ilustrativas.",
    "back": "Volver a los proyectos",
    "next": "Siguiente proyecto",
    "quote": "Pedir presupuesto para un proyecto similar",
    "brief": "Necesidad",
    "approach": "Solución",
    "deliverable": "Entregables",
    "more": "Ver todos los proyectos",
    "less": "Ver menos",
    "items": {
      "cafe": {
        "title": "Interior de una cafetería de barrio",
        "brief": "Quienes recogen el café por la mañana y quienes se sientan deben compartir una entrada estrecha.",
        "approach": "Situamos la barra a lo largo de la pared, con la caja junto a la entrada y la recogida al fondo. Un banco bajo la ventana y mesas pequeñas que se pueden juntar dejan libre el paso.",
        "deliverable": "Plano de mobiliario, dibujos de la barra y propuesta de iluminación.",
        "message": "Hola, quisiera un presupuesto para el diseño y la distribución de mesas de mi cafetería."
      },
      "bath": {
        "title": "Reforma de baño",
        "brief": "En un baño pequeño hace falta ampliar la ducha y guardar las toallas y los artículos de limpieza.",
        "approach": "Aprovechamos el desagüe para una ducha con mampara de vidrio junto a la pared. Añadimos cajones bajo el lavabo y estantes estrechos detrás de la puerta.",
        "deliverable": "Plano acotado, despiece de azulejos y lista de materiales.",
        "message": "Hola, quiero renovar el baño. ¿Podemos hablar de una visita y del presupuesto?"
      },
      "villa": {
        "title": "Villa con jardín",
        "brief": "El salón y la cocina deben abrirse al jardín sin quedar a la vista desde la calle.",
        "approach": "Agrupamos entrada, escalera y almacén junto a la calle. La cocina y el salón comparten terraza y un alero protege del sol de verano.",
        "deliverable": "Plano de implantación, plantas y bocetos de fachada.",
        "message": "Hola, quisiera diseñar una villa con jardín en mi parcela. ¿Me enviarían un presupuesto?"
      },
      "land": {
        "title": "Permuta de suelo por viviendas",
        "brief": "El propietario quiere comparar las viviendas que le ofrecen varios constructores a cambio de una parte del terreno.",
        "approach": "Dibujamos una planta preliminar según la forma de la parcela y la normativa. Para cada propuesta comparamos superficie útil, altura y orientación de las viviendas asignadas al propietario.",
        "deliverable": "Planta preliminar y cuadro de reparto por propuesta.",
        "message": "Hola, me gustaría estudiar la posibilidad de recibir viviendas a cambio de mi terreno."
      },
      "site": {
        "title": "Coordinación de obra",
        "brief": "Los equipos de electricidad, fontanería y acabados deben avanzar sin esperas innecesarias en un edificio residencial.",
        "approach": "Ordenamos las tareas por vivienda y asignamos lugar y fecha a cada equipo. Antes de cerrar las paredes registramos las revisiones de cables y tuberías y comunicamos los pendientes.",
        "deliverable": "Calendario semanal, informe fotográfico y lista de tareas pendientes.",
        "message": "Hola, necesito un presupuesto para planificar y coordinar los equipos de obra."
      },
      "rental": {
        "title": "Búsqueda de inquilinos",
        "brief": "El propietario necesita fijar un alquiler razonable y apenas tiene tiempo para organizar visitas.",
        "approach": "Comparamos pisos cercanos por superficie, planta y antigüedad. El anuncio indica alquiler, gastos de comunidad y fecha de entrada. Agrupamos las visitas según la disponibilidad del propietario.",
        "deliverable": "Comparativa de alquileres, borrador del anuncio y calendario de visitas.",
        "message": "Hola, quisiera ayuda para encontrar inquilinos para mi piso."
      }
    }
  },
  zh: {
    "label": "示例项目",
    "intro": "此为示例项目，图片仅供参考。",
    "back": "返回项目列表",
    "next": "下一个项目",
    "quote": "获取同类项目报价",
    "brief": "需求",
    "approach": "方案",
    "deliverable": "交付内容",
    "more": "查看全部项目",
    "less": "收起",
    "items": {
      "cafe": {
        "title": "社区咖啡馆室内设计",
        "brief": "早上外带和堂食的客人需要顺畅通过同一个狭窄入口。",
        "approach": "沿墙布置吧台，收银台靠近入口，取餐点设在另一端。窗下安排固定长椅，配上可拼接小桌，留出通道。",
        "deliverable": "家具布置图、吧台图纸及照明建议。",
        "message": "您好，我想了解咖啡馆室内设计和座位布局的报价。"
      },
      "bath": {
        "title": "浴室翻新",
        "brief": "小浴室需要扩大淋浴区，同时收纳毛巾和清洁用品。",
        "approach": "根据现有排水口设置沿墙玻璃淋浴间，在洗手盆下安装抽屉柜，门后增加窄架。",
        "deliverable": "带尺寸的布置图、瓷砖排版图和材料清单。",
        "message": "您好，想翻新浴室，可以聊聊上门勘察与费用吗？"
      },
      "villa": {
        "title": "花园别墅设计",
        "brief": "客厅与厨房通向花园，同时避免从街道看见室内。",
        "approach": "把入口、楼梯和储物间集中在临街一侧。客厅与厨房共用露台，花园一侧增加挑檐遮挡夏日阳光。",
        "deliverable": "总平面图、各层平面图及外立面草图。",
        "message": "您好，我打算在自己的地块上建花园别墅，请提供设计报价。"
      },
      "land": {
        "title": "以土地置换新房",
        "brief": "业主希望比较不同开发商以部分土地权益换取新房的方案。",
        "approach": "根据地块形状与规划要求绘制初步平面图，逐一比较各方案分配给业主的房屋使用面积、楼层和朝向。",
        "deliverable": "初步平面图和各方案房屋分配对照表。",
        "message": "您好，我想了解用土地置换新房的可行性。"
      },
      "site": {
        "title": "施工现场协调",
        "brief": "住宅楼的电气、管道和精装团队需要衔接作业，避免互相等待。",
        "approach": "逐户安排工序和团队进场时间，封墙前记录电线与管道检查结果，向责任团队反馈待办项。",
        "deliverable": "周进度计划、现场照片报告和待办清单。",
        "message": "您好，我想咨询施工进度规划和现场协调的费用。"
      },
      "rental": {
        "title": "寻找租户",
        "brief": "业主需要确定合理租金，但能配合带看的时间有限。",
        "approach": "按面积、楼层和楼龄对比周边公寓。房源说明中明确租金、物业费和入住日期，再根据业主时间集中安排带看。",
        "deliverable": "租金对照表、房源文案和带看时间表。",
        "message": "您好，希望能为我的公寓寻找合适的租户。"
      }
    }
  },
  ja: {
    "label": "事例サンプル",
    "intro": "これはサンプルの事例です。画像はイメージです。",
    "back": "事例一覧に戻る",
    "next": "次の事例",
    "quote": "同様の工事の見積もりを依頼",
    "brief": "ご要望",
    "approach": "ご提案",
    "deliverable": "お渡しするもの",
    "more": "すべての事例を見る",
    "less": "閉じる",
    "items": {
      "cafe": {
        "title": "街角のカフェの内装設計",
        "brief": "朝のテイクアウトと店内のお客様が、狭い入口ですれ違えるようにします。",
        "approach": "壁沿いのカウンターは入口側にレジ、奥に商品のお渡し口を配置。窓辺の造り付けベンチと組み合わせ自在の小さなテーブルで通路を確保します。",
        "deliverable": "家具配置図、カウンター図面、照明プラン。",
        "message": "カフェの内装と客席配置の見積もりをお願いします。"
      },
      "bath": {
        "title": "浴室の改装",
        "brief": "狭い浴室でもシャワーを広く取り、タオルや洗剤の収納を確保します。",
        "approach": "既存の排水位置に合わせ、壁際にガラスで仕切ったシャワーを設置。洗面台下には引き出し、扉の裏には薄型の棚を設けます。",
        "deliverable": "寸法入り平面図、タイル割付図、材料リスト。",
        "message": "浴室の改装について、現地調査と費用を相談したいです。"
      },
      "villa": {
        "title": "庭のある邸宅",
        "brief": "リビングとキッチンを庭に開きながら、通りからの視線を遮ります。",
        "approach": "玄関、階段、収納を道路側にまとめ、リビングとキッチンを同じテラスへつなげます。庭側には夏の日差しを遮る軒を設けます。",
        "deliverable": "配置図、各階の平面図、外観スケッチ。",
        "message": "所有地に庭付きの家を設計したいです。見積もりをお願いします。"
      },
      "land": {
        "title": "土地の等価交換",
        "brief": "土地の一部と引き換えに受け取る住戸を、建設会社ごとに比較したいというご相談です。",
        "approach": "敷地形状と法規に合わせて平面図のたたき台を作り、所有者に割り当てられる住戸の専有面積、階数、方角を各社の案で比較します。",
        "deliverable": "概略平面図と各提案の住戸配分比較表。",
        "message": "土地の等価交換で住戸を受け取る方法を相談したいです。"
      },
      "site": {
        "title": "現場管理",
        "brief": "集合住宅の電気・給排水・仕上げ工事で待ち時間を減らします。",
        "approach": "住戸ごとに作業順と担当日時を決めます。壁を閉じる前に配線や配管の確認結果を記録し、残工事を担当者に共有します。",
        "deliverable": "週間工程表、写真付きの進捗報告、残工事一覧。",
        "message": "工程管理と現場の調整業務の見積もりをお願いします。"
      },
      "rental": {
        "title": "入居者募集",
        "brief": "適切な賃料を決めたい一方で、内見に対応できる時間が限られています。",
        "approach": "近隣の物件を面積、階数、築年数で比較。募集内容に賃料、管理費、入居可能日を明記し、所有者のご都合に合わせて内見をまとめます。",
        "deliverable": "賃料比較表、募集広告の原稿、内見日程表。",
        "message": "所有する物件の入居者募集をお願いしたいです。"
      }
    }
  },
  tr: {
    label: 'Örnek çalışma',
    intro: 'Çalışmalar ve görseller örnek amaçlıdır.',
    back: 'Tüm çalışmalara dön',
    next: 'Sıradaki çalışma',
    quote: 'Benzer bir iş için teklif iste',
    brief: 'İhtiyaç',
    approach: 'Çözüm',
    deliverable: 'Teslim kapsamı',
    more: 'Tüm projeleri gör',
    less: 'Daha az göster',
    items: {
      cafe: {
        title: 'Semt kafesi iç tasarımı',
        brief: 'Sabah kahvesini alıp çıkanlarla içeride oturanlar aynı dar girişten rahatça geçebilmeli.',
        approach: 'Tezgâhı duvar boyunca uzatıp kasayı girişe, kahve teslim noktasını diğer uca alıyoruz. Pencere önünde sabit bir bank ve gerektiğinde birleştirilebilen küçük masalarla geçiş yolunu açık tutuyoruz.',
        deliverable: 'Mobilya yerleşim planı, tezgâh çizimleri ve aydınlatma önerileri hazırlıyoruz.',
        message: 'Merhaba, kafemin iç tasarımı ve oturma düzeni için teklif almak istiyorum.',
      },
      bath: {
        title: 'Banyo yenileme',
        brief: 'Dar bir banyoda duş alanını genişletirken havlu ve temizlik malzemelerine de yer açmak gerekiyor.',
        approach: 'Mevcut giderin konumuna göre duvar boyunca cam bölmeli bir duş planlıyoruz. Lavabonun altına çekmeceli bir dolap, kapının arkasına dar raflar yerleştiriyoruz.',
        deliverable: 'Ölçülü yerleşim planını, seramik döşeme çizimini ve malzeme listesini sunuyoruz.',
        message: 'Merhaba, banyomu yenilemek istiyorum. Keşif ve maliyeti konuşabilir miyiz?',
      },
      villa: {
        title: 'Bahçeli villa projesi',
        brief: 'Salon ve mutfak bahçeye açılırken evin içi sokaktan görünmemeli.',
        approach: 'Giriş, merdiven ve depoyu sokak cephesinde topluyoruz. Salonu ve mutfağı aynı terasa açıyor, yaz güneşini kesmek için bahçe cephesine saçak ekliyoruz.',
        deliverable: 'Yapının arsadaki konumunu gösteren vaziyet planı, kat planları ve cephe taslakları hazırlıyoruz.',
        message: 'Merhaba, arsamda bahçeli bir villa tasarlatmak istiyorum. Proje teklifinizi alabilir miyim?',
      },
      land: {
        title: 'Kat karşılığı arsa',
        brief: 'Arsa sahibi, kat karşılığı tekliflerde kendisine hangi dairelerin kalacağını karşılaştırmak istiyor.',
        approach: 'İmar koşullarını ve parselin biçimini dikkate alarak örnek bir kat planı çiziyoruz. Her teklifte arsa sahibine önerilen daireleri net alan, kat ve cephe açısından karşılaştırıyoruz.',
        deliverable: 'Ön yerleşim çizimini ve alternatif paylaşım tablolarını sunuyoruz.',
        message: 'Merhaba, arsam için kat karşılığı seçeneklerini değerlendirmek istiyorum.',
      },
      site: {
        title: 'Şantiye yönetimi',
        brief: 'Konut şantiyesinde tesisat ve ince iş ekiplerinin birbirini beklemeden çalışabilmesi gerekiyor.',
        approach: 'İşleri daire bazında sıralıyor, her ekibin hangi alanda ne zaman çalışacağını belirliyoruz. Duvarlar kapanmadan önce tesisat kontrollerini kaydediyor, eksikleri sorumlu ekibe iletiyoruz.',
        deliverable: 'Haftalık iş programı, fotoğraflı ilerleme raporu ve eksik işler listesi hazırlıyoruz.',
        message: 'Merhaba, şantiyemde iş programı ve ekip koordinasyonu için teklif almak istiyorum.',
      },
      rental: {
        title: 'Daireye kiracı bulma',
        brief: 'Ev sahibi, dairesi için uygun bir kira belirlemek ve gösterimleri sınırlı saatlere sığdırmak istiyor.',
        approach: 'Yakın çevredeki benzer daireleri büyüklük, kat ve bina yaşına göre karşılaştırıyoruz. İlanda kira, aidat ve taşınma tarihini netleştiriyor, gösterimleri ev sahibinin uygun olduğu saatlerde topluyoruz.',
        deliverable: 'Emsal kira tablosunu, ilan taslağını ve gösterim takvimini paylaşıyoruz.',
        message: 'Merhaba, daireme kiracı bulmak için destek almak istiyorum.',
      },
    },
  },
  en: {
    label: 'Sample project',
    intro: 'This is a sample brief with illustrative images.',
    back: 'Back to all projects',
    next: 'Next project',
    quote: 'Request a quote for similar work',
    brief: 'The brief',
    approach: 'Our approach',
    deliverable: 'What you receive',
    more: 'View all projects',
    less: 'Show less',
    items: {
      cafe: {
        title: 'Neighbourhood café',
        brief: 'People picking up their morning coffee and guests heading to a table need to share a narrow entrance.',
        approach: 'We run the counter along the wall with ordering near the door and collection at the far end. A window bench and small tables that fit together keep the aisle clear.',
        deliverable: 'We provide a furniture layout, counter drawings and lighting suggestions.',
        message: 'Hello, I’d like a quote for the interior design and seating layout of my café.',
      },
      bath: {
        title: 'Bathroom renovation',
        brief: 'A narrow bathroom needs a larger shower and more room for towels and cleaning supplies.',
        approach: 'We position a glass-screened shower along one wall to suit the existing drain. Drawers under the basin and shallow shelves behind the door add storage.',
        deliverable: 'We provide a dimensioned floor plan, a tile layout and a materials list.',
        message: 'Hello, I’d like to renovate my bathroom. Could we discuss a site visit and costs?',
      },
      villa: {
        title: 'Villa with a garden',
        brief: 'The living room and kitchen should open onto the garden while staying private from the street.',
        approach: 'We group the entrance, stairs and storage along the street side. The kitchen and living room share a terrace with a roof overhang for summer shade.',
        deliverable: 'We prepare a site plan showing the house on the plot, floor plans and preliminary elevations.',
        message: 'Hello, I’d like a quote for designing a villa with a garden on my plot.',
      },
      land: {
        title: 'Land for apartments',
        brief: 'A landowner wants to compare the apartments on offer from developers in exchange for a share of the land.',
        approach: 'We sketch a typical floor layout based on the planning rules and the shape of the plot. We then compare the proposed apartments side by side by usable area, floor and orientation.',
        deliverable: 'We provide the preliminary layout and a table of apartment allocations for each proposal.',
        message: 'Hello, I’d like to explore developing my land in exchange for apartments.',
      },
      site: {
        title: 'Site management',
        brief: 'Plumbing, electrical and finishing crews need to stay on schedule without getting in each other’s way.',
        approach: 'We sequence work by apartment and assign each crew a time and place. Before the walls are closed up, we record inspections and flag outstanding work for the relevant crew.',
        deliverable: 'We prepare a weekly work schedule, a progress report with photos and a list of outstanding tasks.',
        message: 'Hello, I’d like a quote for scheduling work and coordinating the crews on my site.',
      },
      rental: {
        title: 'Finding a tenant',
        brief: 'The owner needs to set a suitable rent and fit viewings into a few available time slots.',
        approach: 'We compare similar apartments nearby by size, floor and building age. We state rent, building fees and the move-in date in the listing and group visits around the owner’s schedule.',
        deliverable: 'We share a rent comparison, a draft listing and a viewing schedule.',
        message: 'Hello, I’d like help finding a tenant for my apartment.',
      },
    },
  },
  de: {
    label: 'Beispielprojekt',
    intro: 'Dieses Beispiel zeigt eine mögliche Aufgabenstellung mit Bildern zur Veranschaulichung.',
    back: 'Zurück zu allen Projekten',
    next: 'Nächstes Projekt',
    quote: 'Angebot für ein ähnliches Projekt anfragen',
    brief: 'Aufgabe',
    approach: 'Unser Ansatz',
    deliverable: 'Leistungsumfang',
    more: 'Alle Projekte ansehen',
    less: 'Weniger anzeigen',
    items: {
      cafe: {
        title: 'Café im Viertel',
        brief: 'Durch den schmalen Eingang kommen morgens sowohl Gäste, die bleiben, als auch solche, die ihren Kaffee mitnehmen.',
        approach: 'Wir planen die Theke entlang der Wand, mit der Kasse nahe der Tür und der Ausgabe am anderen Ende. Eine Bank am Fenster und kleine, kombinierbare Tische halten den Durchgang frei.',
        deliverable: 'Wir erstellen einen Möblierungsplan, Zeichnungen für die Theke und Vorschläge zur Beleuchtung.',
        message: 'Guten Tag, ich hätte gerne ein Angebot für die Innenraumgestaltung und die Sitzplanung meines Cafés.',
      },
      bath: {
        title: 'Badsanierung',
        brief: 'In einem schmalen Bad sollen eine größere Dusche und mehr Stauraum für Handtücher und Putzmittel Platz finden.',
        approach: 'Wir richten die Dusche mit Glasabtrennung an einer Wand nach dem vorhandenen Abfluss aus. Unter das Waschbecken kommen Schubladen, hinter die Tür schmale Regale.',
        deliverable: 'Sie erhalten einen bemaßten Grundriss, einen Fliesenverlegeplan und eine Materialliste.',
        message: 'Guten Tag, ich möchte mein Bad sanieren. Können wir einen Besichtigungstermin und die Kosten besprechen?',
      },
      villa: {
        title: 'Villa mit Garten',
        brief: 'Wohnzimmer und Küche sollen sich zum Garten öffnen und zugleich vor Blicken von der Straße geschützt sein.',
        approach: 'Wir platzieren Eingang, Treppe und Abstellraum auf der Straßenseite. Küche und Wohnzimmer öffnen sich zu einer gemeinsamen Terrasse, die ein Dachüberstand im Sommer beschattet.',
        deliverable: 'Wir erstellen einen Lageplan mit der Position des Hauses, Grundrisse und erste Fassadenansichten.',
        message: 'Guten Tag, ich hätte gerne ein Angebot für die Planung einer Villa mit Garten auf meinem Grundstück.',
      },
      land: {
        title: 'Grundstück gegen Wohnungen',
        brief: 'Ein Eigentümer möchte vergleichen, welche Wohnungen ihm Bauträger im Gegenzug für Grundstücksanteile anbieten.',
        approach: 'Wir skizzieren einen möglichen Etagenplan auf Grundlage der Bauvorgaben und des Grundstückszuschnitts. Dann vergleichen wir die angebotenen Wohnungen nach Wohnfläche, Geschoss und Ausrichtung.',
        deliverable: 'Sie erhalten die Grundrissskizze und für jedes Angebot eine Tabelle zur Aufteilung der Wohnungen.',
        message: 'Guten Tag, ich möchte die Möglichkeiten für eine Bebauung meines Grundstücks im Tausch gegen Wohnungen besprechen.',
      },
      site: {
        title: 'Bauleitung',
        brief: 'Die Teams für Haustechnik und Innenausbau sollen ohne gegenseitige Wartezeiten arbeiten können.',
        approach: 'Wir legen für jede Wohnung fest, welches Gewerk wann zum Einsatz kommt. Bevor die Wände geschlossen werden, dokumentieren wir die Prüfung der Installationen und melden offene Punkte an das zuständige Team.',
        deliverable: 'Wir erstellen einen Wochenplan, einen Fortschrittsbericht mit Fotos und eine Liste offener Arbeiten.',
        message: 'Guten Tag, ich hätte gerne ein Angebot für die Terminplanung und die Koordination der Gewerke auf meiner Baustelle.',
      },
      rental: {
        title: 'Wohnung vermieten',
        brief: 'Der Eigentümer möchte eine passende Miete festlegen und hat nur wenig Zeit für Besichtigungen.',
        approach: 'Wir vergleichen Wohnungen in der Nähe nach Größe, Etage und Baujahr. Im Inserat nennen wir Miete, Nebenkosten und Einzugstermin und bündeln die Besichtigungen zu passenden Zeiten.',
        deliverable: 'Sie erhalten einen Mietvergleich, einen Entwurf für das Inserat und einen Besichtigungsplan.',
        message: 'Guten Tag, ich suche Unterstützung bei der Vermietung meiner Wohnung.',
      },
    },
  },
  ru: {
    label: 'Пример проекта',
    intro: 'Здесь приведён пример задачи с иллюстрациями.',
    back: 'Ко всем проектам',
    next: 'Следующий проект',
    quote: 'Узнать стоимость похожего проекта',
    brief: 'Задача',
    approach: 'Решение',
    deliverable: 'Что вы получите',
    more: 'Все проекты',
    less: 'Свернуть',
    items: {
      cafe: {
        title: 'Кафе у дома',
        brief: 'По утрам у узкого входа в кафе встречаются гости, которые забегают за кофе с собой, и те, кто идёт к столикам.',
        approach: 'Размещаем стойку вдоль стены, кассу у входа, а выдачу заказов на другом конце стойки. Чтобы освободить проход, ставим у окна скамью и небольшие столики, которые можно сдвигать.',
        deliverable: 'Готовим план расстановки мебели, чертежи стойки и рекомендации по освещению.',
        message: 'Здравствуйте! Хочу узнать стоимость дизайна интерьера и планировки зала для моего кафе.',
      },
      bath: {
        title: 'Ремонт ванной',
        brief: 'В узкой ванной нужно расширить душевую зону и найти место для полотенец и бытовой химии.',
        approach: 'Планируем душевую со стеклянной перегородкой вдоль стены с учётом положения слива. Под раковиной ставим тумбу с ящиками, а за дверью размещаем неглубокие полки.',
        deliverable: 'Готовим план с размерами, схему раскладки плитки и список материалов.',
        message: 'Здравствуйте! Планирую ремонт ванной. Можно обсудить выезд на замер и стоимость работ?',
      },
      villa: {
        title: 'Вилла с садом',
        brief: 'Из гостиной и кухни нужен выход в сад, но с улицы комнаты не должны просматриваться.',
        approach: 'Со стороны улицы размещаем вход, лестницу и кладовую. Из кухни и гостиной делаем выход на общую террасу, а для защиты от летнего солнца предусматриваем свес крыши.',
        deliverable: 'Готовим схему расположения дома на участке, поэтажные планы и эскизы фасадов.',
        message: 'Здравствуйте! Хочу узнать стоимость проекта виллы с садом для моего участка.',
      },
      land: {
        title: 'Участок в обмен на квартиры',
        brief: 'Владелец участка хочет сравнить квартиры, которые застройщики предлагают в обмен на долю земли.',
        approach: 'С учётом формы участка и градостроительных ограничений намечаем план типового этажа. Сравниваем квартиры в каждом предложении по полезной площади, этажу и ориентации окон.',
        deliverable: 'Готовим эскиз планировки и таблицы распределения квартир по каждому варианту.',
        message: 'Здравствуйте! Хочу обсудить застройку своего участка в обмен на квартиры.',
      },
      site: {
        title: 'Управление стройкой',
        brief: 'На стройке жилого дома нужно согласовать работу монтажников и отделочников, чтобы бригады не простаивали.',
        approach: 'Составляем график работ по квартирам и закрепляем за каждой бригадой участок и сроки. До зашивки стен фиксируем результаты проверки коммуникаций и передаём замечания ответственным за работы.',
        deliverable: 'Составляем недельный график, фотоотчёт о ходе работ и список незавершённых задач.',
        message: 'Здравствуйте! Хочу узнать стоимость планирования работ и координации бригад на моей стройке.',
      },
      rental: {
        title: 'Поиск арендатора',
        brief: 'Владельцу нужно определить ставку аренды и уложиться в ограниченное время для показов.',
        approach: 'Сравниваем похожие квартиры в районе по площади, этажу и возрасту дома. В объявлении указываем арендную плату, расходы на содержание дома и дату заселения, а показы планируем на удобное для владельца время.',
        deliverable: 'Предоставляем сравнение арендных ставок, текст объявления и график показов.',
        message: 'Здравствуйте! Помогите, пожалуйста, найти арендатора для моей квартиры.',
      },
    },
  },
  ar: {
    label: 'نموذج مشروع',
    intro: 'هذا مثال افتراضي والصور للتوضيح.',
    back: 'العودة إلى جميع المشاريع',
    next: 'المشروع التالي',
    quote: 'اطلب عرض سعر لمشروع مشابه',
    brief: 'المطلوب',
    approach: 'الحل المقترح',
    deliverable: 'ما نقدّمه',
    more: 'عرض جميع المشاريع',
    less: 'عرض أقل',
    items: {
      cafe: {
        title: 'تصميم مقهى الحي',
        brief: 'يحتاج زبائن الصباح إلى استلام قهوتهم عند المدخل الضيق دون إعاقة المتجهين إلى الطاولات.',
        approach: 'نضع منضدة الخدمة بمحاذاة الجدار، مع نقطة الطلب قرب الباب ونقطة الاستلام عند الطرف الآخر. ونترك الممر مفتوحًا بوضع مقعد طويل عند النافذة وطاولات صغيرة يمكن ضمّها معًا.',
        deliverable: 'نعدّ مخطط توزيع الأثاث ورسومات منضدة الخدمة ومقترحات للإضاءة.',
        message: 'مرحبًا، أود الحصول على عرض سعر للتصميم الداخلي للمقهى وتوزيع أماكن الجلوس.',
      },
      bath: {
        title: 'تجديد الحمّام',
        brief: 'المطلوب توسيع مساحة الاستحمام في حمّام ضيّق مع توفير مكان للمناشف ومواد التنظيف.',
        approach: 'نخصّص مساحة للاستحمام بمحاذاة الجدار مع حاجز زجاجي يراعي موقع فتحة التصريف. ونضع خزانة بأدراج تحت المغسلة ورفوفًا قليلة العمق خلف الباب.',
        deliverable: 'نقدّم مخططًا بالأبعاد ورسمًا لتوزيع البلاط وقائمة بالمواد.',
        message: 'مرحبًا، أرغب في تجديد الحمّام. هل يمكننا مناقشة موعد المعاينة والتكلفة؟',
      },
      villa: {
        title: 'فيلا بحديقة',
        brief: 'المطلوب أن تنفتح غرفة المعيشة والمطبخ على الحديقة مع الحفاظ على خصوصية المنزل من جهة الشارع.',
        approach: 'نضع المدخل والدرج والمخزن على جانب الشارع. ونفتح المطبخ وغرفة المعيشة على شرفة مشتركة يظلّلها امتداد السقف صيفًا.',
        deliverable: 'نعدّ مخططًا يبيّن موقع الفيلا على الأرض ومخططات الطوابق ورسومات أولية للواجهات.',
        message: 'مرحبًا، أود الحصول على عرض سعر لتصميم فيلا بحديقة على أرضي.',
      },
      land: {
        title: 'أرض مقابل شقق',
        brief: 'يرغب مالك الأرض في مقارنة الشقق التي يعرضها المطوّرون عليه مقابل حصّة من أرضه.',
        approach: 'نرسم تصورًا مبدئيًا لتوزيع الشقق في طابق نموذجي وفق اشتراطات البناء وشكل الأرض. ونقارن الشقق المقترحة للمالك في كل عرض من حيث المساحة الصافية والطابق واتجاه الواجهة.',
        deliverable: 'نقدّم المخطط المبدئي وجداول تبيّن توزيع الشقق في كل عرض.',
        message: 'مرحبًا، أرغب في بحث خيارات تطوير أرضي مقابل شقق.',
      },
      site: {
        title: 'إدارة موقع البناء',
        brief: 'تحتاج فرق التمديدات والتشطيبات في المبنى السكني إلى تنسيق أعمالها لتفادي تعطّل أي فريق.',
        approach: 'نرتّب الأعمال في كل شقة ونحدّد لكل فريق مكان العمل وموعده. وقبل إغلاق الجدران نوثّق فحص التمديدات ونرسل الملاحظات إلى الفريق المسؤول.',
        deliverable: 'نعدّ جدول عمل أسبوعيًا وتقريرًا مصوّرًا عن سير العمل وقائمة بالمهام المتبقية.',
        message: 'مرحبًا، أود الحصول على عرض سعر لجدولة الأعمال وتنسيق الفرق في موقع البناء.',
      },
      rental: {
        title: 'البحث عن مستأجر',
        brief: 'يريد المالك تحديد إيجار مناسب للشقة وتنظيم المعاينات ضمن أوقات فراغه المحدودة.',
        approach: 'نقارن الشقق المشابهة في الحي بحسب المساحة والطابق وعمر المبنى. ونوضّح في الإعلان قيمة الإيجار ورسوم المبنى وموعد السكن، ثم نجمع الزيارات في الأوقات التي تناسب المالك.',
        deliverable: 'نقدّم جدولًا لمقارنة الإيجارات ومسودة الإعلان ومواعيد المعاينات.',
        message: 'مرحبًا، أحتاج إلى مساعدتكم في العثور على مستأجر لشقتي.',
      },
    },
  },
  ur: {
    label: 'نمونہ منصوبہ',
    intro: 'یہ ایک فرضی مثال ہے اور تصاویر صرف وضاحت کے لیے ہیں۔',
    back: 'تمام منصوبوں پر واپس جائیں',
    next: 'اگلا منصوبہ',
    quote: 'ایسے ہی کام کا تخمینہ لیں',
    brief: 'ضرورت',
    approach: 'مجوزہ حل',
    deliverable: 'آپ کو کیا ملے گا',
    more: 'تمام منصوبے دیکھیں',
    less: 'کم دکھائیں',
    items: {
      cafe: {
        title: 'محلے کے کیفے کا ڈیزائن',
        brief: 'کیفے کے تنگ داخلی راستے سے صبح کافی لے جانے والے اور اندر بیٹھنے والے گاہک آسانی سے گزر سکیں۔',
        approach: 'ہم دیوار کے ساتھ کاؤنٹر اس طرح رکھتے ہیں کہ آرڈر دروازے کے پاس دیا جائے اور کافی دوسرے سرے سے ملے۔ راستہ کھلا رکھنے کے لیے کھڑکی کے پاس بینچ اور چھوٹی میزیں رکھتے ہیں جنہیں ضرورت کے مطابق جوڑا جا سکتا ہے۔',
        deliverable: 'ہم فرنیچر کی ترتیب کا نقشہ، کاؤنٹر کی ڈرائنگ اور روشنی کے لیے تجاویز تیار کرتے ہیں۔',
        message: 'السلام علیکم، مجھے اپنے کیفے کے اندرونی ڈیزائن اور نشستوں کی ترتیب کے لیے تخمینہ درکار ہے۔',
      },
      bath: {
        title: 'باتھ روم کی تزئین',
        brief: 'تنگ باتھ روم میں شاور کی جگہ بڑھانے کے ساتھ تولیوں اور صفائی کے سامان کے لیے بھی جگہ چاہیے۔',
        approach: 'ہم پانی کی نکاسی کی موجودہ جگہ کو مدنظر رکھتے ہوئے دیوار کے ساتھ شاور کے لیے شیشے کی اوٹ تجویز کرتے ہیں۔ سامان رکھنے کے لیے بیسن کے نیچے درازیں اور دروازے کے پیچھے کم گہرائی والے شیلف لگاتے ہیں۔',
        deliverable: 'ہم پیمائش کے ساتھ نقشہ، ٹائلیں لگانے کی ترتیب اور سامان کی فہرست فراہم کرتے ہیں۔',
        message: 'السلام علیکم، مجھے اپنے باتھ روم کی تزئین کرانی ہے۔ کیا ہم معائنے اور خرچ پر بات کر سکتے ہیں؟',
      },
      villa: {
        title: 'باغ والا ولا',
        brief: 'بیٹھک اور باورچی خانے سے باغ میں براہ راست جانے کا راستہ ہو اور سڑک سے گھر کے اندر کا منظر نظر نہ آئے۔',
        approach: 'ہم داخلی دروازہ، سیڑھیاں اور اسٹور سڑک کی جانب رکھتے ہیں۔ بیٹھک اور باورچی خانے کے دروازے ایک ہی برآمدے میں کھلتے ہیں جہاں گرمیوں میں سائے کے لیے چھجا تجویز کرتے ہیں۔',
        deliverable: 'ہم پلاٹ پر گھر کی جگہ کا نقشہ، ہر منزل کا پلان اور بیرونی حصوں کے ابتدائی خاکے تیار کرتے ہیں۔',
        message: 'السلام علیکم، مجھے اپنے پلاٹ پر باغ والے ولا کے ڈیزائن کا تخمینہ چاہیے۔',
      },
      land: {
        title: 'زمین کے بدلے فلیٹ',
        brief: 'مالک یہ دیکھنا چاہتا ہے کہ زمین میں حصے کے بدلے مختلف بلڈر اسے کون سے فلیٹ دینے کی پیشکش کر رہے ہیں۔',
        approach: 'ہم تعمیراتی ضوابط اور پلاٹ کی شکل کے مطابق ایک منزل کا ابتدائی نقشہ بناتے ہیں۔ پھر ہر پیشکش میں مالک کو ملنے والے فلیٹوں کے قابل استعمال رقبے، منزل اور رخ کا موازنہ کرتے ہیں۔',
        deliverable: 'ہم ابتدائی نقشہ اور ہر پیشکش میں فلیٹوں کی تقسیم کا جدول فراہم کرتے ہیں۔',
        message: 'السلام علیکم، کیا ہم میری زمین پر تعمیر کے بدلے فلیٹ لینے کے امکانات پر بات کر سکتے ہیں؟',
      },
      site: {
        title: 'تعمیراتی کام کی نگرانی',
        brief: 'رہائشی عمارت میں بجلی، پلمبنگ اور فنشنگ کی ٹیمیں ایک دوسرے کا انتظار کیے بغیر کام کر سکیں۔',
        approach: 'ہم ہر فلیٹ کے کام ترتیب دے کر ٹیموں کے لیے جگہ اور وقت طے کرتے ہیں۔ دیواریں بند کرنے سے پہلے پائپوں اور تاروں کے معائنے کا ریکارڈ رکھتے ہیں اور باقی کام متعلقہ ٹیم کو بتاتے ہیں۔',
        deliverable: 'ہم ہفتہ وار شیڈول، پیش رفت کی تصویری رپورٹ اور باقی کاموں کی فہرست تیار کرتے ہیں۔',
        message: 'السلام علیکم، مجھے اپنی سائٹ پر کام کے شیڈول اور ٹیموں کے درمیان رابطے کے لیے تخمینہ چاہیے۔',
      },
      rental: {
        title: 'کرایہ دار کی تلاش',
        brief: 'مالک کو فلیٹ کا مناسب کرایہ طے کرنا ہے اور اس کے پاس فلیٹ دکھانے کے لیے محدود وقت ہے۔',
        approach: 'ہم آس پاس کے فلیٹوں کا رقبے، منزل اور عمارت کی عمر کے لحاظ سے موازنہ کرتے ہیں۔ اشتہار میں کرایہ، عمارت کی دیکھ بھال کے اخراجات اور منتقلی کی تاریخ واضح کرتے ہیں اور مالک کی سہولت کے مطابق فلیٹ دکھانے کے اوقات طے کرتے ہیں۔',
        deliverable: 'ہم کرایوں کا تقابلی جدول، اشتہار کا مسودہ اور فلیٹ دکھانے کا شیڈول فراہم کرتے ہیں۔',
        message: 'السلام علیکم، مجھے اپنے فلیٹ کے لیے کرایہ دار تلاش کرنے میں مدد چاہیے۔',
      },
    },
  },
}

export function homeExamples(language) {
  const locale = Object.prototype.hasOwnProperty.call(copy, language) ? copy[language] : copy.en
  return {
    ...locale,
    items: Object.entries(services).map(([id, service]) => ({ id, service, ...locale.items[id] })),
  }
}

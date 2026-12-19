// The same keys drive the surface controls, the illustration and the quote.
export const roomFeatures = {
  living: ['sofa', 'rug'],
  bedroom: ['headboard', 'bedding'],
  kitchen: ['upper', 'material'],
  bathroom: ['vanity', 'tiles'],
}

const copy = {
  tr: {
    living: 'Salon', bedroom: 'Yatak odası', kitchen: 'Mutfak', bathroom: 'Banyo',
    ceiling: 'Tavan', sofa: 'Koltuk', rug: 'Halı', headboard: 'Yatak başlığı',
    bedding: 'Yatak örtüsü', vanity: 'Lavabo dolabı', tiles: 'Duş seramiği',
    title: 'Odanızın renklerini seçin', preview: 'Renk önizlemesi',
    intro: 'Odanızı seçin, renkleri ve ışığı değiştirin. Öncesiyle sonrasını karşılaştırmak için çizgiyi sürükleyin.',
    retry: 'Önizlemeyi yeniden yükle',
  },
  en: {
    living: 'Living room', bedroom: 'Bedroom', kitchen: 'Kitchen', bathroom: 'Bathroom',
    ceiling: 'Ceiling', sofa: 'Sofa', rug: 'Rug', headboard: 'Headboard',
    bedding: 'Bedspread', vanity: 'Vanity unit', tiles: 'Shower tiles',
    title: 'Choose your room colours', preview: 'Colour preview',
    intro: 'Choose a room, adjust the colours and lighting, then drag the divider to compare before and after.',
    retry: 'Reload preview',
  },
  de: {
    living: 'Wohnzimmer', bedroom: 'Schlafzimmer', kitchen: 'Küche', bathroom: 'Bad',
    ceiling: 'Decke', sofa: 'Sofa', rug: 'Teppich', headboard: 'Kopfteil',
    bedding: 'Tagesdecke', vanity: 'Waschtischunterschrank', tiles: 'Duschfliesen',
    title: 'Farben für Ihren Raum wählen', preview: 'Farbvorschau',
    intro: 'Wählen Sie einen Raum und passen Sie Farben und Licht an. Verschieben Sie die Trennlinie für den Vorher-Nachher-Vergleich.',
    retry: 'Vorschau neu laden',
  },
  ar: {
    living: 'غرفة المعيشة', bedroom: 'غرفة النوم', kitchen: 'المطبخ', bathroom: 'الحمّام',
    ceiling: 'السقف', sofa: 'الأريكة', rug: 'السجادة', headboard: 'لوح رأس السرير',
    bedding: 'غطاء السرير', vanity: 'خزانة المغسلة', tiles: 'بلاط الدش',
    title: 'اختر ألوان غرفتك', preview: 'معاينة الألوان',
    intro: 'اختر الغرفة وعدّل الألوان والإضاءة، ثم اسحب الخط الفاصل للمقارنة بين ما قبل التجديد وما بعده.',
    retry: 'إعادة تحميل المعاينة',
  },
  es: {
    living: 'Salón', bedroom: 'Dormitorio', kitchen: 'Cocina', bathroom: 'Baño',
    ceiling: 'Techo', sofa: 'Sofá', rug: 'Alfombra', headboard: 'Cabecero',
    bedding: 'Colcha', vanity: 'Mueble de lavabo', tiles: 'Azulejos de la ducha',
    title: 'Elige los colores de tu espacio', preview: 'Vista previa de los colores',
    intro: 'Elige una estancia y ajusta los colores y la luz. Arrastra la línea para comparar el antes y el después.',
    retry: 'Volver a cargar la vista previa',
  },
  ru: {
    living: 'Гостиная', bedroom: 'Спальня', kitchen: 'Кухня', bathroom: 'Ванная',
    ceiling: 'Потолок', sofa: 'Диван', rug: 'Ковёр', headboard: 'Изголовье',
    bedding: 'Покрывало', vanity: 'Тумба под раковину', tiles: 'Плитка в душевой',
    title: 'Выберите цвета для комнаты', preview: 'Предпросмотр цветов',
    intro: 'Выберите комнату, настройте цвета и освещение. Передвигайте разделитель, чтобы сравнить интерьер до и после ремонта.',
    retry: 'Загрузить ещё раз',
  },
  zh: {
    living: '客厅', bedroom: '卧室', kitchen: '厨房', bathroom: '卫生间',
    ceiling: '天花板', sofa: '沙发', rug: '地毯', headboard: '床头板',
    bedding: '床罩', vanity: '浴室柜', tiles: '淋浴区瓷砖',
    title: '选择房间配色', preview: '配色预览',
    intro: '选择房间，调整配色和灯光。拖动分隔线，对比翻新前后的效果。',
    retry: '重新加载预览',
  },
  ja: {
    living: 'リビング', bedroom: '寝室', kitchen: 'キッチン', bathroom: '浴室',
    ceiling: '天井', sofa: 'ソファ', rug: 'ラグ', headboard: 'ヘッドボード',
    bedding: 'ベッドカバー', vanity: '洗面台の収納', tiles: 'シャワーの壁タイル',
    title: 'お部屋の配色を選ぶ', preview: '配色プレビュー',
    intro: 'お部屋を選んで色と照明を調整し、仕切り線をドラッグしてリフォーム前後を比較できます。',
    retry: 'プレビューを再読み込み',
  },
  ur: {
    living: 'بیٹھک', bedroom: 'خواب گاہ', kitchen: 'باورچی خانہ', bathroom: 'غسل خانہ',
    ceiling: 'چھت', sofa: 'صوفہ', rug: 'قالین', headboard: 'پلنگ کا سرہانہ',
    bedding: 'پلنگ کی چادر', vanity: 'واش بیسن کی الماری', tiles: 'شاور کی ٹائلیں',
    title: 'اپنے کمرے کے رنگ منتخب کریں', preview: 'رنگوں کی جھلک',
    intro: 'کمرہ منتخب کر کے رنگ اور روشنی بدلیں۔ تزئین و آرائش سے پہلے اور بعد کا فرق دیکھنے کے لیے لکیر کھسکائیں۔',
    retry: 'پیش منظر دوبارہ لوڈ کریں',
  },
}

export function roomCopy(language) {
  return copy[language] || copy.en
}

export function roomQuote(roomName, fields) {
  return [roomName, ...fields.map(({ label, current }) =>
    label + ' · ' + (current.name || current.label) + (current.custom ? '' : ' (' + current.color.toUpperCase() + ')'),
  )].join('\n')
}

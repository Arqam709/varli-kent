// This visitor-facing copy must be checked against the controller's current
// processing inventory by the business before a production release.
import { businessIdentity } from './businessIdentity.js'
import tr from './disclosures/tr.js'
import en from './disclosures/en.js'
import de from './disclosures/de.js'
import es from './disclosures/es.js'
import ru from './disclosures/ru.js'
import ar from './disclosures/ar.js'
import zh from './disclosures/zh.js'
import ja from './disclosures/ja.js'

const copy = {
  tr: {
    fields: tr,
    titles: ["KVKK Aydınlatma Metni","Çerezler ve yerel depolama","Kullanım koşulları"],
    rights: ["Haklarınız ve başvuru","KVKK madde 11 kapsamında verilerinizin işlenip işlenmediğini, kullanım amacını ve aktarıldığı kişileri öğrenebilir, düzeltme, koşulları oluştuğunda silme veya yok etme ve işlemlerin alıcılara bildirilmesini isteyebilirsiniz. Yalnızca otomatik analizle aleyhinize çıkan sonuçlara itiraz edebilir ve hukuka aykırı işlemeden doğan zararınızın giderilmesini talep edebilirsiniz. Başvurunuzda hangi hakkınızı kullanmak istediğinizi belirtin."],
    terms: [["Projeler ve ilanlar","Görselleştirmelerde renk ve malzemeler ekrana göre değişebilir. İlanın güncel fiyatını ve durumunu görüşme sırasında doğrulayın. İnşa edilebilir alan, imar belgeleri ve teknik incelemeyle belirlenir."],["Teklif süreci","Gönderdiğiniz talep bir ön görüşme başlatır. Kapsam, fiyat, takvim ve teslim koşulları proje özelinde yazılı olarak netleştirilir. Görsel ve çizimleri yeniden kullanmadan önce hak sahibinden izin alın."]],
  },
  en: {
    fields: en,
    titles: ["KVKK privacy notice","Cookies and local storage","Terms of use"],
    rights: ["Your rights and requests","Under Article 11 you can ask whether and why we process data and who receives it. You may request correction, deletion or destruction where applicable, and notification to recipients. You can challenge adverse outcomes based solely on automated analysis and seek compensation for unlawful processing. You can apply in writing to the company address."],
    terms: [["Projects and listings","Colours and finishes can vary by display. Please confirm current prices and availability. Buildable area depends on official planning records and a technical review."],["Quotations","An enquiry starts a conversation. Scope, price, schedule and handover terms are agreed in writing for each project. Ask the rights holder for permission before reusing images or drawings."]],
  },
  de: {
    fields: de,
    titles: ["KVKK-Datenschutzhinweis","Cookies und lokaler Speicher","Nutzungsbedingungen"],
    rights: ["Ihre Rechte","Nach Art. 11 können Sie Auskunft über Verarbeitung, Zweck und Empfänger sowie Berichtigung, gegebenenfalls Löschung oder Vernichtung und Benachrichtigung der Empfänger verlangen. Sie können nachteiligen rein automatisierten Entscheidungen widersprechen und bei rechtswidriger Verarbeitung Schadenersatz fordern. Schriftliche Anträge richten Sie an die unten stehende Adresse."],
    terms: [["Projekte und Immobilien","Farben und Materialien können je nach Bildschirm abweichen. Bitte prüfen Sie Preis und Verfügbarkeit. Die bebaubare Fläche ergibt sich aus Planungsunterlagen und technischer Prüfung."],["Angebote","Eine Anfrage eröffnet ein Gespräch. Leistung, Preis, Termine und Übergabe werden schriftlich vereinbart. Für die Weiterverwendung von Bildern und Plänen ist die Erlaubnis des Rechteinhabers einzuholen."]],
  },
  es: {
    fields: es,
    titles: ["Aviso de protección de datos (KVKK)","Cookies y almacenamiento local","Condiciones de uso"],
    rights: ["Sus derechos","El art. 11 permite consultar el tratamiento, su finalidad y los destinatarios, pedir la rectificación y, cuando proceda, la supresión o destrucción de los datos y la notificación a los destinatarios. Puede impugnar decisiones adversas exclusivamente automatizadas y reclamar por daños derivados de un tratamiento ilícito. Dirija sus solicitudes por escrito a la dirección indicada."],
    terms: [["Proyectos e inmuebles","Los colores pueden variar según la pantalla. Confirme el precio y la disponibilidad. La edificabilidad depende del planeamiento y de la revisión técnica."],["Presupuestos","La consulta abre una conversación. El alcance, precio, plazos y entrega se acuerdan por escrito. Pida permiso al titular antes de reutilizar imágenes o planos."]],
  },
  ru: {
    fields: ru,
    titles: ["Уведомление о данных (KVKK)","Файлы cookie и локальное хранилище","Условия использования"],
    rights: ["Ваши права","По статье 11 можно узнать об обработке, её целях и получателях, запросить исправление, при наличии оснований удаление или уничтожение и уведомление получателей. Можно оспорить неблагоприятный результат полностью автоматизированного анализа и потребовать возмещения вреда от незаконной обработки. Письменные запросы направляйте по адресу ниже."],
    terms: [["Проекты и объявления","Цвет и материалы на экране могут отличаться. Уточняйте цену и наличие. Площадь застройки зависит от градостроительных документов и технической проверки."],["Предложения","Обращение начинает обсуждение. Объём, стоимость, сроки и сдача согласуются письменно. Для использования изображений и чертежей получите разрешение правообладателя."]],
  },
  ar: {
    fields: ar,
    titles: ["إشعار حماية البيانات KVKK","ملفات تعريف الارتباط والتخزين المحلي","شروط الاستخدام"],
    rights: ["حقوقك","تتيح المادة 11 الاستعلام عن معالجة البيانات وغاياتها ومستلميها، وطلب تصحيحها أو حذفها أو إتلافها عند توفر الشروط وإبلاغ المستلمين. يمكنك الاعتراض على النتائج الضارة القائمة حصراً على التحليل الآلي وطلب تعويض عن المعالجة غير القانونية. ترسل الطلبات الخطية إلى العنوان أدناه."],
    terms: [["المشاريع والعقارات","قد يختلف اللون والخامة حسب الشاشة. يرجى تأكيد السعر والتوفر. تتحدد مساحة البناء بعد مراجعة المخططات الرسمية والفحص الفني."],["عروض الأسعار","يبدأ الطلب نقاشاً ونحدد النطاق والسعر والمواعيد والتسليم كتابةً. اطلب إذن صاحب الحقوق قبل إعادة استخدام الصور والرسومات."]],
  },
  zh: {
    fields: zh,
    titles: ["个人信息告知书 (KVKK)","Cookie 与本地存储","使用条款"],
    rights: ["您的权利","根据第 11 条，您可以了解个人信息的处理情况、目的和接收方，申请更正或在条件满足时删除或销毁，并通知相关接收方。您可以对纯自动分析造成的不利结果提出异议，并就违法处理造成的损失要求赔偿。请将书面申请寄到下方地址。"],
    terms: [["项目与房源","屏幕上的颜色和材质可能有所不同。请确认当前价格和房源状态。可建面积以规划文件及技术审核为准。"],["报价","咨询后双方再以书面方式确定范围、价格、工期和交付条件。使用图片和图纸前请获得权利人许可。"]],
  },
  ja: {
    fields: ja,
    titles: ["個人情報に関する通知（KVKK）","Cookie とローカルストレージ","利用規約"],
    rights: ["お客様の権利","第11条に基づき、処理の有無、目的、提供先の確認、訂正、条件を満たす場合の削除・廃棄、提供先への通知を請求できます。自動分析のみで生じた不利益への異議申立てや違法な処理による損害賠償の請求も可能です。書面は下記住所までお送りください。"],
    terms: [["プロジェクトと物件","画面により色や質感が異なります。価格や空き状況はご確認ください。建築可能面積は都市計画資料と技術調査により確定します。"],["お見積もり","お問い合わせ後、業務範囲、金額、日程、引き渡し条件を書面で合意します。画像や図面の再利用には権利者の許可が必要です。"]],
  },
}

const asSection = ([heading, body]) => ({ heading, body })

export function siteDocuments(language, original) {
  const { fields: f, titles, rights, terms } = copy[language] || copy.en
  const controller = [f.controller, businessIdentity.title + ' · ' + businessIdentity.address]
  const privacyPolicy = {
    ...original,
    lastUpdated: new Intl.DateTimeFormat(language, { dateStyle: 'long', timeZone: 'UTC' }).format(Date.UTC(2026, 11, 18)),
    sections: [controller, f.types, f.account, f.chat, f.network, f.channels, f.providers, f.countries,
      f.storage, f.choice, f.basis, f.retention, rights].map(asSection),
  }
  const entry = (slug, title, sections) => ({
    path: '/privacy?section=' + slug, title, sections: sections.map(asSection),
  })
  return {
    privacyPolicy,
    businessLabels: f,
    privacyBanner: { message: f.banner, learnMore: original.title, accept: f.dismiss },
    documents: [
      { ...privacyPolicy, path: '/privacy' },
      entry('kvkk', titles[0], [controller, f.types, f.account, f.chat, f.network, f.basis, f.providers,
        f.countries, f.channels, f.retention, rights]),
      entry('cookies', titles[1], [f.storage, f.choice, f.channels]),
      entry('terms', titles[2], terms),
      entry('company', f.company, []),
    ],
  }
}

// Specific questions the listing search cannot answer, using the same
// terminology and service descriptions as the public pages. No generated
// prices, timelines, zoning entitlements or structural assessments.
import { buildingGuide } from './architectureBuild.js'
import { studioPage } from './interiorStudio.js'
import { serviceBrief } from './serviceBrief.js'
import { renewalCopy } from './renewalCopy.js'
import { catalogueKey, renewalPath, serviceChatPages } from './chatPages.js'

const guidance = {
  tr: {
    quote: 'Fiyat ve süre, işin kapsamı ve yerinde yapılacak incelemeyle netleşir. Teklif formuna şu bilgileri ekleyebilirsiniz.',
    guide: 'Hizmet rehberi · Geçmişe kaydedilmez',
  },
  en: {
    quote: 'Cost and timing depend on the scope and a site review. Include these details in your quote request.',
    guide: 'Service guide · Not saved in history',
  },
  de: {
    quote: 'Kosten und Dauer hängen vom Umfang und der Besichtigung ab. Diese Angaben helfen uns bei Ihrem Angebot.',
    guide: 'Serviceauskunft · Nicht im Verlauf gespeichert',
  },
  ar: {
    quote: 'تتحدد التكلفة والمدة بعد معرفة نطاق العمل ومعاينة الموقع. يمكنكم إضافة هذه المعلومات إلى طلب عرض السعر.',
    guide: 'دليل الخدمات · لا يُحفظ في السجل',
  },
  ru: {
    quote: 'Стоимость и сроки зависят от объёма работ и осмотра объекта. Укажите эти данные в заявке на расчёт.',
    guide: 'Справочная информация · Не сохраняется в истории',
  },
  es: {
    quote: 'El precio y el plazo dependen del alcance y de la visita al lugar. Incluya estos datos al solicitar un presupuesto.',
    guide: 'Guía de servicios · No se guarda en el historial',
  },
  zh: {
    quote: '费用和工期需根据项目范围和现场情况确定。申请报价时可填写以下信息。',
    guide: '服务指南 · 不计入聊天记录',
  },
  ja: {
    quote: '費用と期間は作業範囲と現地調査により決まります。お見積もりの際は以下の情報をお知らせください。',
    guide: 'サービス案内 · 履歴には保存されません',
  },
  ur: {
    quote: 'لاگت اور مدت کام کی نوعیت اور جگہ کے معائنے پر منحصر ہیں۔ تخمینہ مانگتے وقت یہ تفصیلات درج کریں۔',
    guide: 'خدمات کی رہنمائی · تاریخ میں محفوظ نہیں ہوتی',
  },
}

function fold(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i')
    .replace(/[-–—]/g, ' ').replace(/\s+/g, ' ').trim()
}

// A service adjective in a search ("a villa needing renovation") must
// never turn an active property search into a request for contractors.
const propertySearch = /\b(satilik|kiralik|kirala|satin al|ilanlar|(?:ev|daire|villa) (?:bul|goster|var mi)|(?:house|apartment|flat|villa)s? (?:to renovate|needs? renovation|in need of)|new construction (?:homes|apartments)|(?:ev|daire|villa|arsa) ariyor|show more|daha fazla|for sale|for rent|rent a|buy a|listings?|looking for (?:a |an )?(?:flat|villa|apartment|house)|(?:find|show).{0,22}(?:villa|apartment|property|properties|flat|home|house))|للبيع|للايجار|квартир.{0,12}(продаж|аренд)|zum kauf|zu mieten|en venta|en alquiler|出售|出租|賃貸/
const topics = {
  exchange: /kat karsiligi|arsa(?:m| payi)? karsiligi|arsam.{0,22}kac (?:daire|kat)|(?:flats|units|apartments) for (?:my )?land|land (?:for|in exchange for) (?:flats|apartments|units)|exchange land|grundstuckstausch|обмен участ|مقابل شقق|permuta de (?:suelo|terreno)|土地置换|等価交換/,
  renewal: /kentsel donusum|bina(?:mizi|mi|m)? yenile|urban (?:renewal|redevelopment|regeneration)|rebuild (?:our|my|a) building|stadterneuerung|реноваци|التجديد الحضري|renovacion urbana|城市更新|都市再生/,
  interior_design: /ic mimar|ic mekan|ic tasarim|(?:salon|oda|magaza|ofis) tasarim|3d (?:render|gorsellestirme|design|tasarim)|interior (?:design|decorat)|innenarchitekt|дизаин интер|تصميم داخلي|التصميم الداخلي|interiorismo|diseno de interiores|室内设计|インテリア|内装設計/,
  renovation: /tadilat|renovasyon|(?:mutfak|banyo|evim|dairemi|dukkan).{0,23}yenile|(?:mutfak|banyo) yaptir|renovat|remodel|refurbish|renovier|ремонт|تجديد|reforma|renovar|翻新|リフォーム/,
  architecture: /\bmimar(?:lik|i|im|iniz)?\b|imar durumu|ruhsat (?:cizim|proje)|cephe tasarim|kat plan|proje(?:mi|si)? ciz|(?:ev|bina|villa) projesi|architect|building permit|architekt|архитект|معمار|arquitect|建筑设计|建築設計/,
  construction: /insaat|santiye|(?:ev|villa|bina) (?:yap|insa)|construction|build (?:a |my )?(?:house|villa|home)|hausbau|строительств|انشاءات|بناء|construccion|施工|建設/,
}
const terms = /fiyat|maliyet|ucret|teklif|butce|ne kadar|kaca |kac (?:gun|hafta|ay)|surer|ne zaman|cost|price|quote|estimate|timeline|duration|how (?:long|much)|preis|kosten|angebot|dauer|цен|стоимост|срок|تكلف|سعر|مدة|precio|presupuesto|plazo|报价|费用|工期|見積|費用|期間/
const process = /asama|surec|nasil (?:calis|isli|basla)|nereden basla|step|stage|process|how (?:does|do|to)|ablauf|этап|مراحل|proceso|流程|流れ/
const dimensions = /\d\s*(?:m²|m2|metrekare|sqm|sq ft|m\^2)/
const overview = /hangi hizmet|neler yapiyor|ne is yapiyor|what (?:services|do you do)|hizmetleriniz/

function detail(topic, query, quick, page, language) {
  const items = page.services
  if (topic === 'architecture') {
    if (/cephe|facade/.test(query)) return items[2].desc
    if (/ruhsat|permit/.test(query)) return items[3].desc
    if (/kat plan|floor plan/.test(query)) return items[1].desc
    if (/\bimar|arsa|zoning|plot/.test(query)) return items[0].desc
    if (quick === 2 || process.test(query)) return page.processSteps.join(' → ')
  }
  if (topic === 'interior_design') {
    if (quick === 3 || /stil|tarz|style/.test(query)) return Object.values(studioPage(page, language, 'interior').styles).map(s => s.label).join(' · ')
    if (/3d|render|gorsel/.test(query)) return items[2].desc
    if (/mobilya|dolap|furniture|cabinet/.test(query)) return items[3].desc
    if (/renk|zemin|aydinlatma|malzeme|color|material|light/.test(query)) return items[1].desc
  }
  if (topic === 'renovation') {
    if (quick === 2 || /mutfak|banyo|kitchen|bathroom/.test(query)) return items[0].desc
    if (/boya|parke|zemin|paint|floor/.test(query)) return items[1].desc
    if (/anahtar teslim|turnkey/.test(query)) return items[3].desc
  }
  if (topic === 'construction') {
    if (quick === 2 || process.test(query)) return buildingGuide(language).steps.map(([title]) => title).join(' → ')
    if (/santiye|supervision/.test(query)) return items[3].desc
    if (/temel|kaba insaat|foundation/.test(query)) return items[1].desc
  }
  return ''
}

export function planServiceTurn({ page, message, previous, filters, t, language }) {
  const text = fold(message)
  if (propertySearch.test(text) || ['collecting', 'confirming', 'clarifying_property'].includes(filters?.pendingLead?.status)) return null
  const copy = guidance[language] || guidance.en
  const local = (topic, text, to, label) => ({ topic, text, to, label, guide: copy.guide })
  const items = t.services.items
  const renewal = renewalCopy(language)
  const contact = t.chatbot.pages.contact
  const price = terms.test(text)
  const picked = serviceChatPages.find(key => message === items[catalogueKey(key)].label)
  const named = picked || Object.keys(topics).find(topic => topics[topic].test(text))
  const intent = renewal.intents.indexOf(message)
  const explicit = intent >= 0 ? (intent ? 'exchange' : 'renewal') : named
  const propertyContext = previous?.properties?.length || previous?.parsed?.intentType === 'property_search'
  const onService = page === 'renewal' || serviceChatPages.includes(page)
  const context = previous?.topic || (!propertyContext && onService ? page : null)
  const topic = explicit || context

  if (message === items.realestate.label) return local('realestate', items.realestate.desc, '/properties', t.nav.properties)
  if (!explicit && (message === contact.quickQuestions[3] || overview.test(text) || (!topic && page === 'home' && price))) {
    return local(null, [...Object.values(items).map(i => i.label), renewal.heading].join(' · ') + '\n' + contact.welcome, '/contact', t.nav.contact)
  }
  if (!topic || topic === 'realestate') return null
  if (topic === 'renewal' || topic === 'exchange') {
    // A route alone does not make every question a zoning question.
    if (!explicit && !price && !process.test(text) && !dimensions.test(text)
      && message !== renewal.processTitle && message !== renewal.cta
      && !/arsa|parsel|ada |belge|paylasim|daire|parcel|document|plot|ratio/.test(text)) return null
    const land = topic === 'exchange'
    const info = process.test(text) || message === renewal.processTitle
      ? renewal.steps.map(([label]) => label).join(' → ') : renewal.steps[land ? 2 : 0][1]
    const label = renewal.intents[land ? 1 : 0]
    const reply = local(topic, [label, info, price ? copy.quote : '', renewal.hint].filter(Boolean).join('\n'),
      renewalPath + '#renewal-form', renewal.cta)
    return { ...reply, state: { parcelIntent: land ? 'land' : 'urban' } }
  }

  const key = catalogueKey(topic)
  const config = t.chatbot.pages[topic === 'interior_design' ? 'interiorDesign' : topic]
  const quick = config.quickQuestions.indexOf(message)
  const service = t[key + 'Page']
  const answer = detail(topic, text, quick, service, language)
  const followUp = price || dimensions.test(text) || process.test(text) || /hangi belge|ne gerekli|what do i need|documents|ilk adim|ne lazim|nasil teklif|next step/.test(text)
  const supportsServiceAI = ['tr', 'en', 'ar'].includes(language)
  if (!explicit && quick < 0 && !answer && !followUp) return null

  const brief = serviceBrief(language, key)
  // Match the service lists on the public pages. Topic-specific details
  // above use their own short answers, whose array order is different.
  let scope = answer || items[key].desc
  if (!answer && !price && (followUp || quick === 0)) {
    if (topic === 'architecture') scope = service.processSteps.join(' → ')
    else if (topic === 'construction') scope = buildingGuide(language).steps.map(([title]) => title).join(' → ')
    else scope = studioPage(service, language, key).services.map(item => item.title).join(' · ')
  }
  const body = [items[key].label, scope, price ? copy.quote : brief.heading, brief.items.join(' · ')].join('\n')
  const reply = local(topic, body, '/contact?interest=' + topic, t.constructionPage.ctaPrimary)
  // Keep the existing AI and its persisted transcripts for open-ended
  // service questions. A grounded local answer also covers network errors.
  return { ...reply, askServer: supportsServiceAI && !picked && !answer && !followUp }
}

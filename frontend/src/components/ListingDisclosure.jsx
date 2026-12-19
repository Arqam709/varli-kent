import { useId } from 'react'
import { useLanguage } from '../contexts/LanguageContext'
import { useSiteSettings } from '../contexts/SiteSettingsContext'
import { businessIdentity } from '../lib/businessIdentity.js'
import { homeContacts } from '../lib/homeShowcase.js'

const labels = {
  tr: ['İlanı yayımlayan işletme', 'Taşınmaz ticareti yetki belgesi no.', 'Taşınmazın konumu', 'İletişim'],
  en: ['Listing agency', 'Real estate licence number', 'Property location', 'Contact'],
  de: ['Anbieter des Inserats', 'Nummer der Maklererlaubnis', 'Lage der Immobilie', 'Kontakt'],
  ar: ['الجهة المعلنة', 'رقم ترخيص الوساطة العقارية', 'موقع العقار', 'التواصل'],
  es: ['Agencia anunciante', 'Número de licencia inmobiliaria', 'Ubicación del inmueble', 'Contacto'],
  ru: ['Агентство, разместившее объявление', 'Номер лицензии на операции с недвижимостью', 'Расположение объекта', 'Контакты'],
  zh: ['发布房源的机构', '房地产经纪许可证编号', '房产所在地区', '联系方式'],
  ja: ['掲載事業者', '不動産取引業の許可番号', '物件の所在地', 'お問い合わせ'],
  ur: ['اشتہار دینے والا ادارہ', 'رئیل اسٹیٹ لائسنس نمبر', 'جائیداد کا مقام', 'رابطہ'],
}

export default function ListingDisclosure({ property }) {
  const id = useId()
  const { language, t } = useLanguage()
  const { settings } = useSiteSettings()
  const { phone, tel, email } = homeContacts(settings)
  const { licenseName, licenseNumber, title } = businessIdentity
  const [heading, licence, location, contact] = labels[language] || labels.en
  // This is a district-level summary only. Never copy an address or map pin here.
  const district = property.district?.trim()
  const link = 'w-fit max-w-full underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4'

  return (
    <section aria-labelledby={id} className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 text-slate-800 shadow-sm sm:p-8">
      <h2 id={id} className="text-sm font-semibold text-slate-600">{heading}</h2>
      <p className="mt-1 text-xl font-semibold [overflow-wrap:anywhere]"><bdi>{licenseName || title}</bdi></p>
      <dl className="mt-4 grid gap-4 border-t border-slate-200 pt-4 text-sm [overflow-wrap:anywhere] sm:grid-cols-2">
        {licenseNumber && (
          <div>
            <dt className="text-slate-600">{licence}</dt>
            <dd className="mt-1 font-semibold tabular-nums"><bdi dir="ltr">{licenseNumber}</bdi></dd>
          </div>
        )}
        {district && (
          <div>
            <dt className="text-slate-600">{location}</dt>
            <dd className="mt-1 font-semibold"><bdi>{district}</bdi>, {t.propertyCard.istanbul}</dd>
          </div>
        )}
        <div className="sm:col-span-2">
          <dt className="text-slate-600">{contact}</dt>
          <dd className="mt-1 flex flex-wrap gap-x-6 gap-y-3 font-semibold text-[#345239]">
            {phone && <a href={tel} className={link}><bdi dir="ltr">{phone}</bdi></a>}
            {email && <a href={`mailto:${email}`} className={link}><bdi dir="ltr">{email}</bdi></a>}
          </dd>
        </div>
      </dl>
    </section>
  )
}

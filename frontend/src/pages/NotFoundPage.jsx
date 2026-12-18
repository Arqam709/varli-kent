import { Link } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'
import useSeo from '../lib/useSeo'

const titles = {
  tr: 'Sayfa bulunamadı', en: 'Page not found', de: 'Seite nicht gefunden',
  ar: 'الصفحة غير موجودة', es: 'Página no encontrada', ru: 'Страница не найдена',
  zh: '找不到页面', ja: 'ページが見つかりません', ur: 'صفحہ نہیں ملا',
}

export default function NotFoundPage() {
  const { language, t } = useLanguage()
  const title = titles[language] || titles.en
  useSeo({ title, language, noindex: true })
  return (
    <section className="grid min-h-[70vh] place-items-center bg-[#1e211e] px-6 pt-32 pb-20 text-center text-white">
      <div>
        <p className="tracking-[.3em] text-[#e7c682]">404</p>
        <h1 className="my-7 font-serif text-4xl sm:text-5xl">{title}</h1>
        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/" className="rounded-full bg-[#425f3c] px-7 py-3">{t.nav.home}</Link>
          <Link to="/contact" className="rounded-full border border-white/50 px-7 py-3">{t.nav.contact}</Link>
        </div>
      </div>
    </section>
  )
}

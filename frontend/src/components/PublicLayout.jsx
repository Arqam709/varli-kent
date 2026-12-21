import Navbar from './Navbar'
import Footer from './Footer'
import AIChatbot from './AIChatbot'
import WhatsApp from './WhatsApp'
import { C } from '../contexts/ThemeContext'
import { useLanguage } from '../contexts/LanguageContext'
import { useMatch } from 'react-router-dom'
import { contactLinkClicked } from '../lib/contactEvents.js'

const PublicLayout = ({ children, dark = false }) => {
  const { t } = useLanguage()
  const privateFavourites = useMatch('/favourites')

  return (
    <div
      className="min-h-screen flex flex-col"
      onClick={privateFavourites ? undefined : contactLinkClicked}
      style={{
        backgroundColor: dark ? C.charcoal : C.softWhite,
        color: dark ? C.textLight : C.textDark,
        backgroundImage: dark && C.glow ? C.glow : undefined,
      }}
    >
      <a
        href="#main-content"
        className="sr-only fixed left-4 top-4 z-[100] rounded bg-white px-4 py-2 text-slate-900 shadow-lg focus:not-sr-only"
      >
        {t.accessibility?.skipToContent || 'Skip to content'}
      </a>
      <Navbar />
      <main id="main-content" tabIndex="-1" className="flex-1">{children}</main>
      <Footer dark={dark} />

      <WhatsApp />
      <AIChatbot />
    </div>
  )
}

export default PublicLayout

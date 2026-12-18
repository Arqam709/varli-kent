import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'
import { authPoster } from './authCopy.js'
import '../pages/authPages.css'

const visibility = {
  tr: ['Şifreyi göster', 'Şifreyi gizle'],
  en: ['Show password', 'Hide password'],
  de: ['Passwort anzeigen', 'Passwort ausblenden'],
  ar: ['إظهار كلمة المرور', 'إخفاء كلمة المرور'],
  es: ['Mostrar contraseña', 'Ocultar contraseña'],
  ru: ['Показать пароль', 'Скрыть пароль'],
  zh: ['显示密码', '隐藏密码'],
  ja: ['パスワードを表示', 'パスワードを隠す'],
  ur: ['پاس ورڈ دکھائیں', 'پاس ورڈ چھپائیں'],
}

export function PasswordField({ id, label, value, onChange, autoComplete, placeholder, children }) {
  const { language } = useLanguage()
  const [shown, setShown] = useState(false)
  const toggle = (visibility[language] || visibility.en)[shown ? 1 : 0]
  return (
    <div>
      <div className="vk-auth-label">
        <label htmlFor={id}>{label}</label>
        {children}
      </div>
      <div className="vk-auth-password">
        <input id={id} name={id} type={shown ? 'text' : 'password'} autoComplete={autoComplete}
          value={value} onChange={onChange} placeholder={placeholder} required
          spellCheck={false} autoCapitalize="none" />
        <button type="button" aria-label={toggle + ' · ' + label} title={toggle} aria-controls={id}
          onClick={() => setShown(current => !current)}>
          <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true"
            fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M2 12Q6 5 12 5T22 12Q18 19 12 19T2 12Z"/>
            <circle cx="12" cy="12" r="3"/>
            {shown && <path d="M4 3L20 21"/>}
          </svg>
        </button>
      </div>
    </div>
  )
}

export function AuthPanel({ a, posterTitle, posterText, title, subtitle, register, children }) {
  const { language } = useLanguage()
  const [headline, description] = authPoster(language, register) || [posterTitle, posterText]
  return (
    <main className="vk-auth">
      <div className="vk-auth-photo">
        <img src="/images/homeHero.webp" alt="" fetchPriority="high" />
        <Link className="vk-auth-logo" dir="ltr" to="/">VARLI <span>KENT</span></Link>
        <div className="vk-auth-copy">
          <h2>{headline}</h2>
          <p>{description}</p>
        </div>
      </div>
      <div className="vk-auth-body">
        <div className="vk-auth-content">
          <Link className="vk-auth-back" to="/">{a.backToHome}</Link>
          <h1>{title}</h1>
          <p className="vk-auth-subtitle">{subtitle}</p>
          {children}
          <p className="vk-auth-switch">
            {register ? a.alreadyAccount : a.noAccount}{' '}
            <Link to={register ? '/login' : '/register'}>{register ? a.signInTitle : a.signUp}</Link>
          </p>
        </div>
      </div>
    </main>
  )
}

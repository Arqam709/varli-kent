import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../contexts/AuthContext'
import DataNotice from '../components/DataNotice'
import { useLanguage } from '../contexts/LanguageContext'
import { AuthPanel, PasswordField } from '../lib/authPanel.jsx'
import { authErrorKey } from '../lib/authErrors'
import useSeo from '../lib/useSeo'

const RegisterPage = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)

  const { register } = useAuth()
  const { t, language } = useLanguage()
  const a = t.auth
  useSeo({ title: a.createTitle, language, noindex: true })

  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (password !== confirm) {
      toast.error(
        a.passwordsDoNotMatch
      )
      return
    }

    if (password.length < 6) {
      toast.error(
        a.passwordTooShort
      )
      return
    }

    setLoading(true)

    const result = await register(name, email, password)

    if (result.success) {
      toast.success(
        a.accountCreated
      )

      navigate('/')
    } else {
      toast.error(a[authErrorKey('register', result.error)])
    }

    setLoading(false)
  }

  return (
    <AuthPanel a={a} posterTitle={a.joinTitle} posterText={a.joinText}
      title={a.createTitle} subtitle={a.createSubtitle} register>
      <form className="vk-auth-form" onSubmit={handleSubmit} aria-busy={loading}>
        <div>
          <label className="vk-auth-label" htmlFor="name">{a.fullName}</label>
          <input id="name" name="name" type="text" autoComplete="name" dir="auto"
            value={name} onChange={e => setName(e.target.value)} placeholder={a.fullNamePlaceholder} required />
        </div>
        <div>
          <label className="vk-auth-label" htmlFor="email">{a.email}</label>
          <input id="email" name="email" type="email" dir="ltr" autoComplete="email"
            autoCapitalize="none" spellCheck={false} value={email} onChange={e => setEmail(e.target.value)}
            placeholder={t.contactPage.emailPlaceholder} required />
        </div>
        <PasswordField id="password" label={a.password} value={password} onChange={e => setPassword(e.target.value)}
          autoComplete="new-password" placeholder={a.passwordMinPlaceholder} />
        <PasswordField id="confirm" label={a.confirmPassword} value={confirm} onChange={e => setConfirm(e.target.value)}
          autoComplete="new-password" placeholder={a.repeatPassword} />
        <DataNotice purpose="account" />
        <button type="submit" className="vk-auth-submit" disabled={loading}>
          {loading ? a.createButton + '…' : a.createButton}
        </button>
      </form>
    </AuthPanel>
  )
}

export default RegisterPage

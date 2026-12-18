import { GoogleOAuthProvider } from '@react-oauth/google'
import { MsalProvider } from '@azure/msal-react'
import { msalInstance } from '../lib/msal'
import LoginPage from './LoginPage'

// Both identity providers return to /login. MsalProvider initializes its
// instance and handles the redirect before LoginPage consumes the result.
// Browsing services and submitting quotes need neither provider.
export default function LoginRoute() {
  return (
    <MsalProvider instance={msalInstance}>
      <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || ''}>
        <LoginPage />
      </GoogleOAuthProvider>
    </MsalProvider>
  )
}

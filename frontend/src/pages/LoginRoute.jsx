import { GoogleOAuthProvider } from '@react-oauth/google'
import { MsalProvider } from '@azure/msal-react'
import { msalInstance } from '../lib/msal'
import LoginPage from './LoginPage'

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

// Both identity providers return to /login. MsalProvider initializes its
// instance and handles the redirect before LoginPage consumes the result.
// Browsing services and submitting quotes need neither provider. Without a
// Google client ID, Google's script throws, so email sign-in renders without it.
export default function LoginRoute() {
  return (
    <MsalProvider instance={msalInstance}>
      {googleClientId ? (
        <GoogleOAuthProvider clientId={googleClientId}>
          <LoginPage />
        </GoogleOAuthProvider>
      ) : <LoginPage />}
    </MsalProvider>
  )
}

import React, { useState } from 'react'
import ReactDOM from 'react-dom/client'

import App from './App.jsx'
import './index.css'

import { AuthProvider } from './contexts/AuthContext.jsx'
import { RealtimeProvider } from './contexts/RealtimeContext.jsx'
import { FavouritesProvider } from './contexts/FavouritesContext.jsx'
import { LanguageProvider } from './contexts/LanguageContext.jsx'
import { ChatProvider } from './contexts/ChatContext.jsx'
import LoadingScreen from './components/LoadingScreen.jsx'

function Root() {
  const [ready, setReady] = useState(false)

  return (
    <>
      {!ready && <LoadingScreen onComplete={() => setReady(true)} />}

      <div style={{ opacity: ready ? 1 : 0, transition: 'opacity 0.4s ease' }}>
        <App ready={ready} />
      </div>
    </>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LanguageProvider>
      <AuthProvider>
        <RealtimeProvider>
          <FavouritesProvider>
            <ChatProvider>
              <Root />
            </ChatProvider>
          </FavouritesProvider>
        </RealtimeProvider>
      </AuthProvider>
    </LanguageProvider>
  </React.StrictMode>
)

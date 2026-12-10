import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import './index.css'
import { App } from './App'
import { AppStateProvider, useApp } from './state/AppState'
import { I18nProvider } from './i18n'
import { ThemeProvider } from './components/Theme'

function LocalizedApp() {
  const { state } = useApp()
  return (
    <I18nProvider lang={state.lang}>
      <App />
    </I18nProvider>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <AppStateProvider>
        <BrowserRouter>
          <LocalizedApp />
        </BrowserRouter>
      </AppStateProvider>
    </ThemeProvider>
  </React.StrictMode>,
)

'use client'

import { useEffect, useState } from 'react'
import { GoogleAnalytics } from '@next/third-parties/google'
import { useAnalytics } from '@/lib/use-analytics'

/**
 * Navegadores automáticos (robots, scrapers, pruebas de velocidad): no se
 * miden. Inflaban el tráfico "directo" con picos falsos (por ejemplo, desde
 * servidores en Irlanda). Google Analytics ya descarta los robots conocidos;
 * esto corta los navegadores sin interfaz que se hacen pasar por personas.
 */
const AUTOMATED_UA =
  /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|chrome-lighthouse|gtmetrix|pingdom|uptime|monitor|phantomjs|puppeteer|playwright|selenium|python-requests|curl|wget|axios|node-fetch|go-http-client|java\//i

function isAutomatedBrowser(): boolean {
  if (typeof navigator === 'undefined') return true
  if (navigator.webdriver) return true
  if (AUTOMATED_UA.test(navigator.userAgent)) return true
  // Sin idiomas configurados es casi siempre un navegador automatizado.
  if (!navigator.languages || navigator.languages.length === 0) return true
  return false
}

export function Analytics() {
  const { gaId, isConfigured, domain } = useAnalytics()
  const [human, setHuman] = useState(false)

  useEffect(() => {
    setHuman(!isAutomatedBrowser())
  }, [])

  // Solo en producción, si está configurado y si no es un navegador automático
  if (process.env.NODE_ENV !== 'production' || !isConfigured) {
    if (process.env.NODE_ENV === 'development') {
      console.log('🔧 Analytics disabled:', {
        env: process.env.NODE_ENV,
        configured: isConfigured,
        domain
      })
    }
    return null
  }

  if (!human) return null

  return <GoogleAnalytics gaId={gaId} />
}

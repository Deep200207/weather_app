import { useState, useEffect } from 'react'
import { reverseGeocode, geocodeCity } from '../utils/api'

export function useLocation() {
  const [location, setLocation] = useState(null)
  const [gpsError, setGpsError] = useState(null)
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    if (!navigator.geolocation) {
      fallbackDelhi('Geolocation not supported')
      return
    }
    navigator.geolocation.getCurrentPosition(
      async ({ coords: { latitude: lat, longitude: lon } }) => {
        const name = await reverseGeocode(lat, lon)
        setLocation({ lat, lon, name })
        setLoading(false)
      },
      () => fallbackDelhi('Location access denied — showing New Delhi'),
      { timeout: 8000 }
    )
  }, [])

  function fallbackDelhi(msg) {
    setGpsError(msg)
    setLocation({ lat: 28.6139, lon: 77.209, name: 'New Delhi' })
    setLoading(false)
  }

  async function searchCity(q) {
    setLoading(true)
    setGpsError(null)
    try {
      const { latitude, longitude, name } = await geocodeCity(q)
      setLocation({ lat: latitude, lon: longitude, name })
    } catch (e) {
      setGpsError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return { location, gpsError, loading, searchCity }
}

import { useState } from 'react'
import './App.css'

export default function App() {
  const [city, setCity] = useState('')
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchWeather = async (e) => {
    e.preventDefault()
    if (!city.trim()) return
    setLoading(true)
    setError('')
    setWeather(null)
    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
      )
      const geo = await geoRes.json()
      if (!geo.results?.length) throw new Error('City not found')
      const { latitude, longitude, name, country } = geo.results[0]

      const wxRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`
      )
      const wx = await wxRes.json()
      setWeather({ name, country, current: wx.current, daily: wx.daily })
    } catch (err) {
      setError(err.message || 'Failed to fetch weather')
    } finally {
      setLoading(false)
    }
  }

  const weatherDesc = (code) => {
    if (code === 0) return '☀️ Clear'
    if (code <= 3) return '⛅ Partly Cloudy'
    if (code <= 48) return '🌫️ Foggy'
    if (code <= 67) return '🌧️ Rainy'
    if (code <= 77) return '❄️ Snow'
    return '⛈️ Stormy'
  }

  return (
    <div className="weather-app">
      <h1>🌤 Weather App</h1>
      <form onSubmit={fetchWeather}>
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Enter city name..."
        />
        <button type="submit" disabled={loading}>{loading ? 'Loading...' : 'Search'}</button>
      </form>

      {error && <p className="error">{error}</p>}

      {weather && (
        <div className="weather-card">
          <h2>{weather.name}, {weather.country}</h2>
          <div className="current">
            <span className="temp">{weather.current.temperature_2m}°C</span>
            <span>{weatherDesc(weather.current.weather_code)}</span>
          </div>
          <div className="details">
            <span>💧 Humidity: {weather.current.relative_humidity_2m}%</span>
            <span>💨 Wind: {weather.current.wind_speed_10m} km/h</span>
          </div>
          <div className="forecast">
            <h3>5-Day Forecast</h3>
            <div className="forecast-grid">
              {weather.daily.time.map((day, i) => (
                <div key={day} className="forecast-day">
                  <span>{new Date(day).toLocaleDateString('en', { weekday: 'short' })}</span>
                  <span>{weather.daily.temperature_2m_max[i]}° / {weather.daily.temperature_2m_min[i]}°</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

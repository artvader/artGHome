import axios from 'axios'

// Weather API options
const OPENWEATHER_API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY || ''
const WEATHERAPI_KEY = import.meta.env.VITE_WEATHERAPI_KEY || ''

// Default to wttr.in (no API key required, CORS-friendly)
const DEFAULT_WEATHER_SOURCE = 'wttr'

export async function fetchWeatherData(location, unit = 'F', source = DEFAULT_WEATHER_SOURCE) {
  try {
    switch (source) {
      case 'wttr':
        return await fetchFromWttrIn(location, unit)
      case 'openmeteo':
        return await fetchFromOpenMeteo(location, unit)
      case 'weatherapi':
        return await fetchFromWeatherAPI(location, unit)
      case 'openweather':
        return await fetchFromOpenWeather(location, unit)
      default:
        return await fetchFromWttrIn(location, unit)
    }
  } catch (error) {
    console.error('Weather API error:', error)
    return getMockWeatherData(location, unit)
  }
}

// wttr.in - Free, no API key required, CORS-friendly
async function fetchFromWttrIn(location, unit) {
  try {
    const format = 'j1' // JSON format
    const lang = 'en'
    const unitParam = unit === 'C' ? 'm' : 'u' // m = metric, u = US/imperial
    
    const url = `https://wttr.in/${encodeURIComponent(location)}?format=${format}&lang=${lang}`
    
    const response = await axios.get(url, {
      params: {
        format: format,
        lang: lang
      }
    })

    const data = response.data
    const current = data.current_condition[0]
    
    // wttr.in returns metric by default, convert if needed
    let temp = parseFloat(current.temp_C)
    let feelsLike = parseFloat(current.FeelsLikeC)
    
    if (unit === 'F') {
      temp = (temp * 9/5) + 32
      feelsLike = (feelsLike * 9/5) + 32
    }

    return {
      location: `${data.nearest_area[0].areaName[0].value}, ${data.nearest_area[0].country[0].value}`,
      temperature: temp,
      feelsLike: feelsLike,
      condition: current.weatherDesc[0].value,
      description: current.weatherDesc[0].value,
      humidity: parseInt(current.humidity),
      windSpeed: parseFloat(current.windspeedKmph) / 3.6, // Convert km/h to m/s
      pressure: parseFloat(current.pressure)
    }
  } catch (error) {
    console.error('wttr.in API error:', error)
    // Fallback to Open-Meteo
    return await fetchFromOpenMeteo(location, unit)
  }
}

// Open-Meteo - Free, no API key required
async function fetchFromOpenMeteo(location, unit) {
  try {
    // First, geocode the location
    const geoResponse = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
      params: {
        name: location,
        count: 1,
        language: 'en',
        format: 'json'
      }
    })

    if (!geoResponse.data.results || geoResponse.data.results.length === 0) {
      throw new Error('Location not found')
    }

    const { latitude, longitude, name, country } = geoResponse.data.results[0]

    // Get current weather
    const weatherResponse = await axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude,
        longitude,
        current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,pressure_msl',
        temperature_unit: unit === 'C' ? 'celsius' : 'fahrenheit',
        wind_speed_unit: 'kmh',
        timezone: 'auto'
      }
    })

    const current = weatherResponse.data.current
    const weatherCodes = {
      0: 'Clear', 1: 'Mainly Clear', 2: 'Partly Cloudy', 3: 'Overcast',
      45: 'Foggy', 48: 'Depositing Rime Fog', 51: 'Light Drizzle',
      56: 'Freezing Drizzle', 61: 'Rain', 66: 'Freezing Rain',
      71: 'Snow', 77: 'Snow Grains', 80: 'Rain Showers',
      85: 'Snow Showers', 95: 'Thunderstorm', 96: 'Thunderstorm with Hail'
    }

    return {
      location: `${name}, ${country}`,
      temperature: current.temperature_2m,
      feelsLike: current.temperature_2m, // Open-Meteo doesn't provide feels-like in free tier
      condition: weatherCodes[current.weather_code] || 'Unknown',
      description: weatherCodes[current.weather_code] || 'Unknown',
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m / 3.6, // Convert km/h to m/s
      pressure: current.pressure_msl
    }
  } catch (error) {
    console.error('Open-Meteo API error:', error)
    throw error // Let it fall through to mock data
  }
}

// WeatherAPI.com - Free tier available
async function fetchFromWeatherAPI(location, unit) {
  if (!WEATHERAPI_KEY) {
    console.warn('WeatherAPI key not found, falling back to wttr.in')
    return await fetchFromWttrIn(location, unit)
  }

  try {
    const response = await axios.get('https://api.weatherapi.com/v1/current.json', {
      params: {
        key: WEATHERAPI_KEY,
        q: location,
        aqi: 'no'
      }
    })

    const data = response.data
    let temp = data.current.temp_f
    let feelsLike = data.current.feelslike_f

    if (unit === 'C') {
      temp = data.current.temp_c
      feelsLike = data.current.feelslike_c
    }

    return {
      location: `${data.location.name}, ${data.location.country}`,
      temperature: temp,
      feelsLike: feelsLike,
      condition: data.current.condition.text,
      description: data.current.condition.text,
      humidity: data.current.humidity,
      windSpeed: data.current.wind_mph / 2.237, // Convert mph to m/s
      pressure: data.current.pressure_in * 33.864 // Convert inHg to mb
    }
  } catch (error) {
    console.error('WeatherAPI error:', error)
    return await fetchFromWttrIn(location, unit)
  }
}

// OpenWeatherMap - Original implementation
async function fetchFromOpenWeather(location, unit) {
  if (!OPENWEATHER_API_KEY) {
    console.warn('OpenWeather API key not found, falling back to wttr.in')
    return await fetchFromWttrIn(location, unit)
  }

  try {
    // First, get coordinates from location name
    const geoResponse = await axios.get('https://api.openweathermap.org/geo/1.0/direct', {
      params: {
        q: location,
        limit: 1,
        appid: OPENWEATHER_API_KEY
      }
    })

    if (!geoResponse.data || geoResponse.data.length === 0) {
      throw new Error('Location not found')
    }

    const { lat, lon, name, country } = geoResponse.data[0]

    // Determine units parameter based on selected unit
    const units = unit === 'C' ? 'metric' : 'imperial'

    // Get weather data
    const weatherResponse = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
      params: {
        lat,
        lon,
        appid: OPENWEATHER_API_KEY,
        units: units
      }
    })

    const data = weatherResponse.data

    return {
      location: `${name}, ${country}`,
      temperature: data.main.temp,
      feelsLike: data.main.feels_like,
      condition: data.weather[0].main,
      description: data.weather[0].description,
      humidity: data.main.humidity,
      windSpeed: data.wind?.speed || 0,
      pressure: data.main.pressure
    }
  } catch (error) {
    console.error('OpenWeather API error:', error)
    return await fetchFromWttrIn(location, unit)
  }
}

function getMockWeatherData(location, unit = 'F') {
  // Generate mock weather data based on location
  const conditions = ['Clear', 'Clouds', 'Rain', 'Sunny', 'Partly Cloudy']
  const randomCondition = conditions[Math.floor(Math.random() * conditions.length)]
  
  // Base temperature in Fahrenheit
  const baseTempF = 72
  const tempVariation = Math.floor(Math.random() * 20) - 10
  let temperature = baseTempF + tempVariation
  let feelsLike = temperature + 2

  // Convert to Celsius if needed
  if (unit === 'C') {
    temperature = (temperature - 32) * 5 / 9
    feelsLike = (feelsLike - 32) * 5 / 9
  }

  return {
    location: location || 'New York, US',
    temperature: temperature,
    feelsLike: feelsLike,
    condition: randomCondition,
    description: `${randomCondition.toLowerCase()} conditions`,
    humidity: 60 + Math.floor(Math.random() * 20),
    windSpeed: Math.floor(Math.random() * 10),
    pressure: 1013 + Math.floor(Math.random() * 20) - 10
  }
}


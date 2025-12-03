<template>
  <div class="weather-widget">
    <div v-if="loading" class="text-center py-8">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      <p class="mt-2 text-sm text-gray-500">Loading weather...</p>
    </div>

    <div v-else-if="error" class="text-center py-8">
      <p class="text-red-500 text-sm">{{ error }}</p>
      <button
        @click="fetchWeather"
        class="mt-2 px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        Retry
      </button>
    </div>

    <div v-else-if="weather" class="text-center">
      <div class="text-5xl mb-2">{{ getWeatherIcon(weather.condition) }}</div>
      <div class="text-3xl font-bold mb-1">{{ displayTemperature(weather.temperature) }}</div>
      <div class="text-sm text-gray-600 mb-3">{{ weather.location }}</div>
      <div class="text-xs text-gray-500">
        <div>{{ weather.condition }}</div>
        <div class="mt-1">
          Feels like {{ displayTemperature(weather.feelsLike) }} • 
          Humidity {{ weather.humidity }}%
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { fetchWeatherData } from '@/services/weatherService'

const props = defineProps({
  widget: {
    type: Object,
    required: true
  }
})

const weather = ref(null)
const loading = ref(false)
const error = ref(null)

const fetchWeather = async () => {
  loading.value = true
  error.value = null

  try {
    const config = props.widget.config || {}
    const location = config.location || 'New York'
    const unit = config.unit || 'F'
    const source = config.source || 'wttr'
    const weatherData = await fetchWeatherData(location, unit, source)
    weather.value = weatherData
  } catch (err) {
    error.value = err.message || 'Failed to fetch weather'
    console.error('Error fetching weather:', err)
  } finally {
    loading.value = false
  }
}

const displayTemperature = (temp) => {
  const config = props.widget.config || {}
  const unit = config.unit || 'F'
  return `${Math.round(temp)}°${unit}`
}

const getWeatherIcon = (condition) => {
  if (!condition) return '🌤️'
  const cond = condition.toLowerCase()
  if (cond.includes('sun') || cond.includes('clear')) return '☀️'
  if (cond.includes('cloud')) return '☁️'
  if (cond.includes('rain')) return '🌧️'
  if (cond.includes('snow')) return '❄️'
  if (cond.includes('storm')) return '⛈️'
  if (cond.includes('fog') || cond.includes('mist')) return '🌫️'
  return '🌤️'
}

onMounted(() => {
  fetchWeather()
  // Refresh every hour
  const interval = setInterval(fetchWeather, 60 * 60 * 1000)
  return () => clearInterval(interval)
})

watch(() => props.widget.config, () => {
  fetchWeather()
}, { deep: true })
</script>


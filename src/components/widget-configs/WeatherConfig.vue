<template>
  <div class="space-y-4">
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-2">Weather Source</label>
      <select
        :value="config.source || 'wttr'"
        @change="updateConfig('source', $event.target.value)"
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="wttr">wttr.in (Free, No API Key Required)</option>
        <option value="openmeteo">Open-Meteo (Free, No API Key)</option>
        <option value="weatherapi">WeatherAPI.com (Free Tier)</option>
        <option value="openweather">OpenWeatherMap (Free Tier)</option>
      </select>
      <p class="mt-1 text-xs text-gray-500">wttr.in works immediately without any setup</p>
    </div>

    <div>
      <label class="block text-sm font-medium text-gray-700 mb-2">Location</label>
      <input
        :value="config.location || 'New York'"
        @input="updateConfig('location', $event.target.value)"
        type="text"
        placeholder="City name or ZIP code"
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
      <p class="mt-1 text-xs text-gray-500">Enter a city name or ZIP code</p>
    </div>

    <div>
      <label class="block text-sm font-medium text-gray-700 mb-2">Temperature Unit</label>
      <select
        :value="config.unit || 'F'"
        @change="updateConfig('unit', $event.target.value)"
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="F">Fahrenheit (°F)</option>
        <option value="C">Celsius (°C)</option>
      </select>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  config: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['update:config'])

const updateConfig = (key, value) => {
  emit('update:config', {
    ...props.config,
    [key]: value
  })
}
</script>


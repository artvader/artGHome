<template>
  <div class="clock-widget text-center">
    <!-- Digital Clock -->
    <div v-if="config.displayType !== 'analog'" class="digital-clock">
      <div class="text-4xl font-mono font-bold mb-2">{{ time }}</div>
      <div class="text-sm text-gray-600">{{ date }}</div>
      <div v-if="config.timezone" class="text-xs text-gray-500 mt-1">{{ config.timezone }}</div>
    </div>

    <!-- Analog Clock -->
    <div v-else class="analog-clock flex flex-col items-center">
      <svg :width="size" :height="size" class="mx-auto">
        <!-- Clock face -->
        <circle
          :cx="center"
          :cy="center"
          :r="radius"
          fill="white"
          stroke="#e5e7eb"
          stroke-width="2"
        />
        
        <!-- Hour markers -->
        <g v-for="i in 12" :key="i">
          <line
            :x1="center"
            :y1="center - radius + 8"
            :x2="center"
            :y2="center - radius + 3"
            stroke="#374151"
            stroke-width="2"
            :transform="`rotate(${i * 30} ${center} ${center})`"
          />
        </g>

        <!-- Hour numbers -->
        <text
          v-for="i in 12"
          :key="'num' + i"
          :x="getNumberX(i)"
          :y="getNumberY(i)"
          text-anchor="middle"
          dominant-baseline="middle"
          font-size="12"
          font-weight="bold"
          fill="#374151"
        >
          {{ i }}
        </text>

        <!-- Hour hand -->
        <line
          :x1="center"
          :y1="center"
          :x2="hourHandX"
          :y2="hourHandY"
          stroke="#1f2937"
          stroke-width="4"
          stroke-linecap="round"
        />

        <!-- Minute hand -->
        <line
          :x1="center"
          :y1="center"
          :x2="minuteHandX"
          :y2="minuteHandY"
          stroke="#4b5563"
          stroke-width="3"
          stroke-linecap="round"
        />

        <!-- Second hand -->
        <line
          :x1="center"
          :y1="center"
          :x2="secondHandX"
          :y2="secondHandY"
          stroke="#ef4444"
          stroke-width="1.5"
          stroke-linecap="round"
        />

        <!-- Center dot -->
        <circle
          :cx="center"
          :cy="center"
          r="4"
          fill="#1f2937"
        />
      </svg>
      <div class="text-sm text-gray-600 mt-2">{{ date }}</div>
      <div v-if="config.timezone" class="text-xs text-gray-500 mt-1">{{ config.timezone }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  widget: {
    type: Object,
    required: true
  }
})

const time = ref('')
const date = ref('')
const currentTime = ref(new Date())
const config = computed(() => props.widget.config || {})

// Analog clock dimensions
const size = 200
const center = size / 2
const radius = 85

let intervalId = null

const getCurrentDate = () => {
  const now = new Date()
  
  // Handle timezone if specified
  let displayDate = now
  if (config.value.timezone) {
    try {
      const timezoneDate = new Date(now.toLocaleString('en-US', { timeZone: config.value.timezone }))
      displayDate = timezoneDate
    } catch (e) {
      console.warn('Invalid timezone:', config.value.timezone)
    }
  }
  
  return displayDate
}

const updateTime = () => {
  const displayDate = getCurrentDate()
  currentTime.value = displayDate

  // Digital display
  if (config.value.displayType !== 'analog') {
    const options = {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: config.value.format === '12h'
    }
    
    time.value = displayDate.toLocaleTimeString('en-US', options)
  }
  
  const dateOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }
  date.value = displayDate.toLocaleDateString('en-US', dateOptions)
}

// Analog clock hand calculations
// Make these reactive to currentTime so they update every second
const hours = computed(() => {
  const date = currentTime.value
  return date.getHours() % 12
})

const minutes = computed(() => {
  const date = currentTime.value
  return date.getMinutes()
})

const seconds = computed(() => {
  const date = currentTime.value
  return date.getSeconds()
})

// Calculate hand positions
const hourAngle = computed(() => {
  return (hours.value * 30 + minutes.value * 0.5 - 90) * (Math.PI / 180)
})

const minuteAngle = computed(() => {
  return (minutes.value * 6 + seconds.value * 0.1 - 90) * (Math.PI / 180)
})

const secondAngle = computed(() => {
  return (seconds.value * 6 - 90) * (Math.PI / 180)
})

const hourHandLength = radius * 0.5
const minuteHandLength = radius * 0.7
const secondHandLength = radius * 0.8

const hourHandX = computed(() => center + hourHandLength * Math.cos(hourAngle.value))
const hourHandY = computed(() => center + hourHandLength * Math.sin(hourAngle.value))

const minuteHandX = computed(() => center + minuteHandLength * Math.cos(minuteAngle.value))
const minuteHandY = computed(() => center + minuteHandLength * Math.sin(minuteAngle.value))

const secondHandX = computed(() => center + secondHandLength * Math.cos(secondAngle.value))
const secondHandY = computed(() => center + secondHandLength * Math.sin(secondAngle.value))

// Calculate number positions (upright, not rotated)
const numberRadius = radius - 20 // Position numbers slightly inside the markers

const getNumberX = (hour) => {
  // Convert hour to angle: 12 o'clock is at -90 degrees (top)
  const angle = ((hour * 30) - 90) * (Math.PI / 180)
  return center + numberRadius * Math.cos(angle)
}

const getNumberY = (hour) => {
  const angle = ((hour * 30) - 90) * (Math.PI / 180)
  return center + numberRadius * Math.sin(angle)
}

onMounted(() => {
  updateTime()
  intervalId = setInterval(updateTime, 1000)
})

onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId)
  }
})
</script>

<style scoped>
.analog-clock svg {
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}
</style>



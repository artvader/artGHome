<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click.self="$emit('close')">
    <div class="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
      <div class="p-6">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-2xl font-bold text-gray-800">Add Widget</h2>
          <button
            @click="$emit('close')"
            class="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            v-for="widgetType in widgetTypes"
            :key="widgetType.type"
            @click="selectWidget(widgetType)"
            class="border-2 border-gray-200 rounded-lg p-4 cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all"
            :class="{ 'border-blue-500 bg-blue-50': selectedWidget?.type === widgetType.type }"
          >
            <div class="flex items-center gap-3 mb-2">
              <div class="text-2xl">{{ widgetType.icon }}</div>
              <h3 class="text-lg font-semibold">{{ widgetType.name }}</h3>
            </div>
            <p class="text-sm text-gray-600">{{ widgetType.description }}</p>
          </div>
        </div>

        <div v-if="selectedWidget" class="mt-6 pt-6 border-t border-gray-200">
          <h3 class="text-lg font-semibold mb-4">Configure {{ selectedWidget.name }}</h3>
          <component
            :is="selectedWidget.configComponent"
            :config="widgetConfig"
            @update:config="widgetConfig = $event"
          />
        </div>

        <div class="mt-6 flex justify-end gap-3">
          <button
            @click="$emit('close')"
            class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            @click="handleAdd"
            :disabled="!selectedWidget"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add Widget
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import NewsConfig from './widget-configs/NewsConfig.vue'
import WeatherConfig from './widget-configs/WeatherConfig.vue'
import ClockConfig from './widget-configs/ClockConfig.vue'
import CalendarConfig from './widget-configs/CalendarConfig.vue'
import SearchConfig from './widget-configs/SearchConfig.vue'

const emit = defineEmits(['close', 'add'])

const widgetTypes = [
  {
    type: 'news',
    name: 'News Feed',
    icon: '📰',
    description: 'Get the latest news from various sources',
    configComponent: NewsConfig,
    fullWidth: false
  },
  {
    type: 'weather',
    name: 'Weather',
    icon: '🌤️',
    description: 'Check current weather conditions',
    configComponent: WeatherConfig,
    fullWidth: false
  },
  {
    type: 'clock',
    name: 'Clock',
    icon: '🕐',
    description: 'Display current time',
    configComponent: ClockConfig,
    fullWidth: false
  },
  {
    type: 'calendar',
    name: 'Calendar',
    icon: '📅',
    description: 'View monthly calendar',
    configComponent: CalendarConfig,
    fullWidth: false
  },
  {
    type: 'search',
    name: 'Search',
    icon: '🔍',
    description: 'Quick Google search (spans full width)',
    configComponent: SearchConfig,
    fullWidth: true
  }
]

const selectedWidget = ref(null)
const widgetConfig = ref({})

const selectWidget = (widget) => {
  selectedWidget.value = widget
  widgetConfig.value = {}
}

const handleAdd = () => {
  if (selectedWidget.value) {
    emit('add', {
      type: selectedWidget.value.type,
      title: selectedWidget.value.name,
      config: widgetConfig.value,
      fullWidth: selectedWidget.value.fullWidth || false
    })
  }
}
</script>


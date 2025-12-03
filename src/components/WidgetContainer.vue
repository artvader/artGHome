<template>
  <div class="widget relative group" :class="{ 'cursor-move': editMode }">
    <div class="widget-header">
      <div class="flex items-center gap-2 flex-1">
        <div
          v-if="editMode"
          class="drag-handle cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600 transition-colors"
          title="Drag to reorder"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8h16M4 16h16" />
          </svg>
        </div>
        <h3 class="widget-title">{{ widget.title }}</h3>
      </div>
      <div class="flex gap-2">
        <button
          v-if="editMode"
          @click="$emit('remove', widget.id)"
          class="text-red-500 hover:text-red-700 transition-colors"
          title="Remove widget"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <button
          @click="showSettings = true"
          class="text-gray-500 hover:text-gray-700 transition-colors"
          title="Settings"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      </div>
    </div>

    <div class="widget-content">
      <component
        :is="widgetComponent"
        :widget="widget"
        @update="handleUpdate"
      />
    </div>

    <WidgetSettingsModal
      v-if="showSettings"
      :widget="widget"
      @close="showSettings = false"
      @save="handleSave"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import NewsWidget from './widgets/NewsWidget.vue'
import WeatherWidget from './widgets/WeatherWidget.vue'
import ClockWidget from './widgets/ClockWidget.vue'
import CalendarWidget from './widgets/CalendarWidget.vue'
import SearchWidget from './widgets/SearchWidget.vue'
import WidgetSettingsModal from './WidgetSettingsModal.vue'

const props = defineProps({
  widget: {
    type: Object,
    required: true
  },
  editMode: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['remove', 'update'])

const showSettings = ref(false)

const widgetComponent = computed(() => {
  const components = {
    'news': NewsWidget,
    'weather': WeatherWidget,
    'clock': ClockWidget,
    'calendar': CalendarWidget,
    'search': SearchWidget
  }
  return components[props.widget.type] || NewsWidget
})

const handleUpdate = (updates) => {
  emit('update', props.widget.id, updates)
}

const handleSave = (updates) => {
  emit('update', props.widget.id, updates)
  showSettings.value = false
}
</script>


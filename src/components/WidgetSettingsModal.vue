<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click.self="$emit('close')">
    <div class="bg-white rounded-lg shadow-xl max-w-lg w-full mx-4">
      <div class="p-6">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-2xl font-bold text-gray-800">Widget Settings</h2>
          <button
            @click="$emit('close')"
            class="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Widget Title</label>
            <input
              v-model="localConfig.title"
              type="text"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <component
            v-if="configComponent"
            :is="configComponent"
            :config="widget.config"
            @update:config="localConfig = { ...localConfig, ...$event }"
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
            @click="handleSave"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import NewsConfig from './widget-configs/NewsConfig.vue'
import WeatherConfig from './widget-configs/WeatherConfig.vue'
import ClockConfig from './widget-configs/ClockConfig.vue'

const props = defineProps({
  widget: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'save'])

const localConfig = ref({
  title: props.widget.title,
  ...props.widget.config
})

const configComponents = {
  'news': NewsConfig,
  'weather': WeatherConfig,
  'clock': ClockConfig
}

const configComponent = computed(() => {
  return configComponents[props.widget.type]
})

onMounted(() => {
  localConfig.value = {
    title: props.widget.title,
    ...props.widget.config
  }
})

const handleSave = () => {
  emit('save', {
    title: localConfig.value.title,
    config: { ...localConfig.value, title: undefined }
  })
}
</script>


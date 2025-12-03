<template>
  <div class="space-y-4">
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-2">Display Type</label>
      <select
        :value="config.displayType || 'digital'"
        @change="updateConfig('displayType', $event.target.value)"
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="digital">Digital</option>
        <option value="analog">Analog</option>
      </select>
    </div>

    <div>
      <label class="block text-sm font-medium text-gray-700 mb-2">Time Format</label>
      <select
        :value="config.format || '24h'"
        @change="updateConfig('format', $event.target.value)"
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="24h">24-hour</option>
        <option value="12h">12-hour</option>
      </select>
      <p class="mt-1 text-xs text-gray-500">Only applies to digital display</p>
    </div>

    <div>
      <label class="block text-sm font-medium text-gray-700 mb-2">Timezone (optional)</label>
      <input
        :value="config.timezone || ''"
        @input="updateConfig('timezone', $event.target.value)"
        type="text"
        placeholder="e.g., America/New_York, Europe/London"
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
      <p class="mt-1 text-xs text-gray-500">Leave empty for local time</p>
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


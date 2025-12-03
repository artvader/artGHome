<template>
  <div class="space-y-4">
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-2">Week Starts On</label>
      <select
        :value="config.startWeekOn || 'sunday'"
        @change="updateConfig('startWeekOn', $event.target.value)"
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="sunday">Sunday</option>
        <option value="monday">Monday</option>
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


<template>
  <div class="space-y-4">
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-2">News Source</label>
      <select
        :value="config.source || 'gnews'"
        @change="updateConfig('source', $event.target.value)"
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="gnews">GNews (Recommended - Free)</option>
        <option value="mediastack">mediastack (Taiwan/Philippines)</option>
        <option value="newsapi">NewsAPI</option>
        <option value="guardian">The Guardian</option>
        <option value="newsdata">NewsData.io</option>
      </select>
      <p class="mt-1 text-xs text-gray-500">GNews and mediastack work best for your interests</p>
    </div>

    <div>
      <label class="block text-sm font-medium text-gray-700 mb-2">Category</label>
      <select
        :value="config.category || 'general'"
        @change="updateConfig('category', $event.target.value)"
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="general">General</option>
        <option value="world">World News</option>
        <option value="technology">Technology</option>
        <option value="tech">Tech News</option>
        <option value="gadgets">Gadgets</option>
        <option value="comics">Comics</option>
        <option value="scifi">Sci-Fi</option>
        <option value="business">Business</option>
        <option value="sports">Sports</option>
        <option value="entertainment">Entertainment</option>
        <option value="health">Health</option>
        <option value="science">Science</option>
      </select>
    </div>

    <div>
      <label class="block text-sm font-medium text-gray-700 mb-2">Country/Region</label>
      <select
        :value="config.country || 'world'"
        @change="updateConfig('country', $event.target.value)"
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="world">World</option>
        <option value="us">United States</option>
        <option value="gb">United Kingdom</option>
        <option value="tw">Taiwan</option>
        <option value="ph">Philippines</option>
        <option value="ca">Canada</option>
        <option value="au">Australia</option>
        <option value="de">Germany</option>
        <option value="fr">France</option>
        <option value="jp">Japan</option>
        <option value="kr">South Korea</option>
      </select>
    </div>

    <div>
      <label class="block text-sm font-medium text-gray-700 mb-2">Search Query (optional)</label>
      <input
        :value="config.query || ''"
        @input="updateConfig('query', $event.target.value)"
        type="text"
        placeholder="e.g., technology, AI, sports"
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
    </div>

    <div>
      <label class="block text-sm font-medium text-gray-700 mb-2">Number of Articles</label>
      <input
        :value="config.limit || 5"
        @input="updateConfig('limit', parseInt($event.target.value) || 5)"
        type="number"
        min="1"
        max="20"
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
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


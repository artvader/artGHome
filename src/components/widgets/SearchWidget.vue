<template>
  <div class="search-widget">
    <form @submit.prevent="handleSearch" class="flex gap-2">
      <div class="flex-1 relative">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search Google..."
          class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
        />
        <svg
          class="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>
      <button
        type="submit"
        class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
      >
        Search
      </button>
    </form>
    
    <div v-if="recentSearches.length > 0" class="mt-4">
      <p class="text-xs text-gray-500 mb-2">Recent searches:</p>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="(search, index) in recentSearches"
          :key="index"
          @click="searchQuery = search; handleSearch()"
          class="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
        >
          {{ search }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const props = defineProps({
  widget: {
    type: Object,
    required: true
  }
})

const config = computed(() => props.widget.config || {})
const searchQuery = ref('')
const recentSearches = ref([])

const RECENT_SEARCHES_KEY = 'artghome_recent_searches'
const MAX_RECENT_SEARCHES = 5

onMounted(() => {
  loadRecentSearches()
})

const loadRecentSearches = () => {
  try {
    const stored = localStorage.getItem(RECENT_SEARCHES_KEY)
    if (stored) {
      recentSearches.value = JSON.parse(stored).slice(0, MAX_RECENT_SEARCHES)
    }
  } catch (error) {
    console.error('Error loading recent searches:', error)
  }
}

const saveRecentSearch = (query) => {
  try {
    // Remove if already exists
    const filtered = recentSearches.value.filter(s => s !== query)
    // Add to beginning
    filtered.unshift(query)
    // Keep only max items
    recentSearches.value = filtered.slice(0, MAX_RECENT_SEARCHES)
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(recentSearches.value))
  } catch (error) {
    console.error('Error saving recent search:', error)
  }
}

const handleSearch = () => {
  const query = searchQuery.value.trim()
  if (!query) return

  // Save to recent searches
  saveRecentSearch(query)

  // Open Google search in new tab
  const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`
  window.open(searchUrl, '_blank')
  
  // Clear the input
  searchQuery.value = ''
}
</script>


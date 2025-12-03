<template>
  <div class="news-widget">
    <div v-if="loading" class="text-center py-8">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      <p class="mt-2 text-sm text-gray-500">Loading news...</p>
    </div>

    <div v-else-if="error" class="text-center py-8">
      <p class="text-red-500 text-sm">{{ error }}</p>
      <button
        @click="fetchNews"
        class="mt-2 px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        Retry
      </button>
    </div>

    <div v-else-if="articles.length === 0" class="text-center py-8">
      <p class="text-gray-500 text-sm">No articles found</p>
    </div>

    <div v-else class="space-y-3">
      <article
        v-for="article in articles"
        :key="article.url"
        class="border-b border-gray-100 pb-3 last:border-0 last:pb-0"
      >
        <a
          :href="article.url"
          target="_blank"
          rel="noopener noreferrer"
          class="block hover:text-blue-600 transition-colors"
        >
          <h4 class="font-semibold text-sm mb-1 line-clamp-2">{{ article.title }}</h4>
          <p v-if="article.description" class="text-xs text-gray-600 line-clamp-2 mb-1">
            {{ article.description }}
          </p>
          <div class="flex items-center gap-2 text-xs text-gray-400">
            <span v-if="article.source">{{ article.source }}</span>
            <span v-if="article.publishedAt" class="text-gray-300">•</span>
            <span v-if="article.publishedAt">{{ formatDate(article.publishedAt) }}</span>
          </div>
        </a>
      </article>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { fetchNewsArticles } from '@/services/newsService'

const props = defineProps({
  widget: {
    type: Object,
    required: true
  }
})

const articles = ref([])
const loading = ref(false)
const error = ref(null)

const fetchNews = async () => {
  console.log('📰 NewsWidget: fetchNews called', props.widget)
  loading.value = true
  error.value = null

  try {
    const config = props.widget.config || {}
    console.log('📰 NewsWidget: Config:', config)
    const newsData = await fetchNewsArticles({
      source: config.source || 'gnews',
      category: config.category || 'general',
      country: config.country || 'world',
      query: config.query || '',
      limit: config.limit || 5
    })
    console.log('📰 NewsWidget: Received', newsData.length, 'articles')
    articles.value = newsData
  } catch (err) {
    error.value = err.message || 'Failed to fetch news'
    console.error('Error fetching news:', err)
  } finally {
    loading.value = false
  }
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString()
}

onMounted(() => {
  fetchNews()
  // Refresh every 30 minutes
  const interval = setInterval(fetchNews, 30 * 60 * 1000)
  return () => clearInterval(interval)
})

watch(() => props.widget.config, () => {
  fetchNews()
}, { deep: true })
</script>


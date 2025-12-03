import axios from 'axios'

// Free news APIs - users will need to add their own API keys
const NEWS_API_KEY = import.meta.env.VITE_NEWS_API_KEY || ''
const NEWS_DATA_API_KEY = import.meta.env.VITE_NEWS_DATA_API_KEY || ''
const GUARDIAN_API_KEY = import.meta.env.VITE_GUARDIAN_API_KEY || ''
const GNEWS_API_KEY = import.meta.env.VITE_GNEWS_API_KEY || ''
const MEDIASTACK_API_KEY = import.meta.env.VITE_MEDIASTACK_API_KEY || ''

// Cache configuration
const CACHE_PREFIX = 'gnews_cache_'
const CACHE_DURATION = 12 * 60 * 60 * 1000 // 12 hours in milliseconds
const CALL_COUNTER_KEY = 'gnews_daily_calls'
const CALL_DATE_KEY = 'gnews_call_date'
const MAX_DAILY_CALLS = 100

// Cache utility functions
function getCacheKey(config) {
  const { source, category, country, query, limit } = config
  return `${CACHE_PREFIX}${source}_${category}_${country || 'world'}_${query || 'none'}_${limit}`
}

function getCachedNews(cacheKey) {
  try {
    const cached = localStorage.getItem(cacheKey)
    if (!cached) return null
    
    const { data, timestamp } = JSON.parse(cached)
    const now = Date.now()
    
    // Check if cache is still valid
    if (now - timestamp < CACHE_DURATION) {
      console.log('📦 Using cached news data')
      return data
    } else {
      // Cache expired, remove it
      localStorage.removeItem(cacheKey)
      console.log('⏰ Cache expired, will fetch fresh data')
      return null
    }
  } catch (error) {
    console.error('Error reading cache:', error)
    return null
  }
}

function setCachedNews(cacheKey, data) {
  try {
    const cacheData = {
      data,
      timestamp: Date.now()
    }
    localStorage.setItem(cacheKey, JSON.stringify(cacheData))
    console.log('💾 News data cached')
  } catch (error) {
    console.error('Error caching news:', error)
    // If storage is full, try to clear old cache entries
    clearOldCacheEntries()
  }
}

function clearOldCacheEntries() {
  try {
    const keys = Object.keys(localStorage)
    const now = Date.now()
    let cleared = 0
    
    keys.forEach(key => {
      if (key.startsWith(CACHE_PREFIX)) {
        try {
          const cached = localStorage.getItem(key)
          if (cached) {
            const { timestamp } = JSON.parse(cached)
            if (now - timestamp >= CACHE_DURATION) {
              localStorage.removeItem(key)
              cleared++
            }
          }
        } catch (e) {
          // Invalid cache entry, remove it
          localStorage.removeItem(key)
          cleared++
        }
      }
    })
    
    if (cleared > 0) {
      console.log(`🧹 Cleared ${cleared} expired cache entries`)
    }
  } catch (error) {
    console.error('Error clearing old cache:', error)
  }
}

function findFallbackCache(category) {
  try {
    const keys = Object.keys(localStorage)
    const now = Date.now()
    
    // Look for any valid cache entry for the same category
    for (const key of keys) {
      if (key.startsWith(CACHE_PREFIX) && key.includes(`_${category}_`)) {
        try {
          const cached = localStorage.getItem(key)
          if (cached) {
            const { data, timestamp } = JSON.parse(cached)
            if (now - timestamp < CACHE_DURATION) {
              return data
            }
          }
        } catch (e) {
          // Skip invalid entries
        }
      }
    }
    return null
  } catch (error) {
    return null
  }
}

// API call counter functions
function getDailyCallCount() {
  try {
    const callDate = localStorage.getItem(CALL_DATE_KEY)
    const today = new Date().toDateString()
    
    // If no date stored or date is different, reset counter
    if (!callDate || callDate !== today) {
      localStorage.setItem(CALL_DATE_KEY, today)
      localStorage.setItem(CALL_COUNTER_KEY, '0')
      return 0
    }
    
    const count = parseInt(localStorage.getItem(CALL_COUNTER_KEY) || '0', 10)
    return count
  } catch (error) {
    console.error('Error reading call count:', error)
    return 0
  }
}

function incrementCallCount() {
  try {
    const today = new Date().toDateString()
    const callDate = localStorage.getItem(CALL_DATE_KEY)
    
    // Reset if it's a new day
    if (!callDate || callDate !== today) {
      localStorage.setItem(CALL_DATE_KEY, today)
      localStorage.setItem(CALL_COUNTER_KEY, '1')
      return 1
    }
    
    const currentCount = parseInt(localStorage.getItem(CALL_COUNTER_KEY) || '0', 10)
    const newCount = currentCount + 1
    localStorage.setItem(CALL_COUNTER_KEY, newCount.toString())
    return newCount
  } catch (error) {
    console.error('Error incrementing call count:', error)
    return 0
  }
}

function canMakeAPICall() {
  const currentCount = getDailyCallCount()
  return currentCount < MAX_DAILY_CALLS
}

// Export utility function to check API call status
export function getGNewsCallStatus() {
  const count = getDailyCallCount()
  return {
    current: count,
    max: MAX_DAILY_CALLS,
    remaining: MAX_DAILY_CALLS - count,
    canMakeCall: canMakeAPICall()
  }
}

export async function fetchNewsArticles(config = {}) {
  const {
    source = 'gnews',
    category = 'general',
    country = 'world',
    query = '',
    limit = 5
  } = config

  console.log('📰 fetchNewsArticles called:', { source, category, country, query, limit })

  try {
    switch (source) {
      case 'newsapi':
        return await fetchFromNewsAPI({ category, country, query, limit })
      case 'guardian':
        return await fetchFromGuardian({ category, query, limit })
      case 'newsdata':
        return await fetchFromNewsData({ category, country, query, limit })
      case 'gnews':
        return await fetchFromGNews({ category, country, query, limit })
      case 'mediastack':
        return await fetchFromMediaStack({ category, country, query, limit })
      default:
        return await fetchFromGNews({ category, country, query, limit })
    }
  } catch (error) {
    console.error('Error fetching news:', error)
    // Fallback to mock data if API fails
    return getMockNewsArticles(limit)
  }
}

async function fetchFromNewsAPI({ category, country, query, limit }) {
  if (!NEWS_API_KEY) {
    // Silently fall back to GNews if available, otherwise use mock data
    if (GNEWS_API_KEY) {
      console.info('NewsAPI not configured. Automatically using GNews instead.')
      return await fetchFromGNews({ category, country, query, limit })
    }
    console.warn('NewsAPI key not found. Using mock data. To use NewsAPI, add VITE_NEWS_API_KEY to your .env file, or switch to GNews.')
    return getMockNewsArticles(limit, category)
  }

  try {
    let url = 'https://newsapi.org/v2/top-headlines'
    const params = {
      apiKey: NEWS_API_KEY,
      pageSize: limit
    }

    if (query) {
      url = 'https://newsapi.org/v2/everything'
      params.q = query
      params.sortBy = 'publishedAt'
    } else {
      params.category = category
      params.country = country
    }

    const response = await axios.get(url, { params })
    return response.data.articles.map(article => ({
      title: article.title,
      description: article.description,
      url: article.url,
      source: article.source?.name || 'Unknown',
      publishedAt: article.publishedAt,
      imageUrl: article.urlToImage
    }))
  } catch (error) {
    console.error('NewsAPI error:', error)
    return getMockNewsArticles(limit)
  }
}

async function fetchFromGuardian({ category, query, limit }) {
  if (!GUARDIAN_API_KEY) {
    console.warn('Guardian API key not found, using mock data')
    return getMockNewsArticles(limit)
  }

  try {
    const params = {
      'api-key': GUARDIAN_API_KEY,
      'page-size': limit,
      'show-fields': 'thumbnail,trailText'
    }

    if (query) {
      params.q = query
    } else {
      // Map category to Guardian section
      const sectionMap = {
        general: '',
        business: 'business',
        technology: 'technology',
        sports: 'sport',
        entertainment: 'culture',
        health: 'society',
        science: 'science'
      }
      if (sectionMap[category]) {
        params.section = sectionMap[category]
      }
    }

    const response = await axios.get('https://content.guardianapis.com/search', { params })
    return response.data.response.results.map(article => ({
      title: article.webTitle,
      description: article.fields?.trailText || '',
      url: article.webUrl,
      source: 'The Guardian',
      publishedAt: article.webPublicationDate,
      imageUrl: article.fields?.thumbnail
    }))
  } catch (error) {
    console.error('Guardian API error:', error)
    return getMockNewsArticles(limit)
  }
}

async function fetchFromNewsData({ category, country, query, limit }) {
  if (!NEWS_DATA_API_KEY) {
    console.warn('NewsData.io API key not found, using mock data')
    return getMockNewsArticles(limit)
  }

  try {
    const params = {
      apikey: NEWS_DATA_API_KEY,
      size: limit
    }

    if (query) {
      params.q = query
    } else {
      params.category = category
      params.country = country
    }

    const response = await axios.get('https://newsdata.io/api/1/news', { params })
    return response.data.results.map(article => ({
      title: article.title,
      description: article.description,
      url: article.link,
      source: article.source_id || 'Unknown',
      publishedAt: article.pubDate,
      imageUrl: article.image_url
    }))
  } catch (error) {
    console.error('NewsData.io API error:', error)
    return getMockNewsArticles(limit)
  }
}

async function fetchFromGNews({ category, country, query, limit }) {
  // Check cache first
  const cacheKey = getCacheKey({ source: 'gnews', category, country, query, limit })
  const cachedData = getCachedNews(cacheKey)
  if (cachedData) {
    return cachedData
  }
  
  // Check API call limit
  const callCount = getDailyCallCount()
  if (!canMakeAPICall()) {
    console.warn(`⚠️ Daily API call limit reached (${callCount}/${MAX_DAILY_CALLS}). Using cached data or mock data.`)
    // Try to find any cached data for this category, even if parameters don't match exactly
    const fallbackCache = findFallbackCache(category)
    if (fallbackCache) {
      console.log('📦 Using fallback cached data')
      return fallbackCache
    }
    return getMockNewsArticles(limit, category)
  }
  
  // Debug: Check if API key is loaded
  console.log('🔑 GNews API Key loaded:', GNEWS_API_KEY ? 'Yes (length: ' + GNEWS_API_KEY.length + ')' : 'No')
  console.log('🔑 Environment check:', {
    DEV: import.meta.env.DEV,
    MODE: import.meta.env.MODE,
    hasKey: !!GNEWS_API_KEY
  })
  
  if (!GNEWS_API_KEY) {
    console.warn('GNews API key not found, using mock data. Make sure VITE_GNEWS_API_KEY is in your .env file and dev server is restarted.')
    return getMockNewsArticles(limit, category)
  }
  
  console.log(`📊 API Calls today: ${callCount + 1}/${MAX_DAILY_CALLS}`)

  try {
    // Map categories to GNews topics
    const topicMap = {
      technology: 'technology',
      tech: 'technology',
      gadgets: 'technology',
      general: 'general',
      world: 'world',
      business: 'business',
      sports: 'sports',
      entertainment: 'entertainment',
      health: 'health',
      science: 'science',
      scifi: 'science', // Sci-fi often falls under science
      comics: 'entertainment' // Comics often fall under entertainment
    }

    const params = {
      apikey: GNEWS_API_KEY,
      max: limit,
      lang: 'en'
    }

    // Use query if provided (for comics, scifi, gadgets)
    if (query) {
      params.q = query
      // When using query, use search endpoint instead
      var apiUrl = 'https://gnews.io/api/v4/search'
    } else {
      const topic = topicMap[category] || 'general'
      params.topic = topic
      var apiUrl = 'https://gnews.io/api/v4/top-headlines'
    }

    // Add country if specified
    if (country && country !== 'world') {
      params.country = country
    }

    console.log('GNews API Request:', { url: apiUrl, params: { ...params, apikey: '***' } })

    // Use proxy in development to avoid CORS issues
    const isDev = import.meta.env.DEV
    
    // In development, try using a CORS proxy if direct request fails
    if (isDev) {
      // Try direct request first, fallback to CORS proxy if needed
      try {
        console.log('Attempting direct GNews API call...')
        const response = await axios.get(apiUrl, { params })
        console.log('GNews API Response:', response.status, response.data)
        
        if (!response.data.articles || response.data.articles.length === 0) {
          console.warn('GNews API returned no articles, using mock data')
          return getMockNewsArticles(limit, category)
        }

        console.log('GNews API Success! Found', response.data.articles.length, 'articles')
        const articles = response.data.articles.map(article => ({
          title: article.title,
          description: article.description,
          url: article.url,
          source: article.source?.name || 'Unknown',
          publishedAt: article.publishedAt,
          imageUrl: article.image
        }))
        
        // Cache the results and increment call count
        setCachedNews(cacheKey, articles)
        incrementCallCount()
        
        return articles
      } catch (corsError) {
        // If CORS error, try with a CORS proxy
        console.error('Direct GNews API call failed:', {
          message: corsError.message,
          code: corsError.code,
          status: corsError.response?.status,
          statusText: corsError.response?.statusText,
          data: corsError.response?.data
        })
        
        if (corsError.message.includes('CORS') || corsError.code === 'ERR_NETWORK' || corsError.response?.status === 0 || !corsError.response) {
          console.warn('CORS issue detected, using CORS proxy')
          try {
            const fullUrl = apiUrl + '?' + new URLSearchParams(params).toString()
            console.log('Using CORS proxy for:', fullUrl.replace(GNEWS_API_KEY, '***'))
            const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(fullUrl)}`
            const proxyResponse = await axios.get(proxyUrl)
            console.log('CORS proxy response received')
            const data = JSON.parse(proxyResponse.data.contents)
            
            if (!data.articles || data.articles.length === 0) {
              console.warn('GNews API returned no articles via proxy')
              return getMockNewsArticles(limit, category)
            }

            console.log('GNews API Success via proxy! Found', data.articles.length, 'articles')
            const articles = data.articles.map(article => ({
              title: article.title,
              description: article.description,
              url: article.url,
              source: article.source?.name || 'Unknown',
              publishedAt: article.publishedAt,
              imageUrl: article.image
            }))
            
            // Cache the results and increment call count
            setCachedNews(cacheKey, articles)
            incrementCallCount()
            
            return articles
          } catch (proxyError) {
            console.error('CORS proxy also failed:', proxyError.message, proxyError.response?.data)
            return getMockNewsArticles(limit, category)
          }
        }
        
        // If it's an API error (like 401, 403), don't use proxy
        if (corsError.response?.status === 401 || corsError.response?.status === 403) {
          console.error('GNews API authentication failed. Check your API key.')
          return getMockNewsArticles(limit, category)
        }
        
        console.error('GNews API error (not CORS):', corsError.message)
        throw corsError
      }
    } else {
      // Production: direct API call
      const response = await axios.get(apiUrl, { params })
      
      if (!response.data.articles || response.data.articles.length === 0) {
        return getMockNewsArticles(limit, category)
      }

      const articles = response.data.articles.map(article => ({
        title: article.title,
        description: article.description,
        url: article.url,
        source: article.source?.name || 'Unknown',
        publishedAt: article.publishedAt,
        imageUrl: article.image
      }))
      
      // Cache the results and increment call count
      setCachedNews(cacheKey, articles)
      incrementCallCount()
      
      return articles
    }
  } catch (error) {
    console.error('GNews API error:', error.message, error.response?.data || error.response?.statusText)
    // If it's an API error (like invalid key), show more details
    if (error.response?.status === 401 || error.response?.status === 403) {
      console.error('GNews API authentication failed. Check your API key.')
    }
    return getMockNewsArticles(limit, category)
  }
}

async function fetchFromMediaStack({ category, country, query, limit }) {
  if (!MEDIASTACK_API_KEY) {
    console.warn('mediastack API key not found, using mock data')
    return getMockNewsArticles(limit, category)
  }

  try {
    // Map categories to mediastack categories
    const categoryMap = {
      technology: 'technology',
      tech: 'technology',
      gadgets: 'technology',
      general: 'general',
      world: 'general',
      business: 'business',
      sports: 'sports',
      entertainment: 'entertainment',
      health: 'health',
      science: 'science',
      scifi: 'science',
      comics: 'entertainment'
    }

    const params = {
      access_key: MEDIASTACK_API_KEY,
      limit: limit,
      languages: 'en'
    }

    // Use query if provided
    if (query) {
      params.keywords = query
    } else {
      const mappedCategory = categoryMap[category] || 'general'
      params.categories = mappedCategory
    }

    // Add country if specified (supports tw for Taiwan, ph for Philippines)
    if (country && country !== 'world') {
      params.countries = country
    }

    const response = await axios.get('https://api.mediastack.com/v1/news', { params })
    
    if (!response.data.data || response.data.data.length === 0) {
      return getMockNewsArticles(limit, category)
    }

    return response.data.data.map(article => ({
      title: article.title,
      description: article.description || '',
      url: article.url,
      source: article.source || 'Unknown',
      publishedAt: article.published_at,
      imageUrl: article.image
    }))
  } catch (error) {
    console.error('mediastack API error:', error)
    return getMockNewsArticles(limit, category)
  }
}

function getMockNewsArticles(limit, category = 'general') {
  const categoryArticles = {
    technology: [
      {
        title: 'Latest AI Breakthrough Revolutionizes Machine Learning',
        description: 'Researchers announce a new AI model that can process information 10x faster than previous systems.',
        url: '#',
        source: 'Tech News',
        publishedAt: new Date().toISOString(),
        imageUrl: null
      },
      {
        title: 'New Smartphone Features Advanced Camera Technology',
        description: 'The latest flagship device introduces revolutionary photography capabilities.',
        url: '#',
        source: 'Gadget Review',
        publishedAt: new Date(Date.now() - 3600000).toISOString(),
        imageUrl: null
      }
    ],
    gadgets: [
      {
        title: 'Revolutionary Smartwatch Launches with Health Monitoring',
        description: 'New wearable device tracks advanced health metrics with unprecedented accuracy.',
        url: '#',
        source: 'Gadget World',
        publishedAt: new Date().toISOString(),
        imageUrl: null
      },
      {
        title: 'Next-Gen Gaming Console Announced',
        description: 'Gaming enthusiasts excited about the latest console with cutting-edge graphics.',
        url: '#',
        source: 'Tech Gaming',
        publishedAt: new Date(Date.now() - 3600000).toISOString(),
        imageUrl: null
      }
    ],
    comics: [
      {
        title: 'Major Comic Book Event Shakes Up Universe',
        description: 'Iconic characters face their greatest challenge yet in this month\'s crossover event.',
        url: '#',
        source: 'Comic News',
        publishedAt: new Date().toISOString(),
        imageUrl: null
      },
      {
        title: 'New Graphic Novel Series Debuts',
        description: 'Acclaimed creators launch an exciting new series that promises to redefine the genre.',
        url: '#',
        source: 'Comics Daily',
        publishedAt: new Date(Date.now() - 3600000).toISOString(),
        imageUrl: null
      }
    ],
    scifi: [
      {
        title: 'Scientists Discover Potential Signs of Extraterrestrial Life',
        description: 'New findings from space exploration missions reveal intriguing possibilities.',
        url: '#',
        source: 'Science News',
        publishedAt: new Date().toISOString(),
        imageUrl: null
      },
      {
        title: 'New Sci-Fi Series Explores Future Technology',
        description: 'Award-winning show examines how emerging tech might shape humanity\'s future.',
        url: '#',
        source: 'Sci-Fi Weekly',
        publishedAt: new Date(Date.now() - 3600000).toISOString(),
        imageUrl: null
      }
    ],
    world: [
      {
        title: 'Global Summit Addresses Climate Change',
        description: 'World leaders convene to discuss urgent environmental action plans.',
        url: '#',
        source: 'World News',
        publishedAt: new Date().toISOString(),
        imageUrl: null
      },
      {
        title: 'International Trade Agreement Reached',
        description: 'Major economies sign historic trade deal expected to boost global commerce.',
        url: '#',
        source: 'Global Times',
        publishedAt: new Date(Date.now() - 3600000).toISOString(),
        imageUrl: null
      }
    ]
  }

  const mockArticles = categoryArticles[category] || [
    {
      title: 'Breaking: Major Technology Breakthrough Announced',
      description: 'Scientists have made a significant advancement in quantum computing that could revolutionize the industry.',
      url: '#',
      source: 'Tech News',
      publishedAt: new Date().toISOString(),
      imageUrl: null
    },
    {
      title: 'Global Markets Show Strong Performance',
      description: 'Stock markets around the world are experiencing positive trends this quarter.',
      url: '#',
      source: 'Financial Times',
      publishedAt: new Date(Date.now() - 3600000).toISOString(),
      imageUrl: null
    },
    {
      title: 'New Study Reveals Health Benefits of Exercise',
      description: 'Research shows that regular physical activity can significantly improve mental and physical health.',
      url: '#',
      source: 'Health Journal',
      publishedAt: new Date(Date.now() - 7200000).toISOString(),
      imageUrl: null
    },
    {
      title: 'Sports Team Wins Championship',
      description: 'In an exciting match, the team secured their first championship in over a decade.',
      url: '#',
      source: 'Sports Daily',
      publishedAt: new Date(Date.now() - 10800000).toISOString(),
      imageUrl: null
    },
    {
      title: 'Entertainment Industry Embraces New Technology',
      description: 'Film and television producers are adopting innovative technologies to enhance viewer experiences.',
      url: '#',
      source: 'Entertainment Weekly',
      publishedAt: new Date(Date.now() - 14400000).toISOString(),
      imageUrl: null
    }
  ]

  return mockArticles.slice(0, limit)
}


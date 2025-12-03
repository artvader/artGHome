import { ref } from 'vue'

const STORAGE_KEY = 'artghome_widgets'

const widgets = ref([])

export function useWidgetStore() {
  const loadFromStorage = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        widgets.value = JSON.parse(stored)
      }
    } catch (error) {
      console.error('Error loading widgets from storage:', error)
      widgets.value = []
    }
  }

  const saveToStorage = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(widgets.value))
    } catch (error) {
      console.error('Error saving widgets to storage:', error)
    }
  }

  // Load on initialization
  if (widgets.value.length === 0) {
    loadFromStorage()
  }

  return {
    getWidgets() {
      return widgets.value
    },

    addWidget(widget) {
      widgets.value.push(widget)
      saveToStorage()
    },

    removeWidget(widgetId) {
      widgets.value = widgets.value.filter(w => w.id !== widgetId)
      saveToStorage()
    },

    updateWidget(widgetId, updates) {
      const index = widgets.value.findIndex(w => w.id === widgetId)
      if (index !== -1) {
        widgets.value[index] = { ...widgets.value[index], ...updates }
        saveToStorage()
      }
    },

    reorderWidgets(newOrder) {
      widgets.value = newOrder
      saveToStorage()
    }
  }
}


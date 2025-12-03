<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
    <header class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 py-4">
        <div class="flex items-center justify-between">
          <h1 class="text-2xl font-bold text-gray-800">artGHome</h1>
          <div class="flex gap-2">
            <button
              @click="showAddWidget = true"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add Widget
            </button>
            <button
              @click="toggleEditMode"
              class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {{ editMode ? 'Done' : 'Edit Layout' }}
            </button>
          </div>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 py-6">
      <div
        v-if="widgets.length === 0"
        class="text-center py-20"
      >
        <p class="text-gray-500 text-lg mb-4">No widgets yet. Add your first widget to get started!</p>
        <button
          @click="showAddWidget = true"
          class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Add Widget
        </button>
      </div>

      <div v-else class="space-y-4">
        <!-- Full-width widgets -->
        <div
          v-for="widget in fullWidthWidgets"
          :key="widget.id"
          :data-id="widget.id"
          class="widget-column-full"
        >
          <WidgetContainer
            :widget="widget"
            :edit-mode="editMode"
            @remove="removeWidget"
            @update="updateWidget"
          />
        </div>
        
        <!-- Regular widgets in 4-column grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            v-for="(column, columnIndex) in columns"
            :key="`column-${columnIndex}`"
            :ref="el => setColumnRef(el, columnIndex)"
            class="flex flex-col gap-4 min-h-[200px] widget-column"
          >
            <WidgetContainer
              v-for="widget in column"
              :key="widget.id"
              :data-id="widget.id"
              :widget="widget"
              :edit-mode="editMode"
              @remove="removeWidget"
              @update="updateWidget"
            />
          </div>
        </div>
      </div>
    </main>

    <AddWidgetModal
      v-if="showAddWidget"
      @close="showAddWidget = false"
      @add="addWidget"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch, nextTick } from 'vue'
import Sortable from 'sortablejs'
import WidgetContainer from './components/WidgetContainer.vue'
import AddWidgetModal from './components/AddWidgetModal.vue'
import { useWidgetStore } from './stores/widgetStore'

const widgetStore = useWidgetStore()
const widgets = ref([])
const editMode = ref(false)
const showAddWidget = ref(false)
const columnRefs = ref([null, null, null, null])

const setColumnRef = (el, index) => {
  if (el) {
    columnRefs.value[index] = el
  }
}

// Create ref arrays for each column
const column0 = ref([])
const column1 = ref([])
const column2 = ref([])
const column3 = ref([])
const columnArrays = [column0, column1, column2, column3]

// Organize widgets into 4 columns and full-width widgets
const fullWidthWidgets = ref([])

const organizeColumns = () => {
  const cols = [[], [], [], []]
  const fullWidth = []
  
  widgets.value.forEach(widget => {
    // Full-width widgets (column === -1 or fullWidth === true)
    if (widget.fullWidth || widget.column === -1) {
      fullWidth.push(widget)
    } else {
      const col = widget.column !== undefined ? widget.column : 0
      if (col >= 0 && col < 4) {
        cols[col].push(widget)
      }
    }
  })
  
  // Sort widgets within each column by position
  cols.forEach(col => {
    col.sort((a, b) => (a.positionInColumn || 0) - (b.positionInColumn || 0))
  })
  
  // Sort full-width widgets by position
  fullWidth.sort((a, b) => (a.positionInColumn || 0) - (b.positionInColumn || 0))
  fullWidthWidgets.value = fullWidth
  
  // Update ref arrays
  cols.forEach((col, index) => {
    columnArrays[index].value = col
  })
}

const columns = computed(() => {
  return [column0.value, column1.value, column2.value, column3.value]
})

onMounted(() => {
  loadWidgets()
  // Initialize sortable after widgets are loaded and DOM is ready
  nextTick(() => {
    if (editMode.value) {
      initializeSortable()
    }
  })
})

watch(editMode, (newVal) => {
  if (newVal) {
    // Wait for drag handles to be rendered
    nextTick(() => {
      setTimeout(() => {
        initializeSortable()
      }, 50)
    })
  } else {
    // Clean up when exiting edit mode
    initializeSortable()
  }
})

watch(widgets, () => {
  organizeColumns()
  if (editMode.value) {
    nextTick(() => {
      initializeSortable()
    })
  }
}, { deep: true })

const loadWidgets = () => {
  widgets.value = widgetStore.getWidgets()
  // Migrate old widgets without column info to column 0
  widgets.value.forEach(widget => {
    if (widget.column === undefined) {
      // Check if it's a search widget (full-width)
      if (widget.type === 'search') {
        widget.fullWidth = true
        widget.column = -1
        widget.positionInColumn = 0
      } else {
        widget.column = 0
        widget.positionInColumn = widget.position || 0
      }
    }
  })
  organizeColumns()
  widgetStore.reorderWidgets(widgets.value)
}

const addWidget = (widgetConfig) => {
  const newWidget = {
    id: Date.now().toString(),
    type: widgetConfig.type,
    title: widgetConfig.title,
    config: widgetConfig.config,
    fullWidth: widgetConfig.fullWidth || false
  }
  
  // Full-width widgets don't go in columns
  if (newWidget.fullWidth) {
    newWidget.column = -1 // Special marker for full-width widgets
    newWidget.positionInColumn = 0
  } else {
    // Find the column with the fewest widgets
    const columnCounts = columnArrays.map(col => col.value.length)
    const shortestColumn = columnCounts.indexOf(Math.min(...columnCounts))
    newWidget.column = shortestColumn
    newWidget.positionInColumn = columnArrays[shortestColumn].value.length
  }
  
  widgetStore.addWidget(newWidget)
  widgets.value = widgetStore.getWidgets()
  organizeColumns()
  showAddWidget.value = false
}

const removeWidget = (widgetId) => {
  widgetStore.removeWidget(widgetId)
  widgets.value = widgetStore.getWidgets()
  organizeColumns()
}

const updateWidget = (widgetId, updates) => {
  widgetStore.updateWidget(widgetId, updates)
  widgets.value = widgetStore.getWidgets()
  organizeColumns()
}

const toggleEditMode = () => {
  editMode.value = !editMode.value
}

// Initialize sortable for all columns
const sortableInstances = ref([])

const initializeSortable = () => {
  // Clean up existing instances
  sortableInstances.value.forEach(instance => {
    if (instance && typeof instance.destroy === 'function') {
      try {
        instance.destroy()
      } catch (e) {
        console.warn('Error destroying sortable instance:', e)
      }
    }
  })
  sortableInstances.value = []

  if (!editMode.value) return

  nextTick(() => {
    columnRefs.value.forEach((columnEl, columnIndex) => {
      if (!columnEl) return
      
      const instance = new Sortable(columnEl, {
        disabled: !editMode.value,
        animation: 150,
        forceFallback: true,
        fallbackOnBody: true,
        fallbackTolerance: 0,
        ghostClass: 'sortable-ghost',
        chosenClass: 'sortable-chosen',
        dragClass: 'sortable-drag',
        group: 'widgets', // Allow dragging between columns
        handle: '.drag-handle', // Use drag handle
        onEnd: (event) => {
          const { item, to, newIndex } = event
          const widgetId = item.getAttribute('data-id')
          
          // Find the widget
          const widget = widgets.value.find(w => w.id === widgetId)
          if (!widget) return

          // Determine new column - find the parent column div
          const columnDiv = to.closest('.widget-column')
          if (!columnDiv) return
          
          const columnsContainer = columnDiv.parentElement
          const newColumn = Array.from(columnsContainer.children).indexOf(columnDiv)
          
          if (newColumn === -1 || newColumn < 0 || newColumn > 3) return
          
          const newPositionInColumn = newIndex

          // Update widget position
          widget.column = newColumn
          widget.positionInColumn = newPositionInColumn

          // Recalculate positions for all widgets in all columns
          nextTick(() => {
            organizeColumns()
            columnArrays.forEach((colArray, colIndex) => {
              colArray.value.forEach((w, posIndex) => {
                w.column = colIndex
                w.positionInColumn = posIndex
              })
            })
            // Save to store
            widgetStore.reorderWidgets(widgets.value)
            // Reinitialize sortable after reorganization
            nextTick(() => {
              initializeSortable()
            })
          })
        }
      })
      
      sortableInstances.value.push(instance)
    })
  })
}

</script>


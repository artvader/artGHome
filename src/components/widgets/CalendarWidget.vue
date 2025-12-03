<template>
  <div class="calendar-widget">
    <div class="calendar-header flex items-center justify-between mb-3">
      <button
        @click="previousMonth"
        class="p-1 hover:bg-gray-100 rounded transition-colors"
        title="Previous month"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h4 class="text-lg font-semibold text-gray-800">
        {{ currentMonthName }} {{ currentYear }}
      </h4>
      <button
        @click="nextMonth"
        class="p-1 hover:bg-gray-100 rounded transition-colors"
        title="Next month"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>

    <!-- Day names header -->
    <div class="grid grid-cols-7 gap-1 mb-2">
      <div
        v-for="dayName in dayNames"
        :key="dayName"
        class="text-center text-xs font-semibold text-gray-600 py-1"
      >
        {{ dayName }}
      </div>
    </div>

    <!-- Calendar grid -->
    <div class="grid grid-cols-7 gap-1">
      <div
        v-for="(day, index) in calendarDays"
        :key="index"
        class="aspect-square flex items-center justify-center text-sm rounded transition-colors"
        :class="getDayClasses(day)"
        @click="selectDate(day)"
      >
        <span v-if="day">{{ day.date }}</span>
      </div>
    </div>

    <!-- Today button -->
    <div class="mt-3 text-center">
      <button
        @click="goToToday"
        class="text-xs text-blue-600 hover:text-blue-700 font-medium"
      >
        Today
      </button>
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
const currentDate = ref(new Date())
const selectedDate = ref(new Date())

const dayNames = computed(() => {
  const startDay = config.value.startWeekOn === 'monday' ? 1 : 0
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  return days.slice(startDay).concat(days.slice(0, startDay))
})

const currentMonth = computed(() => currentDate.value.getMonth())
const currentYear = computed(() => currentDate.value.getFullYear())
const currentMonthName = computed(() => {
  return currentDate.value.toLocaleDateString('en-US', { month: 'long' })
})

const calendarDays = computed(() => {
  const year = currentYear.value
  const month = currentMonth.value
  const startDay = config.value.startWeekOn === 'monday' ? 1 : 0
  
  // First day of the month
  const firstDay = new Date(year, month, 1)
  const firstDayOfWeek = firstDay.getDay()
  
  // Adjust for week start (Monday = 1, Sunday = 0)
  let startOffset = firstDayOfWeek - startDay
  if (startOffset < 0) startOffset += 7
  
  // Last day of the month
  const lastDay = new Date(year, month + 1, 0)
  const daysInMonth = lastDay.getDate()
  
  // Previous month's last days
  const prevMonth = new Date(year, month, 0)
  const daysInPrevMonth = prevMonth.getDate()
  
  const days = []
  
  // Previous month days
  for (let i = startOffset - 1; i >= 0; i--) {
    days.push({
      date: daysInPrevMonth - i,
      month: month - 1,
      year: year,
      isCurrentMonth: false,
      isToday: false,
      isSelected: false
    })
  }
  
  // Current month days
  const today = new Date()
  for (let i = 1; i <= daysInMonth; i++) {
    const date = new Date(year, month, i)
    days.push({
      date: i,
      month: month,
      year: year,
      isCurrentMonth: true,
      isToday: isSameDay(date, today),
      isSelected: isSameDay(date, selectedDate.value)
    })
  }
  
  // Next month days to fill the grid
  const remainingDays = 42 - days.length // 6 rows * 7 days
  for (let i = 1; i <= remainingDays; i++) {
    days.push({
      date: i,
      month: month + 1,
      year: year,
      isCurrentMonth: false,
      isToday: false,
      isSelected: false
    })
  }
  
  return days
})

const isSameDay = (date1, date2) => {
  return date1.getDate() === date2.getDate() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getFullYear() === date2.getFullYear()
}

const getDayClasses = (day) => {
  const classes = []
  
  if (!day.isCurrentMonth) {
    classes.push('text-gray-300')
  } else {
    classes.push('text-gray-700 hover:bg-gray-100 cursor-pointer')
  }
  
  if (day.isToday) {
    classes.push('bg-blue-500 text-white font-bold rounded-full')
  } else if (day.isSelected) {
    classes.push('bg-blue-100 text-blue-700 font-semibold')
  }
  
  return classes.join(' ')
}

const previousMonth = () => {
  currentDate.value = new Date(currentYear.value, currentMonth.value - 1, 1)
}

const nextMonth = () => {
  currentDate.value = new Date(currentYear.value, currentMonth.value + 1, 1)
}

const goToToday = () => {
  const today = new Date()
  currentDate.value = new Date(today.getFullYear(), today.getMonth(), 1)
  selectedDate.value = today
}

const selectDate = (day) => {
  if (day.isCurrentMonth) {
    selectedDate.value = new Date(day.year, day.month, day.date)
  }
}

onMounted(() => {
  const today = new Date()
  currentDate.value = new Date(today.getFullYear(), today.getMonth(), 1)
  selectedDate.value = today
})
</script>

<style scoped>
.calendar-widget {
  min-height: 280px;
}
</style>


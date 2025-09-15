import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Task, Location, NotificationSettings } from '@/types/task'

interface NotificationStore {
  settings: NotificationSettings
  notifiedTasks: Set<string>
  updateSettings: (settings: Partial<NotificationSettings>) => void
  checkNearbyTasks: (tasks: Task[], currentLocation: Location) => void
  checkTimeReminders: (tasks: Task[]) => void
  markTaskAsNotified: (taskId: string) => void
  clearNotifiedTasks: () => void
}

export const useNotificationStore = create<NotificationStore>()(
  persist(
    (set, get) => ({
      settings: {
        enabled: true,
        nearbyRadius: 300, // 300 метров
        timeReminders: true,
        locationReminders: true
      },
      notifiedTasks: new Set(),
      
      updateSettings: (newSettings) => {
        set((state) => ({
          settings: { ...state.settings, ...newSettings }
        }))
      },
      
      checkNearbyTasks: (tasks, currentLocation) => {
        const { settings, notifiedTasks } = get()
        
        if (!settings.enabled || !settings.locationReminders) return
        
        const nearbyTasks = tasks.filter((task) => {
          if (!task.latitude || !task.longitude || task.isDone) return false
          if (notifiedTasks.has(task.id)) return false
          
          const distance = calculateDistance(
            currentLocation.latitude,
            currentLocation.longitude,
            task.latitude,
            task.longitude
          )
          
          return distance <= settings.nearbyRadius
        })
        
        nearbyTasks.forEach((task) => {
          showNotification(
            'Задача поблизости',
            `Вы рядом с задачей: ${task.title}`,
            task.id
          )
          set((state) => {
            const newNotifiedTasks = new Set(state.notifiedTasks)
            newNotifiedTasks.add(task.id)
            return { notifiedTasks: newNotifiedTasks }
          })
        })
      },
      
      checkTimeReminders: (tasks) => {
        const { settings } = get()
        
        if (!settings.enabled || !settings.timeReminders) return
        
        const now = new Date()
        const tasksWithReminders = tasks.filter((task) => {
          if (!task.dueDate || task.isDone) return false
          
          const dueDate = new Date(task.dueDate)
          const timeDiff = dueDate.getTime() - now.getTime()
          
          // Уведомление за 1 час до дедлайна
          return timeDiff > 0 && timeDiff <= 60 * 60 * 1000
        })
        
        tasksWithReminders.forEach((task) => {
          const dueDate = new Date(task.dueDate!)
          const timeString = dueDate.toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit'
          })
          
          showNotification(
            'Напоминание о задаче',
            `Задача "${task.title}" должна быть выполнена в ${timeString}`,
            task.id
          )
        })
      },
      
      markTaskAsNotified: (taskId) => {
        set((state) => {
          const newNotifiedTasks = new Set(state.notifiedTasks)
          newNotifiedTasks.add(taskId)
          return { notifiedTasks: newNotifiedTasks }
        })
      },
      
      clearNotifiedTasks: () => {
        set({ notifiedTasks: new Set() })
      }
    }),
    {
      name: 'notification-storage',
      partialize: (state) => ({
        settings: state.settings,
        notifiedTasks: Array.from(state.notifiedTasks)
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.notifiedTasks = new Set(state.notifiedTasks)
        }
      }
    }
  )
)

// Функция для показа уведомлений
function showNotification(title: string, body: string, taskId: string) {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    console.log('Уведомления не поддерживаются')
    return
  }
  
  if (Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: '/icon-192x192.png',
      tag: taskId,
      requireInteraction: false
    })
  } else if (Notification.permission !== 'denied') {
    Notification.requestPermission().then((permission) => {
      if (permission === 'granted') {
        new Notification(title, {
          body,
          icon: '/icon-192x192.png',
          tag: taskId,
          requireInteraction: false
        })
      }
    })
  }
}

// Функция для расчета расстояния между двумя точками
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3 // Радиус Земли в метрах
  const φ1 = (lat1 * Math.PI) / 180
  const φ2 = (lat2 * Math.PI) / 180
  const Δφ = ((lat2 - lat1) * Math.PI) / 180
  const Δλ = ((lon2 - lon1) * Math.PI) / 180

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return R * c
}

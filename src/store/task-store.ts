import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Task } from '@/types/task'

interface TaskStore {
  tasks: Task[]
  addTask: (task: Task) => void
  updateTask: (task: Task) => void
  deleteTask: (taskId: string) => void
  toggleTask: (taskId: string) => void
  getTasksByLocation: (latitude: number, longitude: number, radius: number) => Task[]
}

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      tasks: [],
      
      addTask: (task) => {
        set((state) => ({
          tasks: [...state.tasks, task]
        }))
      },
      
      updateTask: (updatedTask) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === updatedTask.id
              ? { ...updatedTask, updatedAt: new Date().toISOString() }
              : task
          )
        }))
      },
      
      deleteTask: (taskId) => {
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== taskId)
        }))
      },
      
      toggleTask: (taskId) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === taskId
              ? { ...task, isDone: !task.isDone, updatedAt: new Date().toISOString() }
              : task
          )
        }))
      },
      
      getTasksByLocation: (latitude, longitude, radius) => {
        const { tasks } = get()
        return tasks.filter((task) => {
          if (!task.latitude || !task.longitude) return false
          
          const distance = calculateDistance(
            latitude,
            longitude,
            task.latitude,
            task.longitude
          )
          
          return distance <= radius
        })
      }
    }),
    {
      name: 'task-storage',
      partialize: (state) => ({ tasks: state.tasks })
    }
  )
)

// Функция для расчета расстояния между двумя точками (формула гаверсинуса)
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

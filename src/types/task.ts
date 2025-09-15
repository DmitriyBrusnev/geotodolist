export interface Task {
  id: string
  title: string
  description?: string
  dueDate?: string
  latitude?: number
  longitude?: number
  isDone: boolean
  createdAt: string
  updatedAt?: string
}

export interface TaskFormData {
  title: string
  description?: string
  dueDate?: string
  latitude?: number
  longitude?: number
}

export interface Location {
  latitude: number
  longitude: number
  accuracy?: number
  timestamp: number
}

export interface NotificationSettings {
  enabled: boolean
  nearbyRadius: number // в метрах
  timeReminders: boolean
  locationReminders: boolean
}

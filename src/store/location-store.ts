import { create } from 'zustand'
import { Location } from '@/types/task'

interface LocationStore {
  currentLocation: Location | null
  isTracking: boolean
  error: string | null
  startLocationTracking: () => void
  stopLocationTracking: () => void
  setLocation: (location: Location) => void
  setError: (error: string) => void
  clearError: () => void
}

interface LocationStoreWithWatchId extends LocationStore {
  watchId?: number
}

export const useLocationStore = create<LocationStoreWithWatchId>((set, get) => ({
  currentLocation: null,
  isTracking: false,
  error: null,
  watchId: undefined,
  
  startLocationTracking: () => {
    if (get().isTracking) return
    
    if (typeof window === 'undefined' || !navigator.geolocation) {
      set({ error: 'Геолокация не поддерживается в этом браузере' })
      return
    }
    
    set({ isTracking: true, error: null })
    
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const location: Location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        }
        set({ currentLocation: location, error: null })
      },
      (error) => {
        let errorMessage = 'Ошибка получения геолокации'
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Доступ к геолокации запрещен'
            break
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Информация о местоположении недоступна'
            break
          case error.TIMEOUT:
            errorMessage = 'Превышено время ожидания получения геолокации'
            break
        }
        
        set({ error: errorMessage, isTracking: false })
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000
      }
    )
    
    // Сохраняем ID для остановки отслеживания
    set({ watchId })
  },
  
  stopLocationTracking: () => {
    const { watchId } = get()
    if (watchId && typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId)
    }
    set({ isTracking: false, watchId: undefined })
  },
  
  setLocation: (location) => {
    set({ currentLocation: location, error: null })
  },
  
  setError: (error) => {
    set({ error, isTracking: false })
  },
  
  clearError: () => {
    set({ error: null })
  }
}))

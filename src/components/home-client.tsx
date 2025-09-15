'use client'

import { useState, useEffect } from 'react'
import { MapPin, Plus, List, Map, Settings, Bell } from 'lucide-react'
import TaskList from '@/components/task-list'
import TaskForm from '@/components/task-form'
import MapView from '@/components/map-view'
import SettingsPage from '@/components/settings'
import PWAInstaller from '@/components/pwa-installer'
import { Task } from '@/types/task'
import { useTaskStore } from '@/store/task-store'
import { useLocationStore } from '@/store/location-store'
import { useNotificationStore } from '@/store/notification-store'

type TabType = 'tasks' | 'map' | 'add' | 'settings'

export default function HomeClient() {
  const [activeTab, setActiveTab] = useState<TabType>('tasks')
  const [isOnline, setIsOnline] = useState(true)
  const { tasks, addTask, updateTask, deleteTask } = useTaskStore()
  const { currentLocation, startLocationTracking, stopLocationTracking } = useLocationStore()
  const { checkNearbyTasks } = useNotificationStore()

  useEffect(() => {
    // Проверка онлайн статуса
    if (typeof window !== 'undefined') {
      const handleOnline = () => setIsOnline(true)
      const handleOffline = () => setIsOnline(false)
      
      window.addEventListener('online', handleOnline)
      window.addEventListener('offline', handleOffline)
      
      return () => {
        window.removeEventListener('online', handleOnline)
        window.removeEventListener('offline', handleOffline)
      }
    }
  }, [])

  useEffect(() => {
    // Запуск отслеживания геолокации
    startLocationTracking()
    
    return () => {
      stopLocationTracking()
    }
  }, [startLocationTracking, stopLocationTracking])

  useEffect(() => {
    // Проверка задач поблизости при изменении локации
    if (currentLocation && tasks.length > 0) {
      checkNearbyTasks(tasks, currentLocation)
    }
  }, [currentLocation, tasks, checkNearbyTasks])

  const handleAddTask = (task: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...task,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    }
    addTask(newTask)
    setActiveTab('tasks')
  }

  const handleUpdateTask = (task: Task) => {
    updateTask(task)
  }

  const handleDeleteTask = (taskId: string) => {
    deleteTask(taskId)
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'tasks':
        return (
          <TaskList
            tasks={tasks}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
          />
        )
      case 'map':
        return (
          <MapView
            tasks={tasks}
            currentLocation={currentLocation}
            onUpdateTask={handleUpdateTask}
          />
        )
      case 'add':
        return (
          <TaskForm
            onSubmit={handleAddTask}
            onCancel={() => setActiveTab('tasks')}
          />
        )
      case 'settings':
        return <SettingsPage />
      default:
        return null
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <MapPin className="w-6 h-6 text-blue-600" />
            <h1 className="text-xl font-semibold text-gray-900">GeoTodoList</h1>
          </div>
          <div className="flex items-center space-x-2">
            {!isOnline && (
              <div className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                Офлайн
              </div>
            )}
            <Bell className="w-5 h-5 text-gray-600" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        {renderTabContent()}
      </main>

      {/* Bottom Navigation */}
      <nav className="bg-white border-t border-gray-200 px-4 py-2">
        <div className="flex justify-around">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition-colors ${
              activeTab === 'tasks'
                ? 'text-blue-600 bg-blue-50'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <List className="w-5 h-5" />
            <span className="text-xs">Задачи</span>
          </button>
          
          <button
            onClick={() => setActiveTab('map')}
            className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition-colors ${
              activeTab === 'map'
                ? 'text-blue-600 bg-blue-50'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Map className="w-5 h-5" />
            <span className="text-xs">Карта</span>
          </button>
          
          <button
            onClick={() => setActiveTab('add')}
            className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition-colors ${
              activeTab === 'add'
                ? 'text-blue-600 bg-blue-50'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Plus className="w-5 h-5" />
            <span className="text-xs">Добавить</span>
          </button>
          
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition-colors ${
              activeTab === 'settings'
                ? 'text-blue-600 bg-blue-50'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span className="text-xs">Настройки</span>
          </button>
        </div>
      </nav>

      {/* PWA Installer */}
      <PWAInstaller />
    </div>
  )
}

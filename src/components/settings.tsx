'use client'

import { useState } from 'react'
import { Settings, Bell, MapPin, Shield, Info, Download, Trash2, Play } from 'lucide-react'
import { useNotificationStore } from '@/store/notification-store'
import { useTaskStore } from '@/store/task-store'
import { loadDemoData } from '@/utils/demo-data'

export default function SettingsPage() {
  const { settings, updateSettings } = useNotificationStore()
  const { tasks, addTask } = useTaskStore()
  const [showExportOptions, setShowExportOptions] = useState(false)

  const handleExportData = () => {
    const data = {
      tasks,
      settings,
      exportDate: new Date().toISOString()
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `geotodolist-backup-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string)
        // Здесь можно добавить логику импорта данных
        console.log('Импортированные данные:', data)
        alert('Импорт данных пока не реализован')
      } catch (error) {
        alert('Ошибка при чтении файла')
      }
    }
    reader.readAsText(file)
  }

  const handleClearData = () => {
    if (confirm('Вы уверены, что хотите удалить все данные? Это действие нельзя отменить.')) {
      if (typeof window !== 'undefined') {
        localStorage.clear()
        window.location.reload()
      }
    }
  }

  const handleLoadDemoData = () => {
    if (confirm('Загрузить демо-данные? Это добавит 10 примеров задач.')) {
      const demoTasks = loadDemoData()
      demoTasks.forEach(task => addTask(task))
      alert('Демо-данные загружены!')
    }
  }

  const requestNotificationPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        alert('Уведомления включены!')
      } else {
        alert('Уведомления отключены. Вы можете включить их в настройках браузера.')
      }
    }
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white p-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <Settings className="w-6 h-6 text-gray-600" />
          <h1 className="text-xl font-semibold text-gray-900">Настройки</h1>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Уведомления */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center space-x-2 mb-4">
            <Bell className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-medium text-gray-900">Уведомления</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-gray-900">Включить уведомления</div>
                <div className="text-sm text-gray-500">Получать уведомления о задачах</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enabled}
                  onChange={(e) => updateSettings({ enabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-gray-900">Уведомления по времени</div>
                <div className="text-sm text-gray-500">Напоминания о дедлайнах</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.timeReminders}
                  onChange={(e) => updateSettings({ timeReminders: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-gray-900">Гео-уведомления</div>
                <div className="text-sm text-gray-500">Уведомления при приближении к задаче</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.locationReminders}
                  onChange={(e) => updateSettings({ locationReminders: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Радиус уведомлений (метры)
              </label>
              <input
                type="range"
                min="100"
                max="1000"
                step="50"
                value={settings.nearbyRadius}
                onChange={(e) => updateSettings({ nearbyRadius: parseInt(e.target.value) })}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="text-sm text-gray-500 mt-1">{settings.nearbyRadius} метров</div>
            </div>

            <button
              onClick={requestNotificationPermission}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Запросить разрешение на уведомления
            </button>
          </div>
        </div>

        {/* Геолокация */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center space-x-2 mb-4">
            <MapPin className="w-5 h-5 text-green-600" />
            <h2 className="text-lg font-medium text-gray-900">Геолокация</h2>
          </div>
          
          <div className="space-y-3">
            <div className="text-sm text-gray-600">
              Приложение использует геолокацию для:
            </div>
            <ul className="text-sm text-gray-600 space-y-1 ml-4">
              <li>• Отображения вашего местоположения на карте</li>
              <li>• Уведомлений о задачах поблизости</li>
              <li>• Автоматического центрирования карты</li>
            </ul>
          </div>
        </div>

        {/* Данные */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center space-x-2 mb-4">
            <Shield className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-medium text-gray-900">Данные</h2>
          </div>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-2xl font-bold text-blue-600">{tasks.length}</div>
                <div className="text-sm text-gray-500">Всего задач</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-2xl font-bold text-green-600">
                  {tasks.filter(t => t.isDone).length}
                </div>
                <div className="text-sm text-gray-500">Выполнено</div>
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={handleLoadDemoData}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                <Play className="w-4 h-4" />
                <span>Загрузить демо-данные</span>
              </button>

              <button
                onClick={() => setShowExportOptions(!showExportOptions)}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Экспорт/Импорт данных</span>
              </button>

              {showExportOptions && (
                <div className="space-y-2 p-3 bg-gray-50 rounded-md">
                  <button
                    onClick={handleExportData}
                    className="w-full px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Экспортировать данные
                  </button>
                  
                  <div className="relative">
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportData}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <button className="w-full px-3 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors">
                      Импортировать данные
                    </button>
                  </div>
                </div>
              )}

              <button
                onClick={handleClearData}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 border border-red-300 text-red-700 rounded-md hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Очистить все данные</span>
              </button>
            </div>
          </div>
        </div>

        {/* О приложении */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center space-x-2 mb-4">
            <Info className="w-5 h-5 text-gray-600" />
            <h2 className="text-lg font-medium text-gray-900">О приложении</h2>
          </div>
          
          <div className="space-y-3 text-sm text-gray-600">
            <div>
              <strong>GeoTodoList</strong> - мобильное приложение для управления задачами с привязкой к геолокации.
            </div>
            <div>
              Версия: 1.0.0
            </div>
            <div>
              Использует OpenStreetMap для отображения карт.
            </div>
            <div>
              Все данные хранятся локально на вашем устройстве.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

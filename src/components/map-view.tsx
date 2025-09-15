'use client'

import { useEffect, useState } from 'react'
import { MapPin, Navigation, Info, Circle as CircleIcon } from 'lucide-react'
import { Task, Location } from '@/types/task'
import dynamic from 'next/dynamic'

// Динамический импорт Leaflet
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
)
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
)
const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
)
const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
)
// Circle импортируем напрямую
import { Circle } from 'react-leaflet'

interface MapViewProps {
  tasks: Task[]
  currentLocation: Location | null
  onUpdateTask: (task: Task) => void
}

export default function MapView({ tasks, currentLocation, onUpdateTask }: MapViewProps) {
  const [mapCenter, setMapCenter] = useState<[number, number]>([55.7558, 37.6176])
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (currentLocation) {
      setMapCenter([currentLocation.latitude, currentLocation.longitude])
    }
    setIsLoading(false)
  }, [currentLocation])

  const tasksWithLocation = tasks.filter(task => task.latitude && task.longitude)

  const handleMarkerClick = (task: Task) => {
    setSelectedTask(task)
  }

  const handleTaskToggle = (task: Task) => {
    onUpdateTask({ ...task, isDone: !task.isDone })
  }

  const handleCenterOnLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setMapCenter([position.coords.latitude, position.coords.longitude])
        }
      )
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600">Загрузка карты...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-full">
      <MapContainer
        center={mapCenter}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Текущее местоположение */}
        {currentLocation && (
          <>
            <Marker position={[currentLocation.latitude, currentLocation.longitude]}>
              <Popup>
                <div className="text-center">
                  <div className="text-blue-600 font-medium">Ваше местоположение</div>
                  <div className="text-xs text-gray-600 mt-1">
                    Точность: {currentLocation.accuracy ? `${Math.round(currentLocation.accuracy)}м` : 'Неизвестно'}
                  </div>
                </div>
              </Popup>
            </Marker>
            {/* Круг радиуса уведомлений */}
            <Circle
              center={[currentLocation.latitude, currentLocation.longitude]}
              radius={300}
              pathOptions={{
                color: 'blue',
                fillColor: 'blue',
                fillOpacity: 0.1
              }}
            />
          </>
        )}

        {/* Задачи на карте */}
        {tasksWithLocation.map((task) => (
          <Marker
            key={task.id}
            position={[task.latitude!, task.longitude!]}
            eventHandlers={{
              click: () => handleMarkerClick(task)
            }}
          >
            <Popup>
              <div className="min-w-[200px]">
                <div className="flex items-start justify-between mb-2">
                  <h3 className={`font-medium text-sm ${
                    task.isDone ? 'text-gray-500 line-through' : 'text-gray-900'
                  }`}>
                    {task.title}
                  </h3>
                  <button
                    onClick={() => handleTaskToggle(task)}
                    className="ml-2 p-1 hover:bg-gray-100 rounded"
                  >
                    {task.isDone ? (
                      <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      </div>
                    ) : (
                      <div className="w-4 h-4 border-2 border-gray-300 rounded-full"></div>
                    )}
                  </button>
                </div>
                
                {task.description && (
                  <p className="text-xs text-gray-600 mb-2">{task.description}</p>
                )}
                
                {task.dueDate && (
                  <div className="text-xs text-purple-600 mb-2">
                    📅 {new Date(task.dueDate).toLocaleDateString('ru-RU')}
                  </div>
                )}
                
                <div className="text-xs text-gray-500">
                  Создано: {new Date(task.createdAt).toLocaleDateString('ru-RU')}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Панель управления */}
      <div className="absolute top-4 left-4 z-[1000] space-y-2">
        <button
          onClick={handleCenterOnLocation}
          className="bg-white p-2 rounded-full shadow-lg hover:bg-gray-50 transition-colors"
          title="Центрировать на моем местоположении"
        >
          <Navigation className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Информационная панель */}
      <div className="absolute bottom-4 left-4 right-4 z-[1000]">
        <div className="bg-white rounded-lg shadow-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-medium text-gray-900">Задачи на карте</h3>
            <Info className="w-4 h-4 text-gray-400" />
          </div>
          
          <div className="grid grid-cols-3 gap-4 text-center text-sm">
            <div>
              <div className="font-semibold text-blue-600">{tasksWithLocation.length}</div>
              <div className="text-gray-500">Всего</div>
            </div>
            <div>
              <div className="font-semibold text-green-600">
                {tasksWithLocation.filter(t => t.isDone).length}
              </div>
              <div className="text-gray-500">Выполнено</div>
            </div>
            <div>
              <div className="font-semibold text-purple-600">
                {tasksWithLocation.filter(t => t.dueDate).length}
              </div>
              <div className="text-gray-500">С датой</div>
            </div>
          </div>
          
          {currentLocation && (
            <div className="mt-2 text-xs text-gray-500 text-center">
              Радиус уведомлений: 300м
            </div>
          )}
        </div>
      </div>

      {/* Детальная информация о задаче */}
      {selectedTask && (
        <div className="absolute top-4 right-4 z-[1000] max-w-xs">
          <div className="bg-white rounded-lg shadow-lg p-4">
            <div className="flex items-start justify-between mb-2">
              <h3 className={`font-medium ${
                selectedTask.isDone ? 'text-gray-500 line-through' : 'text-gray-900'
              }`}>
                {selectedTask.title}
              </h3>
              <button
                onClick={() => setSelectedTask(null)}
                className="ml-2 p-1 hover:bg-gray-100 rounded"
              >
                ✕
              </button>
            </div>
            
            {selectedTask.description && (
              <p className="text-sm text-gray-600 mb-2">{selectedTask.description}</p>
            )}
            
            {selectedTask.dueDate && (
              <div className="text-sm text-purple-600 mb-2">
                📅 {new Date(selectedTask.dueDate).toLocaleDateString('ru-RU')}
              </div>
            )}
            
            <div className="flex space-x-2">
              <button
                onClick={() => handleTaskToggle(selectedTask)}
                className={`flex-1 px-3 py-1 text-sm rounded ${
                  selectedTask.isDone
                    ? 'bg-gray-200 text-gray-700'
                    : 'bg-green-600 text-white'
                }`}
              >
                {selectedTask.isDone ? 'Отменить' : 'Выполнить'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

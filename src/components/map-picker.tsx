'use client'

import { useEffect, useRef, useState } from 'react'
import { MapPin, Navigation } from 'lucide-react'
import dynamic from 'next/dynamic'

// Динамический импорт Leaflet для избежания SSR проблем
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
// useMapEvents импортируем напрямую, так как это хук
import { useMapEvents } from 'react-leaflet'
interface MapPickerProps {
  onLocationSelect: (lat: number, lng: number) => void
  onCancel: () => void
}

function MapEvents({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
  const [selectedPosition, setSelectedPosition] = useState<[number, number] | null>(null)
  
  // Используем хук useMapEvents для обработки событий карты
  useMapEvents({
    click: (e) => {
      setSelectedPosition([e.latlng.lat, e.latlng.lng])
    }
  })

  const handleConfirm = () => {
    if (selectedPosition) {
      onLocationSelect(selectedPosition[0], selectedPosition[1])
    }
  }

  return (
    <>
      {selectedPosition && (
        <Marker position={selectedPosition}>
          <div className="text-red-500 text-2xl">📍</div>
        </Marker>
      )}
      <div className="absolute bottom-4 left-4 right-4 z-[1000]">
        <div className="bg-white rounded-lg shadow-lg p-4">
          {selectedPosition ? (
            <div className="space-y-3">
              <div className="text-sm text-gray-600">
                <div>Широта: {selectedPosition[0].toFixed(6)}</div>
                <div>Долгота: {selectedPosition[1].toFixed(6)}</div>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={handleConfirm}
                  className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Подтвердить
                </button>
                <button
                  onClick={() => setSelectedPosition(null)}
                  className="px-3 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Отмена
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-600">
              <MapPin className="w-6 h-6 mx-auto mb-2" />
              <p>Нажмите на карту, чтобы выбрать место</p>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default function MapPicker({ onLocationSelect, onCancel }: MapPickerProps) {
  const [currentLocation, setCurrentLocation] = useState<[number, number] | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Получение текущей геолокации
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation([position.coords.latitude, position.coords.longitude])
          setIsLoading(false)
        },
        () => {
          // Если не удалось получить геолокацию, используем Москву как центр
          setCurrentLocation([55.7558, 37.6176])
          setIsLoading(false)
        }
      )
    } else {
      setCurrentLocation([55.7558, 37.6176])
      setIsLoading(false)
    }
  }, [])

  if (isLoading || !currentLocation) {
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
        center={currentLocation}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {/* Компонент для обработки событий карты */}
        <MapEvents onLocationSelect={onLocationSelect} />
      </MapContainer>
      
      {/* Кнопка "Мое местоположение" */}
      <div className="absolute top-4 right-4 z-[1000]">
        <button
          onClick={() => {
            if (navigator.geolocation) {
              navigator.geolocation.getCurrentPosition(
                (position) => {
                  setCurrentLocation([position.coords.latitude, position.coords.longitude])
                }
              )
            }
          }}
          className="bg-white p-2 rounded-full shadow-lg hover:bg-gray-50 transition-colors"
        >
          <Navigation className="w-5 h-5 text-gray-600" />
        </button>
      </div>
    </div>
  )
}

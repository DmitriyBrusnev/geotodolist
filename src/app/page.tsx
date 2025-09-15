import { Suspense } from 'react'
import dynamic from 'next/dynamic'

// Динамический импорт клиентского компонента
const HomeClient = dynamic(() => import('@/components/home-client'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
        <p className="text-gray-600">Загрузка приложения...</p>
      </div>
    </div>
  )
})

export default function HomePage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600">Загрузка приложения...</p>
        </div>
      </div>
    }>
      <HomeClient />
    </Suspense>
  )
}

import { Task } from '@/types/task'

export const demoTasks: Omit<Task, 'id' | 'createdAt'>[] = [
  {
    title: 'Купить продукты',
    description: 'Молоко, хлеб, яйца, овощи',
    dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Завтра
    latitude: 55.7558,
    longitude: 37.6176,
    isDone: false
  },
  {
    title: 'Забрать посылку',
    description: 'Посылка из интернет-магазина',
    dueDate: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // Через 2 часа
    latitude: 55.7517,
    longitude: 37.6178,
    isDone: false
  },
  {
    title: 'Встреча с клиентом',
    description: 'Обсуждение проекта в кафе',
    dueDate: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(), // Через 3 часа
    latitude: 55.7596,
    longitude: 37.6196,
    isDone: false
  },
  {
    title: 'Заправить машину',
    description: 'Бензин на заправке',
    latitude: 55.7539,
    longitude: 37.6208,
    isDone: false
  },
  {
    title: 'Позвонить маме',
    description: 'Позвонить и узнать как дела',
    dueDate: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(), // Через 6 часов
    isDone: false
  },
  {
    title: 'Записаться к врачу',
    description: 'Записаться на прием к терапевту',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // Через неделю
    latitude: 55.7575,
    longitude: 37.6215,
    isDone: false
  },
  {
    title: 'Купить подарок на день рождения',
    description: 'Подарок для друга',
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), // Через 2 дня
    latitude: 55.7563,
    longitude: 37.6223,
    isDone: false
  },
  {
    title: 'Сдать отчет',
    description: 'Подготовить и сдать квартальный отчет',
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), // Через 5 дней
    isDone: true
  },
  {
    title: 'Починить кран',
    description: 'Вызвать сантехника для ремонта крана',
    latitude: 55.7547,
    longitude: 37.6231,
    isDone: false
  },
  {
    title: 'Забрать костюм из химчистки',
    description: 'Костюм готов к выдаче',
    dueDate: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(), // Через 12 часов
    latitude: 55.7551,
    longitude: 37.6239,
    isDone: false
  }
]

export function loadDemoData(): Task[] {
  return demoTasks.map((task, index) => ({
    ...task,
    id: `demo-${index + 1}`,
    createdAt: new Date(Date.now() - (index + 1) * 60 * 60 * 1000).toISOString() // Разные даты создания
  }))
}

export function clearDemoData() {
  // Функция для очистки демо-данных
  console.log('Demo data cleared')
}

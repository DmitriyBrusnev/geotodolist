'use client'

import { useState, useMemo } from 'react'
import { CheckCircle, Circle, Trash2, Edit, MapPin, Calendar, Filter } from 'lucide-react'
import { Task } from '@/types/task'
import TaskItem from './task-item'

interface TaskListProps {
  tasks: Task[]
  onUpdateTask: (task: Task) => void
  onDeleteTask: (taskId: string) => void
}

type FilterType = 'all' | 'active' | 'completed' | 'withLocation' | 'withDueDate'

export default function TaskList({ tasks, onUpdateTask, onDeleteTask }: TaskListProps) {
  const [filter, setFilter] = useState<FilterType>('all')
  const [sortBy, setSortBy] = useState<'created' | 'dueDate' | 'title'>('created')
  const [showFilters, setShowFilters] = useState(false)

  const filteredAndSortedTasks = useMemo(() => {
    let filtered = tasks

    // Фильтрация
    switch (filter) {
      case 'active':
        filtered = tasks.filter(task => !task.isDone)
        break
      case 'completed':
        filtered = tasks.filter(task => task.isDone)
        break
      case 'withLocation':
        filtered = tasks.filter(task => task.latitude && task.longitude)
        break
      case 'withDueDate':
        filtered = tasks.filter(task => task.dueDate)
        break
      default:
        filtered = tasks
    }

    // Сортировка
    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'dueDate':
          if (!a.dueDate && !b.dueDate) return 0
          if (!a.dueDate) return 1
          if (!b.dueDate) return -1
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
        case 'title':
          return a.title.localeCompare(b.title)
        case 'created':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      }
    })
  }, [tasks, filter, sortBy])

  const stats = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter(task => task.isDone).length
    const withLocation = tasks.filter(task => task.latitude && task.longitude).length
    const withDueDate = tasks.filter(task => task.dueDate).length

    return { total, completed, withLocation, withDueDate }
  }, [tasks])

  return (
    <div className="flex flex-col h-full">
      {/* Статистика */}
      <div className="bg-white p-4 border-b border-gray-200">
        <div className="grid grid-cols-4 gap-2 text-center">
          <div>
            <div className="text-lg font-semibold text-gray-900">{stats.total}</div>
            <div className="text-xs text-gray-500">Всего</div>
          </div>
          <div>
            <div className="text-lg font-semibold text-green-600">{stats.completed}</div>
            <div className="text-xs text-gray-500">Выполнено</div>
          </div>
          <div>
            <div className="text-lg font-semibold text-blue-600">{stats.withLocation}</div>
            <div className="text-xs text-gray-500">С гео</div>
          </div>
          <div>
            <div className="text-lg font-semibold text-purple-600">{stats.withDueDate}</div>
            <div className="text-xs text-gray-500">С датой</div>
          </div>
        </div>
      </div>

      {/* Фильтры и сортировка */}
      <div className="bg-white p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-900">Задачи</h2>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-900"
          >
            <Filter className="w-4 h-4" />
            <span>Фильтры</span>
          </button>
        </div>

        {showFilters && (
          <div className="space-y-3">
            {/* Фильтры */}
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'all', label: 'Все' },
                { key: 'active', label: 'Активные' },
                { key: 'completed', label: 'Выполненные' },
                { key: 'withLocation', label: 'С гео' },
                { key: 'withDueDate', label: 'С датой' }
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setFilter(key as FilterType)}
                  className={`px-3 py-1 text-xs rounded-full transition-colors ${
                    filter === key
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Сортировка */}
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Сортировка:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="text-sm border border-gray-300 rounded-md px-2 py-1"
              >
                <option value="created">По дате создания</option>
                <option value="dueDate">По дате выполнения</option>
                <option value="title">По названию</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Список задач */}
      <div className="flex-1 overflow-y-auto">
        {filteredAndSortedTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8" />
            </div>
            <p className="text-lg font-medium mb-2">Нет задач</p>
            <p className="text-sm text-center">
              {filter === 'all' 
                ? 'Создайте свою первую задачу'
                : 'Попробуйте изменить фильтры'
              }
            </p>
          </div>
        ) : (
          <div className="space-y-1 p-2">
            {filteredAndSortedTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onUpdate={onUpdateTask}
                onDelete={onDeleteTask}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

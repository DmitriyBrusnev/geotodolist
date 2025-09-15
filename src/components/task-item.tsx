'use client'

import { useState } from 'react'
import { CheckCircle, Circle, Trash2, Edit, MapPin, Calendar, MoreVertical } from 'lucide-react'
import { Task } from '@/types/task'

interface TaskItemProps {
  task: Task
  onUpdate: (task: Task) => void
  onDelete: (taskId: string) => void
}

export default function TaskItem({ task, onUpdate, onDelete }: TaskItemProps) {
  const [showActions, setShowActions] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(task.title)
  const [editDescription, setEditDescription] = useState(task.description || '')

  const handleToggle = () => {
    onUpdate({ ...task, isDone: !task.isDone })
  }

  const handleEdit = () => {
    setIsEditing(true)
    setShowActions(false)
  }

  const handleSave = () => {
    if (editTitle.trim()) {
      onUpdate({
        ...task,
        title: editTitle.trim(),
        description: editDescription.trim() || undefined
      })
      setIsEditing(false)
    }
  }

  const handleCancel = () => {
    setEditTitle(task.title)
    setEditDescription(task.description || '')
    setIsEditing(false)
  }

  const handleDelete = () => {
    if (confirm('Вы уверены, что хотите удалить эту задачу?')) {
      onDelete(task.id)
    }
    setShowActions(false)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = date.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays < 0) {
      return 'Просрочено'
    } else if (diffDays === 0) {
      return 'Сегодня'
    } else if (diffDays === 1) {
      return 'Завтра'
    } else if (diffDays <= 7) {
      return `Через ${diffDays} дн.`
    } else {
      return date.toLocaleDateString('ru-RU')
    }
  }

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !task.isDone

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      {isEditing ? (
        <div className="space-y-3">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Название задачи"
          />
          <textarea
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Описание (необязательно)"
            rows={2}
          />
          <div className="flex space-x-2">
            <button
              onClick={handleSave}
              className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Сохранить
            </button>
            <button
              onClick={handleCancel}
              className="flex-1 px-3 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
            >
              Отмена
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-start space-x-3">
          <button
            onClick={handleToggle}
            className="flex-shrink-0 mt-1"
          >
            {task.isDone ? (
              <CheckCircle className="w-5 h-5 text-green-600" />
            ) : (
              <Circle className="w-5 h-5 text-gray-400 hover:text-gray-600" />
            )}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h3 className={`text-sm font-medium ${
                  task.isDone ? 'text-gray-500 line-through' : 'text-gray-900'
                }`}>
                  {task.title}
                </h3>
                {task.description && (
                  <p className={`text-xs mt-1 ${
                    task.isDone ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    {task.description}
                  </p>
                )}
              </div>

              <div className="flex items-center space-x-1 ml-2">
                {task.latitude && task.longitude && (
                  <MapPin className="w-4 h-4 text-blue-500" />
                )}
                {task.dueDate && (
                  <Calendar className={`w-4 h-4 ${
                    isOverdue ? 'text-red-500' : 'text-purple-500'
                  }`} />
                )}
                <button
                  onClick={() => setShowActions(!showActions)}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <MoreVertical className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </div>

            {/* Метаданные */}
            <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
              {task.dueDate && (
                <span className={`flex items-center space-x-1 ${
                  isOverdue ? 'text-red-600' : 'text-purple-600'
                }`}>
                  <Calendar className="w-3 h-3" />
                  <span>{formatDate(task.dueDate)}</span>
                </span>
              )}
              <span>
                {new Date(task.createdAt).toLocaleDateString('ru-RU')}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Выпадающее меню действий */}
      {showActions && !isEditing && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <div className="flex space-x-2">
            <button
              onClick={handleEdit}
              className="flex items-center space-x-1 px-3 py-1 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded"
            >
              <Edit className="w-3 h-3" />
              <span>Редактировать</span>
            </button>
            <button
              onClick={handleDelete}
              className="flex items-center space-x-1 px-3 py-1 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded"
            >
              <Trash2 className="w-3 h-3" />
              <span>Удалить</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

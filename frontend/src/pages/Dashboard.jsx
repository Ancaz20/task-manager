import { useState, useEffect } from 'react'
import api from '../api/axios'
import Navbar from '../components/Navbar'
import TaskCard from '../components/TaskCard'
import TaskForm from '../components/TaskForm'

const messageFrom = (error, fallback) =>
  error.response?.data?.message || error.response?.data?.error || fallback

const Dashboard = () => {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [filters, setFilters] = useState({ status: '', priority: '' })

  const fetchTasks = async () => {
    try {
      setLoading(true)
      setErrorMessage('')
      const params = {}
      if (filters.status) params.status = filters.status
      if (filters.priority) params.priority = filters.priority
      const { data } = await api.get('/tasks', { params })
      setTasks(data)
    } catch (error) {
      setErrorMessage(messageFrom(error, 'Could not load tasks. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [filters])

  const handleCreate = async (formData) => {
    try {
      await api.post('/tasks', formData)
      setShowForm(false)
      await fetchTasks()
    } catch (error) {
      setErrorMessage(messageFrom(error, 'Could not create the task. Please try again.'))
    }
  }

  const handleUpdate = async (formData) => {
    try {
      await api.put(`/tasks/${editingTask.id}`, formData)
      setEditingTask(null)
      setShowForm(false)
      await fetchTasks()
    } catch (error) {
      setErrorMessage(messageFrom(error, 'Could not update the task. Please try again.'))
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure?')) return
    try {
      await api.delete(`/tasks/${id}`)
      await fetchTasks()
    } catch (error) {
      setErrorMessage(messageFrom(error, 'Could not delete the task. Please try again.'))
    }
  }

  const handleEdit = (task) => {
    setErrorMessage('')
    setEditingTask(task)
    setShowForm(true)
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingTask(null)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <h2 className="text-2xl font-bold text-gray-800">My Tasks</h2>
          <button
            onClick={() => { setErrorMessage(''); setShowForm(!showForm) }}
            className="bg-blue-600 text-white px-4 py-2 rounded font-medium hover:bg-blue-700 transition"
          >
            {showForm ? 'Hide Form' : '+ New Task'}
          </button>
        </div>

        {errorMessage && (
          <div role="alert" className="mb-5 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {errorMessage}
            <button onClick={fetchTasks} className="ml-3 underline">Retry</button>
          </div>
        )}

        {showForm && (
          <TaskForm
            onSubmit={editingTask ? handleUpdate : handleCreate}
            initialData={editingTask}
            onCancel={handleCancel}
          />
        )}

        <div className="flex gap-3 mb-6">
          <select
            aria-label="Filter by status"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Status</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DONE">Done</option>
          </select>

          <select
            aria-label="Filter by priority"
            value={filters.priority}
            onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
            className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>

          {(filters.status || filters.priority) && (
            <button
              onClick={() => setFilters({ status: '', priority: '' })}
              className="text-sm text-gray-500 hover:text-gray-700 underline"
            >
              Clear filters
            </button>
          )}
        </div>

        {loading ? (
          <div role="status" className="text-center py-12 text-gray-500">Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <p className="text-gray-500">{errorMessage ? 'Tasks could not be displayed.' : 'No tasks found. Create your first task!'}</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard

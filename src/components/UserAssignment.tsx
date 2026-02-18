import { useState, useEffect } from 'react'
import { getApi } from '../api'
import type { User, UserFieldWork } from '../types'

interface UserAssignmentProps {
  fieldWorkId: string
}

export default function UserAssignment({ fieldWorkId }: UserAssignmentProps) {
  const [users, setUsers] = useState<User[]>([])
  const [assignments, setAssignments] = useState<UserFieldWork[]>([])
  const [selectedUserId, setSelectedUserId] = useState('')
  const [loading, setLoading] = useState(true)

  const load = () => {
    const api = getApi()
    Promise.all([
      api.getUsers(),
      api.getUserFieldWorks(fieldWorkId),
    ]).then(([u, a]) => {
      setUsers(u)
      setAssignments(a)
      setLoading(false)
    })
  }

  useEffect(() => load(), [fieldWorkId])

  const assignedUserIds = new Set(assignments.map((a) => a.user))
  const availableUsers = users.filter((u) => !assignedUserIds.has(u.id))

  const handleAssign = async () => {
    if (!selectedUserId) return
    const api = getApi()
    await api.assignUserToFieldWork(fieldWorkId, selectedUserId)
    setSelectedUserId('')
    load()
  }

  const handleUnassign = async (userId: string) => {
    const api = getApi()
    await api.unassignUserFromFieldWork(fieldWorkId, userId)
    load()
  }

  if (loading) return <p className="text-slate-600">Cargando…</p>

  const assignedUsers = assignments
    .map((a) => users.find((u) => u.id === a.user))
    .filter(Boolean) as User[]

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-slate-800">Usuarios asignados</h2>
      <ul className="mb-6 space-y-2">
        {assignedUsers.length === 0 ? (
          <li className="text-slate-500">Ningún usuario asignado.</li>
        ) : (
          assignedUsers.map((u) => (
            <li key={u.id} className="flex items-center justify-between rounded border border-slate-100 bg-slate-50 px-3 py-2">
              <span>{u.name}</span>
              <button
                type="button"
                onClick={() => handleUnassign(u.id)}
                className="text-sm text-red-600 hover:underline"
              >
                Quitar
              </button>
            </li>
          ))
        )}
      </ul>
      <div className="flex gap-2">
        <select
          value={selectedUserId}
          onChange={(e) => setSelectedUserId(e.target.value)}
          className="rounded border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="">Seleccionar usuario…</option>
          {availableUsers.map((u) => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={handleAssign}
          disabled={!selectedUserId}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Asignar
        </button>
      </div>
    </div>
  )
}

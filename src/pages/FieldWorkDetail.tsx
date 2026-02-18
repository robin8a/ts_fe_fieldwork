import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getApi } from '../api'
import type { FieldWork } from '../types'
import FieldWorkForm from '../components/FieldWorkForm'
import UserAssignment from '../components/UserAssignment'
import ChecklistAttach from '../components/ChecklistAttach'
import ChecklistExecution from '../components/ChecklistExecution'

type Tab = 'info' | 'users' | 'checklists' | 'execution'

export default function FieldWorkDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isNew = id === 'new'
  const [fieldWork, setFieldWork] = useState<FieldWork | null>(null)
  const [loading, setLoading] = useState(!isNew)
  const [tab, setTab] = useState<Tab>('info')

  useEffect(() => {
    if (isNew) {
      setFieldWork(null)
      setLoading(false)
      return
    }
    getApi()
      .getFieldWorkById(id!)
      .then(setFieldWork)
      .finally(() => setLoading(false))
  }, [id, isNew])

  const handleSave = async (data: Omit<FieldWork, 'id'>) => {
    const api = getApi()
    if (isNew) {
      const created = await api.createFieldWork(data)
      navigate(`/fieldwork/${created.id}`, { replace: true })
    } else if (fieldWork) {
      await api.updateFieldWork(fieldWork.id, data)
      setFieldWork(await api.getFieldWorkById(fieldWork.id))
    }
  }

  const handleDelete = async () => {
    if (!fieldWork || !window.confirm('¿Eliminar esta salida de campo?')) return
    const api = getApi()
    if (api.deleteFieldWork) {
      await api.deleteFieldWork(fieldWork.id)
      navigate('/')
    }
  }

  if (loading) return <p className="text-slate-600">Cargando…</p>

  if (isNew) {
    return (
      <div>
        <div className="mb-6 flex items-center gap-4">
          <Link to="/" className="text-slate-600 hover:text-slate-800">← Salidas</Link>
          <h1 className="text-2xl font-bold text-slate-800">Nueva salida de campo</h1>
        </div>
        <FieldWorkForm
          onSave={handleSave}
          onCancel={() => navigate('/')}
        />
      </div>
    )
  }

  if (!fieldWork) {
    return (
      <div>
        <p className="text-slate-600">Salida no encontrada.</p>
        <Link to="/" className="mt-2 inline-block text-blue-600 hover:underline">Volver al listado</Link>
      </div>
    )
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: 'info', label: 'Datos' },
    { key: 'users', label: 'Usuarios asignados' },
    { key: 'checklists', label: 'Listas de chequeo' },
    { key: 'execution', label: 'Ejecución' },
  ]

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/" className="text-slate-600 hover:text-slate-800">← Salidas</Link>
          <h1 className="text-2xl font-bold text-slate-800">{fieldWork.name}</h1>
        </div>
        {getApi().deleteFieldWork && (
          <button
            type="button"
            onClick={handleDelete}
            className="rounded border border-red-200 bg-white px-3 py-1.5 text-red-700 hover:bg-red-50"
          >
            Eliminar
          </button>
        )}
      </div>

      <div className="mb-4 flex gap-2 border-b border-slate-200">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`border-b-2 px-4 py-2 text-sm font-medium ${
              tab === key
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-600 hover:text-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'info' && (
        <FieldWorkForm
          initial={fieldWork}
          onSave={handleSave}
          onCancel={() => setTab('info')}
        />
      )}
      {tab === 'users' && <UserAssignment fieldWorkId={fieldWork.id} />}
      {tab === 'checklists' && <ChecklistAttach fieldWorkId={fieldWork.id} />}
      {tab === 'execution' && <ChecklistExecution fieldWorkId={fieldWork.id} />}
    </div>
  )
}

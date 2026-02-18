import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getApi } from '../api'
import type { FieldWork } from '../types'

function formatDate(ts: number | null): string {
  if (ts == null) return '—'
  return new Date(ts).toLocaleString(undefined, {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

export default function FieldWorkList() {
  const [list, setList] = useState<FieldWork[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getApi()
      .getFieldWorks()
      .then(setList)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-slate-600">Cargando…</p>

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Salidas de campo</h1>
        <Link
          to="/fieldwork/new"
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Nueva salida
        </Link>
      </div>
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Nombre</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Inicio</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Fin</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Descripción</th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {list.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No hay salidas. Crea una nueva.
                </td>
              </tr>
            ) : (
              list.map((fw) => (
                <tr key={fw.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    <Link to={`/fieldwork/${fw.id}`} className="hover:underline">
                      {fw.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(fw.start_date)}</td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(fw.end_date)}</td>
                  <td className="max-w-xs truncate px-4 py-3 text-slate-600">{fw.description}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/fieldwork/${fw.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      Ver
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

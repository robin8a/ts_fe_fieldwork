import { useState, useEffect } from 'react'
import { getApi } from '../api'
import type { CheckListNode } from '../types'
import { CheckListType } from '../types'

export default function CheckListLibrary() {
  const [tree, setTree] = useState<CheckListNode[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getApi()
      .getCheckListTree()
      .then(setTree)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-slate-600">Cargando…</p>

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-800">Lista de chequeos</h1>
      <p className="mb-6 text-slate-600">
        Plantillas de listas de chequeo reutilizables (ej. Salida de Campo Alométrica). Puedes adjuntar estas listas a cualquier salida de campo.
      </p>
      <div className="rounded-lg border border-slate-200 bg-white shadow">
        <ul className="divide-y divide-slate-100">
          {tree.map((node) => (
            <TreeNode key={node.id} node={node} depth={0} />
          ))}
        </ul>
      </div>
    </div>
  )
}

function TreeNode({ node, depth }: { node: CheckListNode; depth: number }) {
  const [collapsed, setCollapsed] = useState(depth > 0)
  const isCategory = node.children.length > 0
  const typeLabel = node.type === CheckListType.Mandatory ? 'Obligatorio' : 'Opcional'

  return (
    <li className="border-slate-100">
      <div
        className="flex items-start gap-2 px-4 py-3 hover:bg-slate-50"
        style={{ paddingLeft: 16 + depth * 20 }}
      >
        {isCategory ? (
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="mt-0.5 text-slate-500 hover:text-slate-700"
            aria-label={collapsed ? 'Expandir' : 'Contraer'}
          >
            {collapsed ? '▶' : '▼'}
          </button>
        ) : (
          <span className="w-4" />
        )}
        <div className="min-w-0 flex-1">
          <span className="font-medium text-slate-800">{node.name}</span>
          <span className="ml-2 text-xs text-slate-500">{typeLabel}</span>
          {node.description && (
            <p className="mt-0.5 text-sm text-slate-600">{node.description}</p>
          )}
        </div>
      </div>
      {isCategory && !collapsed && (
        <ul className="divide-y divide-slate-50">
          {node.children.map((child) => (
            <TreeNode key={child.id} node={child} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  )
}

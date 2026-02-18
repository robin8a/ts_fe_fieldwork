import { useState, useEffect } from 'react'
import { getApi } from '../api'
import type { CheckList, FieldWorkCheckList, CheckListNode } from '../types'
import { CheckListType } from '../types'

interface ChecklistAttachProps {
  fieldWorkId: string
}

function collectIds(node: CheckListNode): string[] {
  return [node.id, ...node.children.flatMap(collectIds)]
}

export default function ChecklistAttach({ fieldWorkId }: ChecklistAttachProps) {
  const [tree, setTree] = useState<CheckListNode[]>([])
  const [attached, setAttached] = useState<FieldWorkCheckList[]>([])
  const [checkListById, setCheckListById] = useState<Map<string, CheckList>>(new Map())
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)

  const load = () => {
    const api = getApi()
    Promise.all([
      api.getCheckListTree(),
      api.getFieldWorkCheckLists(fieldWorkId),
      api.getCheckLists(),
    ]).then(([t, fwcl, list]) => {
      setTree(t)
      setAttached(fwcl)
      const map = new Map<string, CheckList>()
      list.forEach((c) => map.set(c.id, c))
      setCheckListById(map)
      setLoading(false)
    })
  }

  useEffect(() => load(), [fieldWorkId])

  const attachedIds = new Set(attached.map((a) => a.checkList))

  const handleAttach = async (checkListId: string) => {
    const api = getApi()
    const node = findNode(tree, checkListId)
    if (node) {
      const ids = collectIds(node)
      for (const id of ids) {
        await api.attachCheckListToFieldWork(fieldWorkId, id)
      }
    } else {
      await api.attachCheckListToFieldWork(fieldWorkId, checkListId)
    }
    load()
  }

  const handleAttachFull = async () => {
    const api = getApi()
    for (const node of tree) {
      const ids = collectIds(node)
      for (const id of ids) {
        await api.attachCheckListToFieldWork(fieldWorkId, id)
      }
    }
    load()
    setModalOpen(false)
  }

  const handleDetach = async (checkListId: string) => {
    const api = getApi()
    await api.detachCheckListFromFieldWork(fieldWorkId, checkListId)
    load()
  }

  if (loading) return <p className="text-slate-600">Cargando…</p>

  const attachedList = attached
    .map((a) => checkListById.get(a.checkList))
    .filter(Boolean) as CheckList[]
  attachedList.sort((a, b) => a.order - b.order)

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-slate-800">Listas de chequeo</h2>
      <div className="mb-4">
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Añadir lista de chequeo
        </button>
      </div>
      <ul className="space-y-2">
        {attachedList.length === 0 ? (
          <li className="text-slate-500">Ninguna lista adjunta.</li>
        ) : (
          attachedList.map((cl) => (
            <li key={cl.id} className="flex items-center justify-between rounded border border-slate-100 bg-slate-50 px-3 py-2">
              <div>
                <span className="font-medium">{cl.name}</span>
                <span className="ml-2 text-xs text-slate-500">
                  {cl.type === CheckListType.Mandatory ? 'Obligatorio' : 'Opcional'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleDetach(cl.id)}
                className="text-sm text-red-600 hover:underline"
              >
                Quitar
              </button>
            </li>
          ))
        )}
      </ul>

      {modalOpen && (
        <ChecklistAttachModal
          tree={tree}
          attachedIds={attachedIds}
          onAttach={handleAttach}
          onAttachFull={handleAttachFull}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  )
}

function findNode(nodes: CheckListNode[], id: string): CheckListNode | null {
  for (const n of nodes) {
    if (n.id === id) return n
    const found = findNode(n.children, id)
    if (found) return found
  }
  return null
}

function ChecklistAttachModal({
  tree,
  attachedIds,
  onAttach,
  onAttachFull,
  onClose,
}: {
  tree: CheckListNode[]
  attachedIds: Set<string>
  onAttach: (id: string) => void
  onAttachFull: () => void
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        className="max-h-[80vh] w-full max-w-lg overflow-auto rounded-lg border border-slate-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="mb-4 text-lg font-semibold">Añadir lista de chequeo</h3>
        <p className="mb-4 text-sm text-slate-600">
          Puedes añadir una categoría completa (con todos sus ítems) o la lista completa.
        </p>
        <button
          type="button"
          onClick={onAttachFull}
          className="mb-6 w-full rounded bg-slate-800 py-2 text-white hover:bg-slate-700"
        >
          Añadir lista completa «Salida Alométrica»
        </button>
        <ul className="space-y-2">
          {tree.map((node) => (
            <li key={node.id}>
              <div className="flex items-center justify-between rounded border border-slate-200 px-3 py-2">
                <span className="font-medium">{node.name}</span>
                {attachedIds.has(node.id) ? (
                  <span className="text-sm text-slate-500">Ya añadida</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onAttach(node.id)}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    Añadir
                  </button>
                )}
              </div>
              {node.children.length > 0 && (
                <ul className="ml-4 mt-1 space-y-1 border-l-2 border-slate-200 pl-3">
                  {node.children.slice(0, 3).map((c) => (
                    <li key={c.id} className="text-sm text-slate-600">{c.name}</li>
                  ))}
                  {node.children.length > 3 && (
                    <li className="text-sm text-slate-500">+{node.children.length - 3} más</li>
                  )}
                </ul>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-slate-300 px-4 py-2 hover:bg-slate-50"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}

import { useState, useEffect } from 'react'
import { getApi } from '../api'
import type { User, UserCheckList, CheckList, CheckListNode } from '../types'
import { CheckListType } from '../types'

// Mock user for MVP
const MOCK_USER_ID = 'u-1'

interface ChecklistExecutionProps {
  fieldWorkId: string
}

export default function ChecklistExecution({ fieldWorkId }: ChecklistExecutionProps) {
  const [users, setUsers] = useState<User[]>([])
  const [selectedUserId, setSelectedUserId] = useState(MOCK_USER_ID)
  const [tree, setTree] = useState<CheckListNode[]>([])
  const [attachedIds, setAttachedIds] = useState<Set<string>>(new Set())
  const [userCheckLists, setUserCheckLists] = useState<UserCheckList[]>([])
  const [checkListById, setCheckListById] = useState<Map<string, CheckList>>(new Map())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const api = getApi()
    api.getUsers().then(setUsers)
  }, [])

  useEffect(() => {
    if (!selectedUserId) return
    const api = getApi()
    Promise.all([
      api.getCheckListTree(),
      api.getFieldWorkCheckLists(fieldWorkId),
      api.getUserCheckLists(fieldWorkId, selectedUserId),
      api.getCheckLists(),
    ]).then(([t, fwcl, ucl, list]) => {
      setTree(t)
      setAttachedIds(new Set(fwcl.map((a) => a.checkList)))
      setUserCheckLists(ucl)
      const map = new Map<string, CheckList>()
      list.forEach((c) => map.set(c.id, c))
      setCheckListById(map)
      setLoading(false)
    })
  }, [fieldWorkId, selectedUserId])

  const achievedByCheckList = new Map(
    userCheckLists.map((ucl) => [ucl.checkList, ucl.user_achive_it])
  )

  const setAchieved = async (checkListId: string, achieved: boolean) => {
    const api = getApi()
    await api.setUserCheckListAchieved(fieldWorkId, selectedUserId, checkListId, achieved)
    const ucl = await api.getUserCheckLists(fieldWorkId, selectedUserId)
    setUserCheckLists(ucl)
  }

  if (loading) return <p className="text-slate-600">Cargando…</p>

  // Filter tree to only attached nodes (and their ancestors for structure)
  const attachedSet = attachedIds
  const treeFiltered = tree.filter((node) => attachedSet.has(node.id) || node.children.some((c) => attachedSet.has(c.id)))

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-slate-800">Ejecución de lista de chequeo</h2>
      <div className="mb-6">
        <label className="mb-1 block text-sm font-medium text-slate-700">Usuario</label>
        <select
          value={selectedUserId}
          onChange={(e) => setSelectedUserId(e.target.value)}
          className="rounded border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          {users.map((u) => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
        </select>
      </div>
      <p className="mb-4 text-sm text-slate-600">
        Marca los ítems completados. Las categorías se pueden expandir/contraer.
      </p>
      <ul className="space-y-2">
        {treeFiltered.map((node) => (
          <ExecutionNode
            key={node.id}
            node={node}
            attachedIds={attachedSet}
            achievedByCheckList={achievedByCheckList}
            checkListById={checkListById}
            onToggle={setAchieved}
          />
        ))}
      </ul>
      {treeFiltered.length === 0 && (
        <p className="text-slate-500">No hay listas de chequeo adjuntas a esta salida.</p>
      )}
    </div>
  )
}

function ExecutionNode({
  node,
  attachedIds,
  achievedByCheckList,
  checkListById,
  onToggle,
  depth = 0,
}: {
  node: CheckListNode
  attachedIds: Set<string>
  achievedByCheckList: Map<string, boolean>
  checkListById: Map<string, CheckList>
  onToggle: (id: string, achieved: boolean) => void
  depth?: number
}) {
  const [collapsed, setCollapsed] = useState(false)
  const isCategory = node.children.length > 0
  const isAttached = attachedIds.has(node.id)
  const achieved = achievedByCheckList.get(node.id) ?? false
  const cl = checkListById.get(node.id)
  const typeLabel = cl?.type === CheckListType.Mandatory ? 'Obligatorio' : 'Opcional'

  if (!isAttached && !node.children.some((c) => attachedIds.has(c.id))) return null

  return (
    <li className="rounded border border-slate-100 bg-slate-50/50" style={{ marginLeft: depth * 16 }}>
      <div className="flex items-start gap-2 px-3 py-2">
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
        {isCategory ? (
          <div className="flex-1">
            <span className="font-medium text-slate-800">{node.name}</span>
            {node.description && (
              <p className="mt-0.5 text-sm text-slate-600">{node.description}</p>
            )}
          </div>
        ) : (
          <div className="flex flex-1 items-center gap-3">
            <input
              type="checkbox"
              checked={achieved}
              onChange={(e) => onToggle(node.id, e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <div className="flex-1">
              <span className={achieved ? 'text-slate-500 line-through' : ''}>{node.name}</span>
              <span className="ml-2 text-xs text-slate-500">{typeLabel}</span>
              {node.description && (
                <p className="mt-0.5 text-sm text-slate-600">{node.description}</p>
              )}
            </div>
          </div>
        )}
      </div>
      {isCategory && !collapsed && (
        <ul className="border-t border-slate-100 pl-4">
          {node.children
            .filter((c) => attachedIds.has(c.id) || c.children.some((ch) => attachedIds.has(ch.id)))
            .map((child) => (
              <ExecutionNode
                key={child.id}
                node={child}
                attachedIds={attachedIds}
                achievedByCheckList={achievedByCheckList}
                checkListById={checkListById}
                onToggle={onToggle}
                depth={depth + 1}
              />
            ))}
        </ul>
      )}
    </li>
  )
}

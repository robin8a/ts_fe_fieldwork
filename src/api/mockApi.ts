import type {
  FieldWork,
  CheckList,
  UserFieldWork,
  FieldWorkCheckList,
  UserCheckList,
  CheckListNode,
} from '../types'
import type { FieldWorkApi } from './types'
import { getStore, nextId } from './mockStore'

function buildTree(items: CheckList[], parentId: string | null): CheckListNode[] {
  return items
    .filter((c) => c.checkListParent === parentId)
    .sort((a, b) => a.order - b.order)
    .map((c) => ({
      ...c,
      children: buildTree(items, c.id),
    }))
}

export const mockApi: FieldWorkApi = {
  async getFieldWorks() {
    return Array.from(getStore().fieldWorks.values())
  },

  async getFieldWorkById(id) {
    return getStore().fieldWorks.get(id) ?? null
  },

  async createFieldWork(data) {
    const id = nextId('fw')
    const fw: FieldWork = { id, ...data }
    getStore().fieldWorks.set(id, fw)
    return fw
  },

  async updateFieldWork(id, data) {
    const fw = getStore().fieldWorks.get(id)
    if (!fw) throw new Error('FieldWork not found')
    const updated = { ...fw, ...data }
    getStore().fieldWorks.set(id, updated)
    return updated
  },

  async deleteFieldWork(id) {
    getStore().fieldWorks.delete(id)
    for (const [k, v] of getStore().userFieldWorks) if (v.fieldWork === id) getStore().userFieldWorks.delete(k)
    for (const [k, v] of getStore().fieldWorkCheckLists) if (v.fieldWork === id) getStore().fieldWorkCheckLists.delete(k)
    for (const [k, v] of getStore().userCheckLists) if (v.fieldWork === id) getStore().userCheckLists.delete(k)
  },

  async getUsers() {
    return Array.from(getStore().users.values())
  },

  async getUserFieldWorks(fieldWorkId) {
    return Array.from(getStore().userFieldWorks.values()).filter(
      (ufw) => ufw.fieldWork === fieldWorkId
    )
  },

  async assignUserToFieldWork(fieldWorkId, userId) {
    const existing = Array.from(getStore().userFieldWorks.values()).find(
      (ufw) => ufw.fieldWork === fieldWorkId && ufw.user === userId
    )
    if (existing) return existing
    const ufw: UserFieldWork = {
      id: nextId('ufw'),
      fieldWork: fieldWorkId,
      user: userId,
    }
    getStore().userFieldWorks.set(ufw.id, ufw)
    return ufw
  },

  async unassignUserFromFieldWork(fieldWorkId, userId) {
    for (const [k, v] of getStore().userFieldWorks) {
      if (v.fieldWork === fieldWorkId && v.user === userId) {
        getStore().userFieldWorks.delete(k)
        return
      }
    }
  },

  async getCheckLists(parentId) {
    const list = Array.from(getStore().checkLists.values())
    if (parentId === undefined) return list
    return list.filter((c) => c.checkListParent === parentId)
  },

  async getCheckListTree() {
    const list = Array.from(getStore().checkLists.values())
    return buildTree(list, null)
  },

  async getFieldWorkCheckLists(fieldWorkId) {
    return Array.from(getStore().fieldWorkCheckLists.values()).filter(
      (fwcl) => fwcl.fieldWork === fieldWorkId
    )
  },

  async attachCheckListToFieldWork(fieldWorkId, checkListId) {
    const existing = Array.from(getStore().fieldWorkCheckLists.values()).find(
      (fwcl) => fwcl.fieldWork === fieldWorkId && fwcl.checkList === checkListId
    )
    if (existing) return existing
    const fwcl: FieldWorkCheckList = {
      id: nextId('fwcl'),
      fieldWork: fieldWorkId,
      checkList: checkListId,
    }
    getStore().fieldWorkCheckLists.set(fwcl.id, fwcl)
    return fwcl
  },

  async detachCheckListFromFieldWork(fieldWorkId, checkListId) {
    for (const [k, v] of getStore().fieldWorkCheckLists) {
      if (v.fieldWork === fieldWorkId && v.checkList === checkListId) {
        getStore().fieldWorkCheckLists.delete(k)
        return
      }
    }
  },

  async getUserCheckLists(fieldWorkId, userId) {
    const store = getStore()
    const attached = Array.from(store.fieldWorkCheckLists.values())
      .filter((fwcl) => fwcl.fieldWork === fieldWorkId)
      .map((fwcl) => fwcl.checkList)
    const byCheckList = new Map<string, UserCheckList>()
    for (const ucl of store.userCheckLists.values()) {
      if (ucl.fieldWork === fieldWorkId && ucl.user === userId)
        byCheckList.set(ucl.checkList, ucl)
    }
    return attached.map((checkListId) => {
      const existing = byCheckList.get(checkListId)
      if (existing) return existing
      return {
        id: `virtual-${fieldWorkId}-${userId}-${checkListId}`,
        user_achive_it: false,
        user: userId,
        checkList: checkListId,
        fieldWork: fieldWorkId,
      } as UserCheckList
    })
  },

  async setUserCheckListAchieved(fieldWorkId, userId, checkListId, achieved) {
    const store = getStore()
    let ucl = Array.from(store.userCheckLists.values()).find(
      (u) => u.fieldWork === fieldWorkId && u.user === userId && u.checkList === checkListId
    )
    if (!ucl) {
      ucl = {
        id: nextId('ucl'),
        user_achive_it: achieved,
        user: userId,
        checkList: checkListId,
        fieldWork: fieldWorkId,
      }
      store.userCheckLists.set(ucl.id, ucl)
    } else {
      ucl = { ...ucl, user_achive_it: achieved }
      store.userCheckLists.set(ucl.id, ucl)
    }
    return ucl
  },
}

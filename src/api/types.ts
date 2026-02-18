import type {
  FieldWork,
  CheckList,
  User,
  UserFieldWork,
  FieldWorkCheckList,
  UserCheckList,
  CheckListNode,
} from '../types'

export interface FieldWorkApi {
  getFieldWorks(): Promise<FieldWork[]>
  getFieldWorkById(id: string): Promise<FieldWork | null>
  createFieldWork(data: Omit<FieldWork, 'id'>): Promise<FieldWork>
  updateFieldWork(id: string, data: Partial<Omit<FieldWork, 'id'>>): Promise<FieldWork>
  deleteFieldWork?(id: string): Promise<void>

  getUsers(): Promise<User[]>
  getUserFieldWorks(fieldWorkId: string): Promise<UserFieldWork[]>
  assignUserToFieldWork(fieldWorkId: string, userId: string): Promise<UserFieldWork>
  unassignUserFromFieldWork(fieldWorkId: string, userId: string): Promise<void>

  getCheckLists(parentId?: string | null): Promise<CheckList[]>
  getCheckListTree(): Promise<CheckListNode[]>
  getFieldWorkCheckLists(fieldWorkId: string): Promise<FieldWorkCheckList[]>
  attachCheckListToFieldWork(fieldWorkId: string, checkListId: string): Promise<FieldWorkCheckList>
  detachCheckListFromFieldWork(fieldWorkId: string, checkListId: string): Promise<void>

  getUserCheckLists(fieldWorkId: string, userId: string): Promise<UserCheckList[]>
  setUserCheckListAchieved(
    fieldWorkId: string,
    userId: string,
    checkListId: string,
    achieved: boolean
  ): Promise<UserCheckList>
}

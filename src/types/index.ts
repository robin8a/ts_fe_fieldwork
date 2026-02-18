// FieldWork type enum: 1 = Form (from ER)
export const FieldWorkType = {
  Form: 1,
} as const
export type FieldWorkTypeValue = (typeof FieldWorkType)[keyof typeof FieldWorkType]

// CheckList type: 1 = Mandatory, 2 = Optional
export const CheckListType = {
  Mandatory: 1,
  Optional: 2,
} as const
export type CheckListTypeValue = (typeof CheckListType)[keyof typeof CheckListType]

export interface FieldWork {
  id: string
  type: number
  name: string
  description: string
  start_date: number | null
  end_date: number | null
}

export interface CheckList {
  id: string
  type: number
  name: string
  description: string
  order: number
  checkListParent: string | null
}

export interface User {
  id: string
  name: string
}

export interface UserFieldWork {
  id: string
  fieldWork: string
  user: string
}

export interface FieldWorkCheckList {
  id: string
  fieldWork: string
  checkList: string
}

export interface UserCheckList {
  id: string
  user_achive_it: boolean
  user: string
  checkList: string
  fieldWork: string
}

// Input types for create/update
export type FieldWorkInput = Omit<FieldWork, 'id'>
export type CheckListInput = Omit<CheckList, 'id'>
export type UserInput = Omit<User, 'id'>

// Tree node for UI (CheckList with children)
export interface CheckListNode extends CheckList {
  children: CheckListNode[]
}

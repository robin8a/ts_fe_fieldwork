import type { FieldWorkApi } from './types'
import { config } from './config'
import { mockApi } from './mockApi'
import { createAmplifyApi } from './amplifyApi'

let apiInstance: FieldWorkApi | null = null

export function getApi(): FieldWorkApi {
  if (!apiInstance) {
    try {
      apiInstance = config.useRealApi ? createAmplifyApi() : mockApi
    } catch {
      apiInstance = mockApi
    }
  }
  return apiInstance
}

// Re-export types for consumers
export type { FieldWorkApi } from './types'
export { config } from './config'

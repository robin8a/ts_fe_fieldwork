import type { FieldWorkApi } from './types'
import { config } from './config'

/**
 * Placeholder for future AWS Amplify / AppSync GraphQL client.
 * When VITE_GRAPHQL_ENDPOINT and VITE_API_KEY are set, this implementation
 * will perform real HTTP requests. For now it throws.
 */
export function createAmplifyApi(): FieldWorkApi {
  if (!config.graphqlEndpoint || !config.apiKey) {
    throw new Error(
      'Amplify API requires VITE_GRAPHQL_ENDPOINT and VITE_API_KEY to be set.'
    )
  }
  // TODO: instantiate Amplify API client and implement FieldWorkApi
  return {} as FieldWorkApi
}

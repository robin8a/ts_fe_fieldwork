/**
 * API configuration. When VITE_GRAPHQL_ENDPOINT is set, the app can switch
 * to the real Amplify/AppSync backend; otherwise mock is used.
 */
export const config = {
  get graphqlEndpoint(): string {
    return import.meta.env.VITE_GRAPHQL_ENDPOINT ?? ''
  },
  get apiKey(): string {
    return import.meta.env.VITE_API_KEY ?? ''
  },
  get useRealApi(): boolean {
    return Boolean(import.meta.env.VITE_GRAPHQL_ENDPOINT)
  },
}

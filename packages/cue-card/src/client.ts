import { api } from 'api'
import { FetchHttpClient } from 'effect/unstable/http'
import { AtomHttpApi } from 'effect/unstable/reactivity'

export class ApiClient extends AtomHttpApi.Service<ApiClient>()('ApiClient', {
  // baseUrl: 'http://192.168.3.84:5173',
  baseUrl: 'http://localhost:3000',
  api: api,
  httpClient: FetchHttpClient.layer,
}) {}

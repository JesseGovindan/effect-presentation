import { api } from 'api'
import { FetchHttpClient } from 'effect/unstable/http'
import { AtomHttpApi } from 'effect/unstable/reactivity'

export class ApiClient extends AtomHttpApi.Service<ApiClient>()('ApiClient', {
  api: api,
  httpClient: FetchHttpClient.layer,
}) {}

import { Effect, identity, Layer, Path, Scope } from 'effect'
import {
  HttpClient,
  HttpClientRequest,
  HttpPlatform,
  HttpRouter,
  HttpServerRequest,
  HttpServerResponse,
} from 'effect/unstable/http'
import { HttpApi, HttpApiBuilder, HttpApiGroup } from 'effect/unstable/httpapi'

export const mockApi = Effect.fnUntraced(function* <ApiId extends string, Groups extends HttpApiGroup.Any>(
  api: HttpApi.HttpApi<ApiId, Groups>,
  // options?: {
  //   readonly baseUrl?: string | URL | undefined
  // },
) {
  let context = yield* Effect.context<HttpApiGroup.ToService<ApiId, Groups>>()

  const layer: Layer.Layer<never, never, HttpPlatform.HttpPlatform | HttpRouter.HttpRouter | Path.Path> =
    HttpApiBuilder.layer(api).pipe(Layer.provide(Layer.succeedContext(context))) as any

  const handler = yield* HttpRouter.toHttpEffect(layer)
  const httpClient = HttpClient.make(
    Effect.fnUntraced(
      function* (request) {
        // This is an unfortunate hack to convert to what can be used by the handler.
        const webClientRequest = yield* HttpClientRequest.toWeb(request)
        const serverRequest = HttpServerRequest.fromWeb(webClientRequest)
        const response = yield* handler.pipe(Effect.provideService(HttpServerRequest.HttpServerRequest, serverRequest))
        return HttpServerResponse.toClientResponse(response, { request })
      },
      Effect.tapError((error) => Effect.logError(`Error handling request: ${error}`)),
      Effect.tapDefect((response) => Effect.log(`Response: ${response}`)),
      Effect.orDie,
      Effect.scoped,
    ),
  )

  return httpClient
})

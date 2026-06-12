import { api } from 'api'
import { Context, Effect, Layer, Path } from 'effect'
import { HttpRouter, HttpServerRequest, HttpServerResponse } from 'effect/unstable/http'
import { HttpApiBuilder } from 'effect/unstable/httpapi'

import { StaticDirectoryConfig } from './Config'
import { slideApiGroup } from './SlideApiGroup'

class LocateFile extends Context.Service<
  LocateFile,
  (request: HttpServerRequest.HttpServerRequest) => Effect.Effect<string>
>()('LocateFile') {
  static readonly layer = Layer.effect(
    LocateFile,
    Effect.gen(function* () {
      const path = yield* Path.Path
      const staticDirectory = path.resolve(yield* StaticDirectoryConfig)
      console.log(`Static directory set to: ${staticDirectory}`)

      return (request: HttpServerRequest.HttpServerRequest) => {
        let url = request.url === '/' ? '/index.html' : request.url
        // This allow html5 routing to work, where the client side router handles the routing instead of the server.
        // If the url doesn't contain a dot, we assume it's a client side route and serve index.html
        url = url.includes('.') ? url : `/index.html`
        return Effect.succeed(staticDirectory + path.normalize(url))
      }
    }).pipe(Effect.tapError(Effect.logError)),
  )
}

const staticRoute = HttpRouter.add(
  'GET',
  '/*',
  Effect.fn(function* (request: HttpServerRequest.HttpServerRequest) {
    const locateFile = yield* LocateFile
    yield* Effect.log(`Locating file for request: ${request.url}`)
    return yield* HttpServerResponse.file(yield* locateFile(request)).pipe(
      Effect.catch(() => Effect.succeed(HttpServerResponse.empty({ status: 404 }))),
    )
  }, Effect.provide(LocateFile.layer)),
).pipe(Layer.tap(() => Effect.log('Static route added')))

const apiRoutes = HttpApiBuilder.layer(api).pipe(Layer.provide(slideApiGroup))

const routes = Layer.mergeAll(apiRoutes, staticRoute)

export const SlideDeckServer = HttpRouter.serve(routes, { disableLogger: true }).pipe(
  Layer.tap(() => Effect.log('Server started')),
)

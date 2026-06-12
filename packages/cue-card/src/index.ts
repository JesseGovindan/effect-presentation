import { BunHttpServer } from '@effect/platform-bun'
import { api } from 'api'
import { serve } from 'bun'
import { Effect, Layer, ManagedRuntime } from 'effect'
import { HttpClientRequest } from 'effect/unstable/http'
import { HttpApiBuilder } from 'effect/unstable/httpapi'

import index from './index.html'
import { mockApi } from './mockApi'

const mockRuntime = ManagedRuntime.make(
  Layer.mergeAll(
    BunHttpServer.layerHttpServices,

    HttpApiBuilder.group(api, 'slide', (handlers) => {
      let slideNumber = 1

      return handlers
        .handle('currentSlide', () =>
          Effect.succeed({
            title: `Current Slide ${slideNumber}`,
            hasNext: true,
            hasPrevious: false,
          }),
        )
        .handle('changeSlide', (request) => {
          slideNumber = slideNumber + (request.payload.change === 'next' ? 1 : -1)

          return Effect.succeed({
            title: `Current Slide ${slideNumber}`,
            hasNext: slideNumber < 5,
            hasPrevious: slideNumber > 1,
          })
        })
        .handle('setAnimations', () =>
          Effect.succeed({
            flag: false,
          }),
        )
        .handle('setSounds', () =>
          Effect.succeed({
            flag: false,
          }),
        )
    }),
  ),
)

const server = serve({
  routes: {
    '/api/*': async (request) => {
      return await Effect.gen(function* () {
        const client = yield* mockApi(api)
        const serverRequest = HttpClientRequest.fromWeb(request)
        return yield* client.execute(serverRequest)
      }).pipe(
        Effect.scoped,
        Effect.flatMap(
          Effect.fn(function* (response) {
            return new Response(yield* response.arrayBuffer, {
              headers: response.headers,
              status: response.status,
            })
          }),
        ),
        mockRuntime.runPromise,
      )
    },

    // Serve index.html for all unmatched routes.
    '/*': index,
  },

  development: process.env.NODE_ENV !== 'production' && {
    // Enable browser hot reloading in development
    hmr: true,

    // Echo console logs from the browser to the server
    console: true,
  },
  hostname: '0.0.0.0',
})

console.log(`🚀 Server running at ${server.url}`)

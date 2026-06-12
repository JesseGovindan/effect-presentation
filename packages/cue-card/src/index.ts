import { BunHttpServer } from '@effect/platform-bun'
import { api } from 'api'
import { serve } from 'bun'
import { Effect, Layer, ManagedRuntime } from 'effect'
import { HttpClientRequest } from 'effect/unstable/http'
import { HttpApiBuilder } from 'effect/unstable/httpapi'

import index from './index.html'
import { mockApi } from './mockApi'

const mockApiRuntime = ManagedRuntime.make(
  Layer.mergeAll(
    BunHttpServer.layerHttpServices,

    HttpApiBuilder.group(api, 'slide', (handlers) => {
      let slideNumber = 1
      let animationsEnabled = false
      let soundsEnabled = false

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
        .handle('setAnimations', ({ payload: { flag } }) => {
          animationsEnabled = flag
          return Effect.succeed({
            flag: animationsEnabled,
          })
        })
        .handle('setSounds', ({ payload: { flag } }) => {
          soundsEnabled = flag
          return Effect.succeed({
            flag: soundsEnabled,
          })
        })
    }),
  ),
)

const server = serve({
  routes: {
    '/api/*': async (request) => {
      return await Effect.gen(function* () {
        const client = yield* mockApi(api)
        const serverRequest = HttpClientRequest.fromWeb(request)
        const serverResponse = yield* client.execute(serverRequest)
        return new Response(yield* serverResponse.arrayBuffer, {
          headers: serverResponse.headers,
          status: serverResponse.status,
        })
      }).pipe(Effect.scoped, mockApiRuntime.runPromise)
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

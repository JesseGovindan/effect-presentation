import { api } from 'api'
import { Effect } from 'effect'
import { HttpApiBuilder } from 'effect/unstable/httpapi'

export const slideApiGroup = HttpApiBuilder.group(api, 'slide', (handlers) => {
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
})

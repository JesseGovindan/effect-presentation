import { api } from 'api'
import { Effect, Layer, pipe } from 'effect'
import { HttpApiBuilder } from 'effect/unstable/httpapi'

import { Actor } from './Presenter/Actor'
import { Settings } from './Presenter/Settings'
import { SlideDeck } from './Presenter/SlideDeck'

export const slideApiGroup = HttpApiBuilder.group(
  api,
  'slide',
  Effect.fn(function* (handlers) {
    const slideDeck = yield* SlideDeck
    const actor = yield* Actor
    const settings = yield* Settings

    const getCurrentSlide = () =>
      pipe(slideDeck.currentSlide(), ({ slide, hasNext, hasPrevious }) =>
        Effect.succeed({
          title: slide.title,
          hasNext,
          hasPrevious,
        }),
      )

    return handlers
      .handle('currentSlide', getCurrentSlide)

      .handle(
        'changeSlide',
        Effect.fn(function* (request) {
          if (actor.isPerforming()) {
            return yield* getCurrentSlide()
          }

          const { slide, hasNext, hasPrevious } = slideDeck.changeSlide(request.payload.change)
          yield* Effect.log('Changing slide to', slide.title)
          yield* actor.perform(slide.actions)
          yield* Effect.log('Actor performed')

          return {
            title: slide.title,
            hasNext,
            hasPrevious,
          }
        }),
      )

      .handle('setAnimations', ({ payload: { flag } }) => {
        settings.setAnimationEnabled(flag)
        return Effect.succeed({ flag: settings.getAnimationEnabled() })
      })
      .handle('setSounds', ({ payload: { flag } }) => {
        settings.setSoundEnabled(flag)
        return Effect.succeed({ flag: settings.getSoundEnabled() })
      })
  }),
).pipe(Layer.provide(Layer.mergeAll(SlideDeck.layer, Actor.layer, Settings.layer)))

import type { ChangeSlideRequest } from 'api/schemas'
import { Array, Context, DateTime, Effect, Graph, Layer, pipe, Struct } from 'effect'

import type { Slide } from '../Presentation/Types'

type DynamicImportType = { slides: Graph.Graph<Slide, undefined> }

const loadSlides = pipe(
  DateTime.now,
  Effect.map((now) => `../Presentation?imported=` + DateTime.formatIso(now)),
  Effect.flatMap((moduleName) => Effect.promise<DynamicImportType>(() => import(moduleName))),
  Effect.tap(Effect.log),
  Effect.tapDefect(Effect.logError),
  Effect.map(Struct.get('slides')),
  Effect.tap(Effect.log),
  Effect.map((slides) => {
    return {
      slides: Array.fromIterable(Graph.dfs(slides, { start: [0] })),
      index: 0,
    }
  }),
  Effect.tap(Effect.log),
)

type CurrentSlide = {
  slide: Slide
  hasNext: boolean
  hasPrevious: boolean
}

export class SlideDeck extends Context.Service<
  SlideDeck,
  {
    reload: Effect.Effect<void>
    currentSlide: () => CurrentSlide
    changeSlide: (change: ChangeSlideRequest['change']) => CurrentSlide
  }
>()('SlideDeck') {
  static layer = Layer.effect(
    SlideDeck,
    Effect.gen(function* () {
      let { slides, index } = yield* loadSlides

      return {
        reload: loadSlides.pipe(
          Effect.map(({ slides: reloadedSlides, index: reloadedIndex }) => {
            slides = reloadedSlides
            index = reloadedIndex
          }),
        ),

        changeSlide: (change) => {
          const delta = change === 'next' ? 1 : -1
          const previousSlide = slides[index]?.[1]
          index = Math.max(0, Math.min(slides.length - 1, index + delta))

          const slide = slides[index]![1]

          return {
            slide: {
              ...slide,
              undoActions: [],
              actions: change === 'next' ? slide.actions : (previousSlide?.undoActions ?? []),
            },
            hasNext: index < slides.length - 1,
            hasPrevious: index > 0,
          }
        },

        currentSlide: () => {
          return {
            slide: slides[index]![1],
            hasNext: index < slides.length - 1,
            hasPrevious: index > 0,
          }
        },
      }
    }),
  )
}

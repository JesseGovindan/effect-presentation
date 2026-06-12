import { Context, Effect, Latch, Layer, Match, Option, pipe, Queue } from 'effect'

import type { Action } from '../Presentation/Types'
import { Typer } from './Typer'

export class Actor extends Context.Service<
  Actor,
  {
    isPerforming: () => boolean
    perform: (actions: Action[]) => Effect.Effect<void>
  }
>()('Presenter/Actor') {
  static layer = Layer.effect(
    Actor,
    Effect.gen(function* () {
      const typer = yield* Typer
      let performing = false

      const performAction = Effect.fn(function* (action: Action) {
        yield* Effect.log(`Performing action: ${JSON.stringify(action)}`)
        yield* Match.type<Action>().pipe(
          Match.tagsExhaustive({
            OpenNewFile: ({ fileName }) => typer.type(`:e ${fileName}\n:e\n`),
            VimInsertText: ({ text }) => Effect.all([typer.type(`a${text}`), typer.comboType(`C-[`)]),
            Combo: ({ text }) => typer.comboType(text),
            Type: ({ text }) => typer.type(text),
            VimSaveFile: () => typer.comboType('C-s'),
            SplitPane: () => typer.type('C-b%"'),
          }),
        )(action)

        yield* Effect.sleep('50 millis')
      })

      const actionQueue = yield* Queue.unbounded<Action>()

      const latch = yield* Latch.make()

      yield* pipe(
        Queue.poll(actionQueue),
        Effect.andThen(
          Option.match({
            onNone: () => {
              performing = false
              return pipe(
                latch.close,
                Effect.andThen(() => latch.await),
              )
            },
            onSome: performAction,
          }),
        ),
        Effect.andThen(Effect.sleep('200 millis')),
        Effect.forever,
        Effect.forkDetach,
      )

      return {
        isPerforming: () => performing,

        perform: Effect.fn(function* (actions: Action[]) {
          performing = true
          yield* Queue.offerAll(actionQueue, actions)
          yield* latch.open
        }),
      }
    }),
  ).pipe(Layer.provide(Typer.layer))
}

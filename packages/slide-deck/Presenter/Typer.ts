import { Context, Duration, Effect, Layer, Match, Random } from 'effect'

import { Settings } from './Settings'
import { SoundsEffects } from './SoundEffects'
import { Tmux } from './Tmux'

const getDelayForKey = Effect.fnUntraced(function* (key: string) {
  const settings = yield* Settings
  if (!settings.getAnimationEnabled()) {
    return Duration.millis(0)
  }

  return yield* Match.value(key).pipe(
    Match.when('\n', () => Random.nextIntBetween(300, 400)),
    Match.orElse(() => Random.nextIntBetween(50, 120)),
    Effect.map(Duration.millis),
  )
})

const TyperServices = Layer.mergeAll(Tmux.layer, SoundsEffects.layer, Settings.layer)

export class Typer extends Context.Service<
  Typer,
  {
    type: (text: string) => Effect.Effect<void>
    comboType: (text: string) => Effect.Effect<void>
  }
>()('Presenter/Typer') {
  static layer = Layer.effect(
    Typer,
    Effect.gen(function* () {
      const tmuxService = yield* Tmux
      const soundEffects = yield* SoundsEffects
      const settings = yield* Settings

      return {
        type: Effect.fn(function* (text: string) {
          for (const key of text) {
            yield* Effect.all(
              [
                tmuxService.sendKeys(key),
                soundEffects.playSoundForKey(key),
                Effect.sleep(yield* getDelayForKey(key).pipe(Effect.provideService(Settings, settings))),
              ],
              { concurrency: 'unbounded' },
            )
          }
        }, Effect.orDie),

        comboType: Effect.fn(function* (text: string) {
          yield* soundEffects.playSoundForKey('CTRL')

          yield* Effect.sleep(Duration.millis(30))

          yield* Effect.all([tmuxService.sendKeys(text), soundEffects.playSoundForKey('a')], {
            concurrency: 'unbounded',
          })
        }, Effect.orDie),
      }
    }),
  ).pipe(Layer.provide(TyperServices))
}

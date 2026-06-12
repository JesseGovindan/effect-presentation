import { Console, Context, Effect, Layer, Random } from 'effect'
import { ChildProcess, ChildProcessSpawner } from 'effect/unstable/process'

import { Settings } from './Settings'

export class SoundsEffects extends Context.Service<
  SoundsEffects,
  {
    playSoundForKey: (key: string) => Effect.Effect<void>
  }
>()('Presenter/SoundsEffects') {
  static layer = Layer.effect(
    SoundsEffects,
    Effect.gen(function* () {
      const settings = yield* Settings
      const spawner = yield* ChildProcessSpawner.ChildProcessSpawner

      return {
        playSoundForKey: Effect.fn(function* (key: string) {
          if (!settings.getSoundEnabled()) {
            return
          }

          const fileName = yield* soundFile(key)
          const command = ChildProcess.make('aplay', [fileName], { cwd: './Assets' })

          yield* spawner.exitCode(command).pipe(
            Effect.tapError(() => Console.error(`Failed to play sound for key: ${key}`)),
            Effect.ignore,
            Effect.forkDetach,
          )
        }),
      }
    }),
  ).pipe(Layer.provide(Settings.layer))
}

const soundFile = Effect.fnUntraced(function* (key: string) {
  if (key === '\n') {
    return 'ent.wav'
  }

  if (key === 'CTRL') {
    return 'ctrl.wav'
  }

  const keyNumber = yield* Random.nextIntBetween(1, 6)
  return `key${keyNumber}.wav`
})

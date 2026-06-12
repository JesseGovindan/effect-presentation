import { Context, Data, Effect, Layer, pipe } from 'effect'
import { ChildProcess, ChildProcessSpawner } from 'effect/unstable/process'

import { TmuxPaneConfig, TmuxSessionConfig, TmuxWindowConfig } from '../Config'

export class InvalidTmuxSelector extends Data.TaggedClass('InvalidTmuxSelector')<{
  session: number
  window: number
  pane: number
  message: string
}> {}

export class Tmux extends Context.Service<
  Tmux,
  {
    sendKeys: (keys: string) => Effect.Effect<void, InvalidTmuxSelector>
  }
>()('Tmux') {
  static layer = Layer.effect(
    Tmux,
    Effect.gen(function* () {
      const spawner = yield* ChildProcessSpawner.ChildProcessSpawner
      const selector = yield* tmuxSelector

      return {
        sendKeys: Effect.fn(
          function* (key: string) {
            const command = ChildProcess.make('tmux', ['send-keys', '-t', selector, key])
            const process = yield* spawner.spawn(command)
            yield* process.exitCode.pipe(
              Effect.tapError((exitCode) => Effect.logError(`Failed to send keys to tmux. Exit code: ${exitCode}`)),
            )
          },
          Effect.orDie,
          Effect.scoped,
        ),
      }
    }),
  )
}

const tmuxSelector = pipe(
  Effect.all({
    session: TmuxSessionConfig,
    window: TmuxWindowConfig,
    pane: TmuxPaneConfig,
  }),
  Effect.map(({ session, window, pane }) => `${session}:${window}.${pane}`),
)

import { Context, Effect, Layer } from 'effect'

export class Settings extends Context.Service<
  Settings,
  {
    getSoundEnabled: () => boolean
    setSoundEnabled: (enabled: boolean) => void

    getAnimationEnabled: () => boolean
    setAnimationEnabled: (enabled: boolean) => void
  }
>()('Presenter/Settings') {
  static layer = Layer.effect(
    Settings,
    Effect.sync(() => {
      let soundEnabled = true
      let animationEnabled = true

      return {
        getSoundEnabled: () => soundEnabled,

        setSoundEnabled: (enabled: boolean) => {
          soundEnabled = enabled
        },

        getAnimationEnabled: () => animationEnabled,

        setAnimationEnabled: (enabled: boolean) => {
          animationEnabled = enabled
        },
      }
    }),
  )
}

import { BunHttpServer, BunRuntime } from '@effect/platform-bun'
import { Effect, Layer, ConfigProvider } from 'effect'

import { SlideDeckServerHostnameConfig, SlideDeckServerPortConfig } from './Config'
import { SlideDeckServer } from './SlideDeckServer'

const program = Layer.launch(SlideDeckServer).pipe(
  Effect.provideServiceEffect(ConfigProvider.ConfigProvider, ConfigProvider.fromDotEnv({ path: '.env' })),
  Effect.provide(BunHttpServer.layerHttpServices),
  Effect.provide(
    BunHttpServer.layerConfig({
      port: SlideDeckServerPortConfig,
      hostname: SlideDeckServerHostnameConfig,
    }),
  ),
)

BunRuntime.runMain(program)

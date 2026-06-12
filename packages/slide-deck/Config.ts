import { Config } from 'effect'

export const SlideDeckServerPortConfig = Config.number('PORT').pipe(Config.withDefault(3000))
export const SlideDeckServerHostnameConfig = Config.string('HOSTNAME').pipe(Config.withDefault('0.0.0.0'))
export const StaticDirectoryConfig = Config.nonEmptyString('STATIC_DIRECTORY')

export const TmuxSessionConfig = Config.int('DEMO_SESSION').pipe(Config.withDefault(1))
export const TmuxWindowConfig = Config.int('DEMO_WINDOW').pipe(Config.withDefault(0))
export const TmuxPaneConfig = Config.int('DEMO_PANE').pipe(Config.withDefault(0))

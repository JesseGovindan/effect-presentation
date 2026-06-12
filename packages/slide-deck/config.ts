import { Config } from 'effect'

export const SlideDeckServerPortConfig = Config.number('PORT').pipe(Config.withDefault(3000))
export const SlideDeckServerHostnameConfig = Config.string('HOSTNAME').pipe(Config.withDefault('0.0.0.0'))
export const StaticDirectoryConfig = Config.nonEmptyString('STATIC_DIRECTORY')

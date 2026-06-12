import { HttpApi, HttpApiEndpoint, HttpApiGroup } from 'effect/unstable/httpapi'

import { ChangeSlideRequestSchema, CurrentSlideSchema, FlagSchema } from './schemas.js'

const slideGroup = HttpApiGroup.make('slide')
  .add(
    HttpApiEndpoint.get('currentSlide', '/', {
      success: CurrentSlideSchema,
    }),
  )
  .add(
    HttpApiEndpoint.post('changeSlide', '/', {
      payload: ChangeSlideRequestSchema,
      success: CurrentSlideSchema,
    }),
  )
  .add(
    HttpApiEndpoint.post('setAnimations', '/animations', {
      payload: FlagSchema,
      success: FlagSchema,
    }),
  )
  .add(
    HttpApiEndpoint.post('setSounds', '/sounds', {
      payload: FlagSchema,
      success: FlagSchema,
    }),
  )
  .prefix('/slide')

export const api = HttpApi.make('Api').add(slideGroup).prefix('/api')

import { Schema } from 'effect'

export const CurrentSlideSchema = Schema.Struct({
  title: Schema.String,
  hasNext: Schema.Boolean,
  hasPrevious: Schema.Boolean,
})
export type CurrentSlide = typeof CurrentSlideSchema.Type

const ChangeSlideSchema = Schema.Literals(['next', 'previous'])
export type ChangeSlide = typeof ChangeSlideSchema.Type

export const ChangeSlideRequestSchema = Schema.Struct({
  change: ChangeSlideSchema,
})
export type ChangeSlideRequest = typeof ChangeSlideRequestSchema.Type

export const FlagSchema = Schema.Struct({
  flag: Schema.Boolean,
})
export type ToggleRequest = typeof FlagSchema.Type

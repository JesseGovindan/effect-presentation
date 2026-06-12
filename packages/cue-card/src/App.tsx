import { useAtom, useAtomSet, useAtomValue } from '@effect/atom-react'
import { flow, Struct } from 'effect'

import './index.css'
import { AsyncResult, Atom } from 'effect/unstable/reactivity'

import { ApiClient } from './client'

const currentSlideAtom = Atom.make((context) => {
  const changedSlide = context(ApiClient.mutation('slide', 'changeSlide'))
  if (!AsyncResult.isInitial(changedSlide)) {
    return changedSlide
  }

  return context(ApiClient.query('slide', 'currentSlide', {}))
})

export function App() {
  const currentSlide = useAtomValue(currentSlideAtom)

  return (
    <div className='h-dvh w-full '>
      {AsyncResult.builder(currentSlide)
        .onSuccess(({ title, hasNext, hasPrevious }) => (
          <div className='grid w-full h-full grid-rows-[auto_1fr_auto] gap-2 place-items-center'>
            <div className='grid grid-cols-2 w-full h-10 gap-2'>
              <ToggleAnimationsButton />
              <ToggleSoundsButton />
            </div>
            <div>{title}</div>
            <div className='grid grid-cols-2 w-full h-10 gap-2'>
              <ChangeSlideButton change='previous' disabled={!hasPrevious} />
              <ChangeSlideButton change='next' disabled={!hasNext} />
            </div>
          </div>
        ))
        .orNull()}
    </div>
  )
}

function ChangeSlideButton(props: { change: 'next' | 'previous'; disabled: boolean }) {
  const { change, disabled } = props
  const changeSlide = useAtomSet(ApiClient.mutation('slide', 'changeSlide'))

  return (
    <button
      className='bg-blue-600 w-full h-10 blue-300 disabled:bg-blue-950 disabled:text-blue-500'
      onClick={() => changeSlide({ payload: { change } })}
      disabled={disabled}
    >
      {change === 'next' ? 'Next' : 'Previous'}
    </button>
  )
}

const animationStateAtom = ApiClient.mutation('slide', 'setAnimations')

function ToggleAnimationsButton() {
  const setAnimation = useAtomSet(animationStateAtom)
  const animationState = useAtomValue(
    animationStateAtom,
    flow(
      AsyncResult.map(Struct.get('flag')),
      AsyncResult.getOrElse(() => true),
    ),
  )

  const toggleAnimations = () => setAnimation({ payload: { flag: !animationState } })

  return (
    <button className='bg-blue-600 w-full h-10 blue-300' onClick={toggleAnimations}>
      Animations
    </button>
  )
}

const soundStateAtom = ApiClient.mutation('slide', 'setSounds')

function ToggleSoundsButton() {
  const setSound = useAtomSet(soundStateAtom)
  const soundState = useAtomValue(
    soundStateAtom,
    flow(
      AsyncResult.map(Struct.get('flag')),
      AsyncResult.getOrElse(() => true),
    ),
  )

  const toggleSound = () => setSound({ payload: { flag: !soundState } })

  return (
    <button className='bg-blue-600 w-full h-10 blue-300 ' onClick={toggleSound}>
      Sounds
    </button>
  )
}

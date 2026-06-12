import { useAtom, useAtomSet, useAtomValue } from '@effect/atom-react'
import { AsyncResult } from 'effect/unstable/reactivity'

import './index.css'
import { ApiClient } from './client'

export function App() {
  const currentSlide = useAtomValue(ApiClient.query('slide', 'currentSlide', {}))

  return (
    <div className='h-dvh w-full '>
      {AsyncResult.builder(currentSlide)
        .onWaiting(() => <div className='h-full w-full animate-pulse bg-gray-200' />)
        .onSuccess(({ title }) => (
          <div className='grid w-full h-full grid-cols-[auto_1fr_auto] gap-2 place-items-center'>
            <ChangeSlideButton change='previous' />
            <div>{title}</div>
            <ChangeSlideButton change='next' />
          </div>
        ))
        .orNull()}
    </div>
  )
}

function ChangeSlideButton({ change }: { change: 'next' | 'previous' }) {
  const [changeSlideResponse, changeSlide] = useAtom(ApiClient.mutation('slide', 'changeSlide'))
  if (changeSlideResponse._tag === 'Failure') {
    console.log(changeSlideResponse.cause)
  }

  return (
    <button className='bg-red-300 w-[100px] h-full blue-300' onClick={() => changeSlide({ payload: { change } })}>
      {change === 'next' ? 'Next' : 'Previous'}
    </button>
  )
}

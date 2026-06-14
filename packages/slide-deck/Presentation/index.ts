import { Graph } from 'effect'

import type { Slide } from './Types'

const createAndAddEdge = (
  mutable: Graph.MutableDirectedGraph<Slide, undefined>,
  parent: Graph.NodeIndex,
  childData: Slide,
) => {
  const child = Graph.addNode(mutable, childData)
  Graph.addEdge(mutable, parent, child, undefined)
  return child
}

export const slides = Graph.directed<Slide, undefined>((mutable) => {
  const mainNode = Graph.addNode(mutable, {
    title: 'The power of Effect',
    actions: [],
    undoActions: [],
  })

  const howEffectWorks = createHowEffectWorksNode(mutable)

  Graph.addEdge(mutable, mainNode, howEffectWorks, undefined)
})

function createHowEffectWorksNode(mutable: Graph.MutableDirectedGraph<Slide, undefined>) {
  const node = Graph.addNode(mutable, {
    title: 'How Effect works - Thunks',
    actions: [],
    undoActions: [],
  })

  const addSlide = (slide: Slide) => createAndAddEdge(mutable, node, slide)

  addSlide({
    title: `Before I dive into Effect, I want to quickly refresh everyone's understanding of thunks`,
    actions: [],
    undoActions: [],
  })

  addSlide({
    title: `It is not just a loud sound, its simply the name of a function that takes no arguments and returns a value.`,
    actions: [
      { _tag: 'OpenNewFile', fileName: 'scratch.ts' },
      { _tag: 'VimInsertText', text: `type Thunk<T> = () => T` },
    ],
    undoActions: [
      { _tag: 'Type', text: 'dd:wq\n' },
      { _tag: 'Type', text: 'nvim\n' },
    ],
  })

  addSlide({
    title: `We've simply trapped some result behind a function, so that we can control when it is calculated. This is the core of Effect, and we will see how it works in a moment`,
    actions: [],
    undoActions: [],
  })

  addSlide({
    title: `Firstly, we usually write code in this simple manner. Here we have a random number which is the result of calling Math.random()`,
    actions: [{ _tag: 'VimInsertText', text: `\n\nconst randomNumber = Math.random()` }],
    undoActions: [
      { _tag: 'Type', text: 'dk' },
      { _tag: 'Type', text: '$' },
    ],
  })

  addSlide({
    title: `And then we might want to log this random number a few times`,
    actions: [
      { _tag: 'VimInsertText', text: "\nconsole.log('randomNumber :', randomNumber)" },
      { _tag: 'VimSaveFile' },
    ],
    undoActions: [
      { _tag: 'Type', text: 'dd' },
      { _tag: 'Type', text: '$' },
    ],
  })

  addSlide({
    title: `And lets also label these logs`,
    actions: [
      { _tag: 'Type', text: 'V' },
      { _tag: 'Type', text: 'ypp' },
      { _tag: 'Type', text: 'f:i3' },
      { _tag: 'Combo', text: 'C-[' },
      { _tag: 'Type', text: 'ki2' },
      { _tag: 'Combo', text: 'C-[' },
      { _tag: 'Type', text: 'ki1' },
      { _tag: 'Combo', text: 'C-[' },
      { _tag: 'VimSaveFile' },
    ],
    undoActions: [{ _tag: 'Type', text: 'xjdj' }],
  })

  return node
}

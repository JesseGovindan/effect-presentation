export type Action =
  | { readonly _tag: 'OpenNewFile'; fileName: string }
  | { readonly _tag: 'VimInsertText'; text: string }
  | { readonly _tag: 'Type'; text: string }
  | { readonly _tag: 'Combo'; text: `${string}-${string}` }
  | { readonly _tag: 'VimSaveFile' }
  | { readonly _tag: 'SplitPane' }

export type Slide = {
  title: string
  notes?: string
  actions: Action[]
  undoActions: Action[]
}

import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { selectTarget, markFor } from './selection.model'
import type { SelectionMark, SelectionTarget } from './selection.model'
interface SelectionContextValue {
  selection: SelectionTarget | null
  select: (target: SelectionTarget) => void
  clear: () => void
  mark: (target: SelectionTarget) => SelectionMark
}
const SelectionContext = createContext<SelectionContextValue | null>(null)
export function SelectionProvider({ children }: { children: ReactNode }) {
  const [selection,setSelection] = useState<SelectionTarget | null>(null)
  return <SelectionContext.Provider value={{selection, select: target => setSelection(current=>selectTarget(current,target)), clear:()=>setSelection(null), mark: target=>markFor(selection,target)}}>{children}</SelectionContext.Provider>
}
export function useSelection() {
  const context = useContext(SelectionContext)
  if (!context) throw new Error('SelectionProvider no disponible')
  return context
}
export function useOptionalSelection() { return useContext(SelectionContext) }

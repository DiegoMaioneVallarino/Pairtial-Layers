import { createContext, useContext, useReducer } from 'react'
import type { ReactNode } from 'react'
import { markFor } from './selection.model'
import type { SelectionMark, SelectionTarget } from './selection.model'
import { initialResume, resumeReducer } from './flowfeel/resume.model'
import type { ResumeState, ResumeAction } from './flowfeel/resume.model'
interface SelectionContextValue {
  selection: SelectionTarget | null
  select: (target: SelectionTarget) => void
  clear: () => void
  mark: (target: SelectionTarget) => SelectionMark
  exploration: ResumeState
  dispatch: (action:ResumeAction)=>void
}
const SelectionContext = createContext<SelectionContextValue | null>(null)
export function SelectionProvider({ children,investigationId }: { children: ReactNode;investigationId:string }) {
  const [exploration,dispatch]=useReducer(resumeReducer,investigationId,initialResume)
  const selection=exploration.context.selection
  return <SelectionContext.Provider value={{selection,select:target=>dispatch({type:'select',target}),clear:()=>dispatch({type:'clear'}),mark:target=>markFor(selection,target),exploration,dispatch}}>{children}</SelectionContext.Provider>
}
export function useSelection() {
  const context = useContext(SelectionContext)
  if (!context) throw new Error('SelectionProvider no disponible')
  return context
}
export function useOptionalSelection() { return useContext(SelectionContext) }

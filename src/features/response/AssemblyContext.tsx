import { createContext, useContext, useState, useCallback } from 'react'
import type { ReactNode } from 'react'
import type { ResponseAssembly } from '../../core/pipeline/responseAssembly'
interface Entry { owner:object; assembly:ResponseAssembly }
interface Channel { entry:Entry|null; publish:(owner:object,assembly:ResponseAssembly)=>void; withdraw:(owner:object)=>void }
const Context=createContext<Channel|null>(null)
export function AssemblyProvider({children}:{children:ReactNode}) {
 const [entry,setEntry]=useState<Entry|null>(null)
 const publish=useCallback((owner:object,assembly:ResponseAssembly)=>setEntry({owner,assembly}),[])
 const withdraw=useCallback((owner:object)=>setEntry(old=>old?.owner===owner?null:old),[])
 return <Context.Provider value={{entry,publish,withdraw}}>{children}</Context.Provider>
}
export function useAssemblyChannel(){const channel=useContext(Context);if(!channel)throw new Error('AssemblyProvider requerido');return channel}

import {validateEventStream} from '../contracts'
import type {RuntimeEvent,Scope} from '../contracts'
const same=(a:unknown,b:unknown):boolean=>JSON.stringify(a)===JSON.stringify(b)
/** Accept only a matching contiguous prefix of the authoritative scheduler journal. */
export class EventJournal {
  private received:RuntimeEvent[]=[]
  constructor(private readonly runId:string,private readonly scope:Scope){}
  get cursor(){return this.received.length}
  events():readonly RuntimeEvent[]{return this.received.slice()}
  accept(raw:unknown,expected:readonly RuntimeEvent[]): 'accepted'|'duplicate' {
    if(typeof raw!=='object'||raw===null||!('sequence' in raw)||!Number.isSafeInteger(raw.sequence)||typeof raw.sequence!=='number'||raw.sequence<1)throw new Error('Evento inválido')
    const seq=raw.sequence, event=expected[seq-1]
    if(!event||event.correlationId!==this.runId||!same(event,raw))throw new Error('Evento no coincide con la fuente local')
    if(seq<=this.cursor){if(!same(this.received[seq-1],event))throw new Error('Prefijo conflictivo');return 'duplicate'}
    if(seq!==this.cursor+1)throw new Error('Hueco de secuencia')
    if(validateEventStream([...this.received,event],this.scope).length)throw new Error('Secuencia inválida')
    this.received.push(event);return 'accepted'
  }
}

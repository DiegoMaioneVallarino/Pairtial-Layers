import type {RuntimeEvent,Scope} from '../contracts'
import {EventJournal} from './eventJournal'
export type RelayStatus='offline'|'connecting'|'connected'|'recovering'|'error'
export interface RelayView {readonly status:RelayStatus;readonly cursor:number;readonly error:string|null}
const base='http://127.0.0.1:4315/events/'
/** Explicit opt-in; serialize publication, retain cursor across reconnect, never run operators. */
export class EventRelayClient {
  private readonly journal:EventJournal
  private expected:readonly RuntimeEvent[]=[]
  private source:EventSource|null=null
  private controller:AbortController|null=null
  private epoch=0
  private active=false
  private busy=false
  private published=0
  private status:RelayStatus='offline'
  private error:string|null=null
  constructor(private readonly runId:string,scope:Scope,private readonly notify:(view:RelayView)=>void){this.journal=new EventJournal(runId,scope)}
  private emit(){this.notify({status:this.status,cursor:this.journal.cursor,error:this.error})}
  update(events:readonly RuntimeEvent[]){this.expected=events;if(this.active)void this.flush()}
  connect(){this.disconnect();this.active=true;this.status='connecting';this.error=null;this.published=0;this.emit();void this.flush()}
  disconnect(){this.active=false;this.epoch++;this.controller?.abort();this.controller=null;this.source?.close();this.source=null;this.busy=false;this.status='offline';this.error=null;this.emit()}
  private fail(message:string){this.disconnect();this.status='error';this.error=message;this.emit()}
  private async flush(){
    if(!this.active||this.busy||!this.expected.length)return
    this.busy=true;const epoch=this.epoch;const valid=()=>this.active&&epoch===this.epoch
    try{
      while(valid()&&this.published<this.expected.length){
        const events=this.expected;const controller=new AbortController();this.controller=controller
        const timeout=setTimeout(()=>controller.abort(),5000)
        try{
          const response=await fetch(base+encodeURIComponent(this.runId),{method:'POST',headers:{'Content-Type':'application/json','X-Silvana-Bridge':'1'},body:JSON.stringify({events}),signal:controller.signal})
          if(!response.ok)throw new Error(`Relay HTTP ${response.status}`)
          const body:unknown=await response.json()
          if(!valid())return
          if(typeof body!=='object'||body===null||!('sequence' in body)||body.sequence!==events.length)throw new Error('Confirmación del relay inválida')
          this.published=events.length
        }finally{clearTimeout(timeout)}
      }
      if(valid()&&!this.source){
        const source=new EventSource(base+encodeURIComponent(this.runId)+'?after='+this.journal.cursor);this.source=source
        source.onopen=()=>{if(valid()){this.status='connected';this.error=null;this.emit()}}
        source.onerror=()=>{if(valid()){this.status=source.readyState===EventSource.CLOSED?'error':'recovering';this.error='Transporte interrumpido; puedes reconectar desde el cursor.';this.emit()}}
        source.addEventListener('runtime',event=>{if(!valid())return;try{const msg=event as MessageEvent<string>;const data:unknown=JSON.parse(msg.data);if(typeof data!=='object'||data===null||!('sequence'in data)||String(data.sequence)!==msg.lastEventId)throw new Error('Cursor SSE inválido');this.journal.accept(data,this.expected);this.emit()}catch(e){this.fail(e instanceof Error?e.message:'Evento inválido')}})
      }
    }catch(e){if(valid())this.fail(e instanceof Error?e.message:'Relay no disponible')}
    finally{if(valid()){this.busy=false;if(this.published<this.expected.length)void this.flush()}}
  }
}

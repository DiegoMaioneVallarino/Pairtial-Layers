import {bankVersion,findTask,configurations,dimensions} from './taskBank'
import type {Configuration,Dimension} from './taskBank'
import type {StoragePort,Load} from '../persistence/persistence'
export type Scores=Record<Dimension,number>
export interface Capture {id:string;taskId:string;configuration:Configuration;product:string;model:string|null;prompt:string;response:string;context:string|null;tools:string|null;sources:string|null;observedAt:string|null;capturedAt:string;durationMs:number|null;costUsd:number|null;inputTokens:number|null;outputTokens:number|null;budget:string|null;review:{scores:Scores;notes:string}|null}
export interface ExperimentBook {schemaVersion:1;bankVersion:typeof bankVersion;captures:Capture[]}
const key='pairtial.layers.experiments.v1', MAX=1_000_000
const object=(v:unknown):v is Record<string,unknown>=>typeof v==='object'&&v!==null&&!Array.isArray(v)
const nonempty=(v:unknown,max:number):v is string=>typeof v==='string'&&v.trim().length>0&&v.length<=max
const optional=(v:unknown,max:number)=>v===null||nonempty(v,max)
const number=(v:unknown,integer=false)=>v===null||typeof v==='number'&&Number.isFinite(v)&&v>=0&&(!integer||Number.isSafeInteger(v))
const date=(v:unknown)=>typeof v==='string'&&v.length<=40&&Number.isFinite(Date.parse(v))
export const emptyBook=():ExperimentBook=>({schemaVersion:1,bankVersion,captures:[]})
export function decodeBook(v:unknown):ExperimentBook {
  if(!object(v)||v.schemaVersion!==1||v.bankVersion!==bankVersion||!Array.isArray(v.captures)||v.captures.length>200)throw Error('Registro experimental incompatible')
  const ids=new Set<string>()
  for(const c of v.captures){
    if(!object(c)||!nonempty(c.id,100)||ids.has(c.id)||typeof c.taskId!=='string'||!findTask(c.taskId)||typeof c.configuration!=='string'||!Object.prototype.hasOwnProperty.call(configurations,c.configuration)||!nonempty(c.product,200)||!optional(c.model,200)||!nonempty(c.prompt,16000)||c.prompt!==findTask(c.taskId)?.prompt||!nonempty(c.response,40000)||!optional(c.context,8000)||!optional(c.tools,2000)||!optional(c.sources,8000)||!optional(c.budget,2000)||!(c.observedAt===null||date(c.observedAt))||!date(c.capturedAt)||!number(c.durationMs,true)||!number(c.costUsd)||!number(c.inputTokens,true)||!number(c.outputTokens,true))throw Error('Captura experimental inválida')
    if(c.review!==null&&(!object(c.review)||!object(c.review.scores)||Object.keys(c.review.scores).length!==dimensions.length||!dimensions.every(k=>{const n=(c.review as {scores:Record<string,unknown>}).scores[k];return typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<=4})||!nonempty(c.review.notes,4000)))throw Error('Evaluación inválida')
    ids.add(c.id)
  }
  return v as unknown as ExperimentBook
}
export function appendCapture(book:ExperimentBook,capture:Capture):ExperimentBook{return decodeBook({...book,captures:[...book.captures,capture]})}
export function reviewCapture(book:ExperimentBook,id:string,scores:Scores,notes:string):ExperimentBook{if(!book.captures.some(c=>c.id===id))throw Error('Captura inexistente');return decodeBook({...book,captures:book.captures.map(c=>c.id===id?{...c,review:{scores,notes}}:c)})}
export function loadBook(store:StoragePort):Load<ExperimentBook>{try{const raw=store.getItem(key);if(raw===null)return {status:'empty',raw:null};if(raw.length>MAX)throw Error('Registro demasiado grande');return {status:'ok',raw,value:decodeBook(JSON.parse(raw))}}catch(e){return {status:'error',message:e instanceof Error?e.message:'No se pudo leer'}}}
export function saveBook(store:StoragePort,book:ExperimentBook,expected:string|null):Load<ExperimentBook>{try{const raw=JSON.stringify(book);if(raw.length>MAX)throw Error('Registro supera límite local');const value=decodeBook(JSON.parse(raw));if(store.getItem(key)!==expected)throw Error('Registro modificado; recarga antes de guardar');store.setItem(key,raw);return {status:'ok',raw,value}}catch(e){return {status:'error',message:e instanceof Error?e.message:'No se pudo guardar'}}}
export const meanScore=(c:Capture)=>c.review?dimensions.reduce((sum,k)=>sum+c.review!.scores[k],0)/dimensions.length:null
export function compareCaptures(a:Capture,b:Capture){if(a.id===b.id||a.taskId!==b.taskId||a.prompt!==b.prompt)throw Error('Comparación requiere dos capturas de la misma tarea');const fields=['product','model','context','tools','budget'] as const;return {conditions:fields.map(field=>({field,status:a[field]===null||b[field]===null?'unknown':a[field]===b[field]?'declared-match':'different'})),scoreDelta:meanScore(a)===null||meanScore(b)===null?null:meanScore(b)!-meanScore(a)!,costDelta:a.costUsd===null||b.costUsd===null?null:b.costUsd-a.costUsd,durationDelta:a.durationMs===null||b.durationMs===null?null:b.durationMs-a.durationMs}}

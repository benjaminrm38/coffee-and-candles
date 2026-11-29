import { describe, expect, it, beforeEach } from 'vitest'
import { localStore as store } from '../src/data/localStore.js'
import { parseDiaryJson, planImport } from '../src/lib/importBooks.js'
function mem(){const m=new Map();Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}})}
const archivo = JSON.stringify({profile:{},books:[{id:'x',title:'Rayuela',authors:['Julio Cortázar'],startedAt:'2026-01-02',createdAt:'2026-01-01T10:00:00.000Z'}],entries:[{bookId:'x',body:'Cita',createdAt:'2026-01-05T08:00:00.000Z'}]})
describe('importación end-to-end en localStore', () => {
  let uid
  beforeEach(async()=>{mem();await store.auth.signIn('ana@correo.com');uid=(await store.auth.getSession()).user.id})
  it('importa dos veces el mismo archivo sin duplicar y conserva fechas', async()=>{
    const r1 = await store.importPlan(uid, planImport(parseDiaryJson(archivo), await store.books.list(uid)))
    const r2 = await store.importPlan(uid, planImport(parseDiaryJson(archivo), await store.books.list(uid)))
    expect(r1.libros).toBe(1); expect(r2.libros).toBe(0); expect(r2.omitidos).toBe(1)
    const libros = await store.books.list(uid)
    expect(libros).toHaveLength(1)
    expect(libros[0].startedAt).toBe('2026-01-02')
    expect(libros[0].createdAt).toBe('2026-01-01T10:00:00.000Z')
    const ents = await store.entries.listAll(uid)
    expect(ents).toHaveLength(2)
    expect(ents.every(e => e.bookId === libros[0].id)).toBe(true)
  })
})

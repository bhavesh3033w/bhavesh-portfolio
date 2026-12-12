import {ChangeEvent,FormEvent,useCallback,useEffect,useState} from 'react';import {api} from '../api'
const inp='w-full bg-graphite border border-white/15 rounded-lg px-3 min-h-11 py-2'
async function shrink(file:File):Promise<Blob>{if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw new Error('Use a PNG, JPEG or WebP image')
 try{const bmp=await createImageBitmap(file),sc=Math.min(1,1600/bmp.width),c=document.createElement('canvas');c.width=Math.round(bmp.width*sc);c.height=Math.round(bmp.height*sc);c.getContext('2d')!.drawImage(bmp,0,0,c.width,c.height)
  const b=await new Promise<Blob|null>(r=>c.toBlob(r,'image/webp',.85));if(b&&b.size<file.size)return b}catch{};return file}
export function ImageField({label,value,onChange}:{label:string;value:string;onChange:(v:string)=>void}){const [s,setS]=useState('')
 async function pick(e:ChangeEvent<HTMLInputElement>){const f=e.target.files?.[0];if(!f)return;setS('Uploading…')
  try{const b=await shrink(f);const r=await fetch('/api/admin/upload',{method:'POST',credentials:'same-origin',headers:{'Content-Type':b.type},body:b});const j=await r.json();if(!r.ok)throw new Error(j.error);onChange(j.url);setS('Uploaded')}catch(x){setS((x as Error).message)}e.target.value=''}
 return <div><label>{label} (upload PNG/JPEG/WebP ≤ 2 MB, or paste an https URL)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={pick} className={inp}/></label>
  <input aria-label={`${label} URL`} className={inp+' mt-2'} value={value} onChange={e=>onChange(e.target.value)} placeholder="/api/files/… or https://…"/>{s&&<p role="status" className="text-sm text-peach">{s}</p>}
  {value&&<img src={value} alt="Preview" className="mt-2 h-24 rounded border border-white/10" onError={e=>{e.currentTarget.style.display='none'}} onLoad={e=>{e.currentTarget.style.display=''}}/>}</div>}
export interface Fld{k:string;label:string;type?:'text'|'textarea'|'number'|'check'|'select'|'image';options?:string[];req?:boolean}
type R=Record<string,unknown>
export function ContentAdmin({name,fields,titleKey,label}:{name:string;fields:Fld[];titleKey:string;label:string}){
 const [list,setList]=useState<R[]>([]),[f,setF]=useState<R>({}),[id,setId]=useState(''),[st,setSt]=useState({k:'idle',m:''})
 const load=useCallback(()=>{api<{items:R[]}>(`/api/admin/content/${name}`).then(r=>setList(r.items)).catch(e=>setSt({k:'err',m:e.message}))},[name]);useEffect(load,[load])
 const body=(src:R)=>Object.fromEntries(fields.map(x=>[x.k,x.type==='number'?(src[x.k]===''||src[x.k]==null?undefined:Number(src[x.k])):x.type==='check'?!!src[x.k]:src[x.k]??(x.type==='select'?x.options![0]:'')]))
 async function save(e:FormEvent){e.preventDefault();if(st.k==='saving')return;setSt({k:'saving',m:''})
  try{await api(id?`/api/admin/content/${name}/${id}`:`/api/admin/content/${name}`,{method:id?'PUT':'POST',body:body(f)});setSt({k:'ok',m:'Saved.'});setF({});setId('');load()}catch(x){setSt({k:'err',m:(x as Error).message})}}
 const toggle=async(it:R)=>{try{await api(`/api/admin/content/${name}/${it.id}`,{method:'PUT',body:body({...it,published:!it.published})});load()}catch(x){setSt({k:'err',m:(x as Error).message})}}
 const del=async(it:R)=>{if(!confirm(`Delete "${it[titleKey]}" permanently?`))return;await api(`/api/admin/content/${name}/${it.id}`,{method:'DELETE'});load()}
 return <div><ul className="grid gap-2">{!list.length&&<li className="text-silver">Nothing yet.</li>}{list.map(it=><li key={String(it.id)} className="p-3 rounded-xl bg-graphite flex flex-wrap gap-2 items-center justify-between"><span><b>{String(it[titleKey])}</b> <span className="text-xs text-silver">{it.published?'published':'draft'}</span></span>
  <span className="flex gap-2 text-sm"><button className="btn" onClick={()=>{setF(it);setId(String(it.id))}}>Edit</button><button className="btn" onClick={()=>toggle(it)}>{it.published?'Unpublish':'Publish'}</button><button className="btn" onClick={()=>del(it)}>Delete</button></span></li>)}</ul>
  <form onSubmit={save} className="grid gap-3 mt-8"><h2 className="font-serif text-xl text-rose">{id?'Edit':'Add'} {label}</h2>
   {fields.map(x=>x.type==='image'?<ImageField key={x.k} label={x.label} value={String(f[x.k]??'')} onChange={v=>setF({...f,[x.k]:v})}/>:x.type==='check'?<label key={x.k} className="flex gap-2 items-center"><input type="checkbox" checked={!!f[x.k]} onChange={e=>setF({...f,[x.k]:e.target.checked})}/>{x.label}</label>
    :<label key={x.k}>{x.label}{x.req?' *':''}{x.type==='textarea'?<textarea rows={4} required={x.req} className={inp} value={String(f[x.k]??'')} onChange={e=>setF({...f,[x.k]:e.target.value})}/>
     :x.type==='select'?<select className={inp} value={String(f[x.k]??x.options![0])} onChange={e=>setF({...f,[x.k]:e.target.value})}>{x.options!.map(o=><option key={o}>{o}</option>)}</select>
     :<input type={x.type==='number'?'number':'text'} required={x.req} className={inp} value={String(f[x.k]??'')} onChange={e=>setF({...f,[x.k]:e.target.value})}/>}</label>)}
   <div className="flex gap-3"><button className="btn p" disabled={st.k==='saving'}>{st.k==='saving'?'Saving…':'Save'}</button>{id&&<button type="button" className="btn" onClick={()=>{setF({});setId('')}}>Cancel</button>}</div>
   {st.m&&<p role="status" className={st.k==='ok'?'text-peach':'text-rose'}>{st.m}</p>}</form></div>}
export function ResumeAdmin(){const [s,setS]=useState('');const [has,setHas]=useState<boolean|null>(null)
 const check=useCallback(()=>{fetch('/api/resume',{method:'HEAD'}).then(r=>setHas(r.ok)).catch(()=>setHas(false))},[]);useEffect(check,[check])
 async function up(e:ChangeEvent<HTMLInputElement>){const f=e.target.files?.[0];if(!f)return;if(f.type!=='application/pdf'||f.size>5*1024*1024){setS('Choose a PDF up to 5 MB');return};setS('Uploading…')
  try{const r=await fetch('/api/admin/resume',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/pdf'},body:f});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Upload failed');setS('Resume replaced.');check()}catch(x){setS((x as Error).message)}e.target.value=''}
 return <div className="grid gap-3"><p>Current resume: {has===null?'checking…':has?<a className="underline" href="/api/resume" target="_blank" rel="noreferrer">view PDF</a>:'none uploaded yet'}</p>
  <label>Replace resume (PDF ≤ 5 MB)<input type="file" accept="application/pdf" onChange={up} className={inp}/></label>{s&&<p role="status" className="text-peach">{s}</p>}</div>}

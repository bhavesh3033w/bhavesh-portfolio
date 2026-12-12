import {useEffect,useState} from 'react';import {projects as staticProjects,type Project} from './data/site'
export async function api<T>(url:string,o:{method?:string;body?:unknown}={}):Promise<T>{
 const r=await fetch(url,{method:o.method||'GET',credentials:'same-origin',headers:o.body?{'Content-Type':'application/json'}:undefined,body:o.body?JSON.stringify(o.body):undefined})
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error((j as {error?:string}).error||`Request failed (${r.status})`);return j as T}
export const track=(type:string,ref?:string)=>{fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type,ref})}).catch(()=>{})}
// Uses the database when the API is reachable; falls back to static data in src/data/site.ts otherwise.
export function useContent<T>(name:string,fallback:T[]){const [d,setD]=useState<T[]>(fallback);useEffect(()=>{api<{items:T[]}>(`/api/content/${name}`).then(r=>setD(r.items)).catch(()=>{})},[name]);return d}
export function setMeta(title:string,desc:string){document.title=title;document.querySelector('meta[name="description"]')?.setAttribute('content',desc)}
export function useTheme(){const [t,setT]=useState<'dark'|'light'>(()=>document.documentElement.dataset.theme==='light'?'light':'dark')
 const toggle=()=>{const n=t==='dark'?'light':'dark';if(n==='light')document.documentElement.dataset.theme='light';else delete document.documentElement.dataset.theme;try{localStorage.setItem('bm-theme',n)}catch{};setT(n)};return {t,toggle}}
export function useProjects(){const [d,setD]=useState<{projects:Project[];live:boolean}>({projects:staticProjects,live:false})
 useEffect(()=>{api<{projects:Project[]}>('/api/projects').then(r=>setD({projects:r.projects,live:true})).catch(()=>{})},[]);return d}

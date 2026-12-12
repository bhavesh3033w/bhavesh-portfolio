import {FormEvent,useCallback,useEffect,useState} from 'react';import {Link} from 'react-router-dom';import {api} from '../api';import {ContentAdmin,ImageField,ResumeAdmin} from '../components/AdminParts';import type {Project} from '../data/site'
type CS={problem:string;solution:string;contribution:string;architecture:string;challenges:string;features:string}
type F={id?:string;imageCaption:string;title:string;description:string;tech:string[];live:string;category:string;github:string;image:string;featured:boolean;published:boolean;cs:CS}
const blank:F={imageCaption:'',title:'',description:'',tech:[],live:'',category:'',github:'',image:'',featured:false,published:true,cs:{problem:'',solution:'',contribution:'',architecture:'',challenges:'',features:''}}
type AP=Project&{id:string;published:boolean;featured:boolean;caseStudy:Record<string,unknown>}
const inp='w-full bg-graphite border border-white/15 rounded-lg px-3 min-h-11 py-2'
export default function Admin(){
 const [me,setMe]=useState<string|null|undefined>(undefined),[tab,setTab]=useState<string>('projects'),[err,setErr]=useState('')
 useEffect(()=>{api<{email:string}>('/api/auth/me').then(r=>setMe(r.email)).catch(()=>setMe(null))},[])
 async function login(e:FormEvent<HTMLFormElement>){e.preventDefault();setErr('');const d=Object.fromEntries(new FormData(e.currentTarget))
  try{const r=await api<{email:string}>('/api/auth/login',{method:'POST',body:d});setMe(r.email)}catch(x){setErr((x as Error).message)}}
 if(me===undefined)return <main className="pt-28 px-5">Checking session…</main>
 if(!me)return <main className="pt-28 px-5 max-w-sm mx-auto"><h1 className="h2 mb-6">Admin</h1>
  <form onSubmit={login} className="grid gap-3"><label>Email<input name="email" type="email" required className={inp} autoComplete="username"/></label>
   <label>Password<input name="password" type="password" required className={inp} autoComplete="current-password"/></label>
   <button className="btn p justify-center">Sign in</button>{err&&<p role="alert" className="text-rose">{err}</p>}</form><Link to="/" className="inline-block mt-6 text-silver">← Portfolio</Link></main>
 return <main className="pt-24 px-5 pb-16 max-w-5xl mx-auto"><div className="flex flex-wrap justify-between gap-3 items-center"><h1 className="h2">Dashboard</h1>
  <div className="flex gap-2 items-center text-sm text-silver">{me}<button className="btn" onClick={async()=>{await api('/api/auth/logout',{method:'POST',body:{}});setMe(null)}}>Log out</button></div></div>
  <div className="flex gap-2 my-6 flex-wrap" role="tablist">{(['projects','journey','skills','blog','testimonials','resume','messages','analytics'] as const).map(t=><button key={t} role="tab" aria-selected={tab===t} onClick={()=>setTab(t)} className={`btn ${tab===t?'p':''}`}>{t}</button>)}</div>
  {tab==='projects'&&<ProjectsAdmin/>}
  {tab==='journey'&&<ContentAdmin name="timeline" label="journey entry" titleKey="title" fields={[{k:'kind',label:'Kind',type:'select',options:['education','certification','achievement','milestone']},{k:'title',label:'Title',req:true},{k:'subtitle',label:'Subtitle'},{k:'date',label:'Date text'},{k:'details',label:'Details',type:'textarea'},{k:'link',label:'Credential URL (only if real)'},{k:'order',label:'Order (number)',type:'number'},{k:'published',label:'Published',type:'check'}]}/>}
  {tab==='skills'&&<ContentAdmin name="skills" label="skill" titleKey="name" fields={[{k:'name',label:'Name',req:true},{k:'description',label:'Description',type:'textarea'},{k:'group',label:'Group'},{k:'order',label:'Order (number)',type:'number'},{k:'published',label:'Published',type:'check'}]}/>}
  {tab==='blog'&&<ContentAdmin name="posts" label="post" titleKey="title" fields={[{k:'title',label:'Title',req:true},{k:'summary',label:'Summary',type:'textarea',req:true},{k:'body',label:'Body (blank line = new paragraph)',type:'textarea',req:true},{k:'cover',label:'Cover image',type:'image'},{k:'published',label:'Published',type:'check'}]}/>}
  {tab==='testimonials'&&<ContentAdmin name="testimonials" label="testimonial" titleKey="author" fields={[{k:'author',label:'Author',req:true},{k:'role',label:'Role / company'},{k:'quote',label:'Quote (real, with permission)',type:'textarea',req:true},{k:'consent',label:'I have permission to publish this',type:'check'},{k:'order',label:'Order (number)',type:'number'},{k:'published',label:'Published',type:'check'}]}/>}
  {tab==='resume'&&<ResumeAdmin/>}{tab==='messages'&&<Messages/>}{tab==='analytics'&&<Analytics/>}
  </main>}
function ProjectsAdmin(){
 const [list,setList]=useState<AP[]>([]),[f,setF]=useState<F>(blank),[tag,setTag]=useState(''),[st,setSt]=useState<{k:'idle'|'saving'|'ok'|'err';m:string}>({k:'idle',m:''})
 const load=useCallback(()=>{api<{projects:AP[]}>('/api/admin/content/projects').then(r=>setList(r.projects)).catch(e=>setSt({k:'err',m:e.message}))},[]);useEffect(load,[load])
 const addTag=()=>{const t=tag.trim().replace(/,$/,'');if(t&&!f.tech.includes(t))setF({...f,tech:[...f.tech,t]});setTag('')}
 const edit=(p:AP)=>{const c=p.caseStudy as Record<string,string&string[]>;setF({id:p.id,imageCaption:p.imageCaption||'',title:p.title,description:p.description,tech:p.tech,live:p.live||'',category:p.category||'',github:p.github||'',image:p.image||'',featured:p.featured,published:p.published,
  cs:{problem:c.problem||'',solution:c.solution||'',contribution:c.contribution||'',architecture:c.architecture||'',challenges:c.challenges||'',features:(c.features||[]).join('\n')}});window.scrollTo({top:document.body.scrollHeight,behavior:'smooth'})}
 async function save(e:FormEvent){e.preventDefault();if(st.k==='saving')return;setSt({k:'saving',m:''})
  const body={title:f.title,description:f.description,tech:f.tech,live:f.live,category:f.category||undefined,github:f.github,image:f.image,imageCaption:f.imageCaption,featured:f.featured,published:f.published,
   caseStudy:{...Object.fromEntries(Object.entries(f.cs).filter(([k])=>k!=='features')),features:f.cs.features.split('\n').map(s=>s.trim()).filter(Boolean)}}
  try{await api(f.id?`/api/admin/content/projects/${f.id}`:'/api/admin/content/projects',{method:f.id?'PUT':'POST',body});setSt({k:'ok',m:'Saved. Live on the public site after refresh.'});setF(blank);load()}catch(x){setSt({k:'err',m:(x as Error).message})}}
 const patch=async(p:AP,ch:Partial<AP>)=>{try{await api(`/api/admin/content/projects/${p.id}`,{method:'PUT',body:{...p,...ch,category:p.category||undefined}});load()}catch(x){setSt({k:'err',m:(x as Error).message})}}
 const del=async(p:AP)=>{if(!confirm(`Delete "${p.title}" permanently?`))return;await api(`/api/admin/content/projects/${p.id}`,{method:'DELETE'});load()}
 return <div><ul className="grid gap-3">{list.map(p=><li key={p.id} className="p-4 rounded-xl bg-graphite flex flex-wrap gap-3 items-center justify-between">
  <div><b>{p.title}</b> <span className="text-xs text-silver">{p.published?'published':'draft'}{p.featured?' · featured':''}</span></div>
  <div className="flex gap-2 flex-wrap text-sm"><button className="btn" onClick={()=>edit(p)}>Edit</button><button className="btn" onClick={()=>patch(p,{published:!p.published})}>{p.published?'Unpublish':'Publish'}</button>
   <button className="btn" onClick={()=>patch(p,{featured:!p.featured})}>{p.featured?'Unfeature':'Feature'}</button><button className="btn" onClick={()=>del(p)}>Delete</button></div></li>)}</ul>
  <form onSubmit={save} className="grid gap-3 mt-10"><h2 className="font-serif text-2xl text-rose">{f.id?'Edit project':'Add project'}</h2>
   <label>Project name *<input required maxLength={100} className={inp} value={f.title} onChange={e=>setF({...f,title:e.target.value})}/></label>
   <label>Short description *<textarea required maxLength={400} rows={3} className={inp} value={f.description} onChange={e=>setF({...f,description:e.target.value})}/></label>
   <div><label htmlFor="tg">Technologies * (Enter or comma to add)</label><input id="tg" className={inp} value={tag} onChange={e=>setTag(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'||e.key===','){e.preventDefault();addTag()}}} onBlur={addTag}/>
    <div className="flex flex-wrap gap-2 mt-2">{f.tech.map(t=><button type="button" key={t} aria-label={`Remove ${t}`} className="px-3 py-1 rounded-full border border-white/20 text-xs" onClick={()=>setF({...f,tech:f.tech.filter(x=>x!==t)})}>{t} ✕</button>)}</div></div>
   <label>Live demo URL *<input required type="url" className={inp} value={f.live} onChange={e=>setF({...f,live:e.target.value})}/></label>
   <label>Category<input className={inp} value={f.category} onChange={e=>setF({...f,category:e.target.value})}/></label>
   <label>GitHub URL (only if real)<input type="url" className={inp} value={f.github} onChange={e=>setF({...f,github:e.target.value})}/></label>
   <ImageField label="Cover image" value={f.image} onChange={v=>setF({...f,image:v})}/>
   <label>Image caption (e.g. “Concept illustration — not a screenshot”)<input className={inp} maxLength={200} value={f.imageCaption} onChange={e=>setF({...f,imageCaption:e.target.value})}/></label>
   {(['problem','solution','contribution','architecture','challenges','features'] as const).map(k=><label key={k} className="capitalize">{k}{k==='features'?' (one per line)':''}<textarea rows={3} className={inp} value={f.cs[k]} onChange={e=>setF({...f,cs:{...f.cs,[k]:e.target.value}})}/></label>)}
   <label className="flex gap-2 items-center"><input type="checkbox" checked={f.featured} onChange={e=>setF({...f,featured:e.target.checked})}/>Featured</label>
   <label className="flex gap-2 items-center"><input type="checkbox" checked={f.published} onChange={e=>setF({...f,published:e.target.checked})}/>Published</label>
   <div className="flex gap-3"><button className="btn p" disabled={st.k==='saving'||!f.tech.length}>{st.k==='saving'?'Saving…':'Save project'}</button>{f.id&&<button type="button" className="btn" onClick={()=>setF(blank)}>Cancel edit</button>}</div>
   {st.m&&<p role="status" className={st.k==='ok'?'text-peach':'text-rose'}>{st.m}</p>}</form></div>}
interface M{emailStatus?:string;id:string;name:string;email:string;type:string;message:string;createdAt:string}
function Messages(){const [m,setM]=useState<M[]>([]);const load=useCallback(()=>{api<{messages:M[]}>('/api/admin/messages').then(r=>setM(r.messages)).catch(()=>{})},[]);useEffect(load,[load])
 return <ul className="grid gap-3">{!m.length&&<li className="text-silver">No messages yet.</li>}{m.map(x=><li key={x.id} className="p-4 rounded-xl bg-graphite break-words"><p><b>{x.name}</b> · <a className="underline" href={`mailto:${x.email}`}>{x.email}</a> · {x.type} · email: {x.emailStatus||'n/a'}</p><p className="text-xs text-silver">{new Date(x.createdAt).toLocaleString()}</p><p className="mt-2 whitespace-pre-wrap">{x.message}</p>
  <button className="btn mt-3" onClick={async()=>{if(confirm('Delete message?')){await api(`/api/admin/messages/${x.id}`,{method:'DELETE'});load()}}}>Delete</button></li>)}</ul>}
interface A{days:number;totals:Record<string,number>;series:Record<string,number|string>[];topProjects:{ref:string;views:number}[]}
const KEYS=['project_view','blog_view','resume_view','resume_download','contact']
function Analytics(){const [days,setDays]=useState(30);const [a,setA]=useState<A|null>(null);const [e,setE]=useState('')
 useEffect(()=>{setA(null);api<A>(`/api/admin/analytics?days=${days}`).then(setA).catch(x=>setE(x.message))},[days])
 if(e)return <p role="alert" className="text-rose">{e}</p>
 const tot=(d:Record<string,number|string>)=>KEYS.reduce((n,k)=>n+(Number(d[k])||0),0),max=Math.max(1,...(a?.series||[]).map(tot))
 return <div className="grid gap-5"><label className="text-sm">Range <select value={days} onChange={x=>setDays(Number(x.target.value))} className={inp+' !w-auto'}>{[7,30,90,365].map(d=><option key={d} value={d}>{d} days</option>)}</select></label>
  <p className="text-silver text-sm">Event counts recorded by this site (type, project slug and UTC day only; no IPs or user agents). Not visitor counts.</p>
  {!a?<p>Loading…</p>:<><ul className="grid grid-cols-2 sm:grid-cols-5 gap-3">{KEYS.map(k=><li key={k} className="p-4 rounded-xl bg-graphite"><p className="text-xs text-silver">{k.replace('_',' ')}</p><p className="font-serif text-3xl">{a.totals[k]||0}</p></li>)}</ul>
  <div role="img" aria-label={`Events per day over the last ${days} days`} className="flex items-end gap-px h-32 overflow-x-auto">{a.series.map(d=><div key={String(d.day)} title={`${d.day}: ${tot(d)} events`} className="flex-1 min-w-[3px] bg-rose/80 rounded-t" style={{height:`${(tot(d)/max)*100}%`,minHeight:tot(d)?2:0}}/>)}</div>
  <h2 className="font-serif text-xl">Project views</h2>{a.topProjects.length?<table className="text-left w-full"><thead className="text-silver text-sm"><tr><th>Project</th><th>Views</th></tr></thead><tbody>{a.topProjects.map(p=><tr key={p.ref}><td>{p.ref}</td><td>{p.views}</td></tr>)}</tbody></table>:<p className="text-silver">No project views recorded in this range.</p>}</>}</div>}

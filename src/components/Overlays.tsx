import {useEffect,useRef,useState} from 'react';import {useNavigate} from 'react-router-dom';import {profile,skills} from '../data/site';import {useProjects} from '../api';import {useGo} from './Navbar'
const typing=(t:EventTarget|null)=>t instanceof HTMLElement&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable)
export function useShortcuts(setPal:(f:(v:boolean)=>boolean)=>void,setTerm:(f:(v:boolean)=>boolean)=>void){
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setPal(v=>!v)}
  else if(e.key==='`'&&!typing(e.target)){e.preventDefault();setTerm(v=>!v)}};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[setPal,setTerm])}
export function CommandPalette({close,replay}:{close:()=>void;replay:()=>void}){
 const go=useGo(),nav=useNavigate(),[q,setQ]=useState(''),[i,setI]=useState(0),ref=useRef<HTMLInputElement>(null)
 useEffect(()=>ref.current?.focus(),[])
 const a:[string,()=>void][]=[['Go to Home',()=>go('home')],['Open About',()=>go('about')],['View Projects',()=>go('projects')],['Explore Skills',()=>go('skills')],['View Education',()=>go('education')],['Open Resume',()=>nav('/resume')],['Read Blog',()=>go('blog')],['Contact Bhavesh',()=>go('contact')],['Replay Intro',replay]]
 const f=a.filter(([n])=>n.toLowerCase().includes(q.toLowerCase())),run=(j:number)=>{f[j]?.[1]();close()}
 return <div className="fixed inset-0 z-[65] bg-black/70 grid place-items-start justify-items-center pt-[15vh] px-4" onClick={close}>
  <div role="dialog" aria-label="Command palette" className="w-full max-w-lg bg-graphite rounded-xl border border-white/10" onClick={e=>e.stopPropagation()}
   onKeyDown={e=>{if(e.key==='Escape')close();if(e.key==='ArrowDown'){e.preventDefault();setI(v=>Math.min(v+1,f.length-1))}if(e.key==='ArrowUp'){e.preventDefault();setI(v=>Math.max(v-1,0))}if(e.key==='Enter')run(i)}}>
   <input ref={ref} value={q} onChange={e=>{setQ(e.target.value);setI(0)}} placeholder="Type a command…" aria-label="Search commands" className="w-full bg-transparent p-4 outline-none border-b border-white/10"/>
   <ul>{f.map(([n],j)=><li key={n}><button onClick={()=>run(j)} className={`w-full text-left px-4 min-h-11 ${j===i?'bg-rose text-obsidian':''}`}>{n}</button></li>)}{!f.length&&<li className="p-4 text-silver">No match</li>}</ul></div></div>}
export function DeveloperTerminal({close,replay}:{close:()=>void;replay:()=>void}){
 const {projects}=useProjects();const go=useGo(),nav=useNavigate(),[log,setLog]=useState<string[]>(['Type "help" for commands.']),[v,setV]=useState(''),ref=useRef<HTMLInputElement>(null)
 useEffect(()=>ref.current?.focus(),[])
 const run=(c:string)=>{const cmd=c.trim().toLowerCase();let out:string
  switch(cmd){case 'help':out='help about projects skills resume contact replay clear exit';break
   case 'about':out=profile.about;go('about');break
   case 'projects':out=projects.map(p=>p.title).join(', ');go('projects');break
   case 'skills':out=skills.join(', ');go('skills');break
   case 'resume':out='Opening resume…';nav('/resume');break
   case 'contact':out=`${profile.email} · ${profile.phone}`;go('contact');break
   case 'replay':out='Replaying intro…';replay();break
   case 'clear':setLog([]);return
   case 'exit':close();return
   case '':return
   default:out=`Command not found: ${cmd}. Try "help".`}
  setLog(l=>[...l,`$ ${c}`,out]);if(['resume','replay'].includes(cmd))close()}
 return <div className="fixed inset-x-3 bottom-3 sm:left-auto sm:w-[28rem] z-[65] bg-obsidian border border-rose/40 rounded-xl font-mono text-sm" role="dialog" aria-label="Developer terminal"
  onKeyDown={e=>e.key==='Escape'&&close()}>
  <div className="flex justify-between p-2 border-b border-white/10"><span className="text-rose">bhavesh@portfolio</span><button onClick={close} aria-label="Close terminal" className="px-2">✕</button></div>
  <div className="p-3 max-h-60 overflow-y-auto" aria-live="polite">{log.map((l,i)=><p key={i} className="whitespace-pre-wrap break-words text-silver">{l}</p>)}</div>
  <form onSubmit={e=>{e.preventDefault();run(v);setV('')}} className="flex p-3 border-t border-white/10"><span className="text-rose mr-2">$</span>
   <input ref={ref} value={v} onChange={e=>setV(e.target.value)} aria-label="Terminal command" className="flex-1 bg-transparent outline-none" autoCapitalize="off" autoComplete="off"/></form></div>}

import {useEffect,useState} from 'react';import {Link,useLocation,useNavigate} from 'react-router-dom';import {Menu,X,Terminal,RotateCcw,Sun,Moon} from 'lucide-react';import {useTheme} from '../api'
import {sections} from '../data/site';import {scrollToId} from '../utils'
export function useGo(){const nav=useNavigate(),loc=useLocation();return (id:string)=>{if(loc.pathname!=='/'){nav('/');setTimeout(()=>scrollToId(id),150)}else scrollToId(id)}}
export default function Navbar({replay,openTerm}:{replay:()=>void;openTerm:()=>void}){
 const [open,setOpen]=useState(false);const go=useGo();const {t,toggle}=useTheme()
 const Th=<button onClick={toggle} aria-label={t==='dark'?'Switch to light theme':'Switch to dark theme'} className="min-w-11 min-h-11 grid place-items-center">{t==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button>
 useEffect(()=>{const k=(e:KeyboardEvent)=>e.key==='Escape'&&setOpen(false);addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[])
 const l=(id:string)=>{setOpen(false);go(id)}
 return <header className="fixed top-0 inset-x-0 z-40 bg-obsidian/70 backdrop-blur" style={{paddingTop:'env(safe-area-inset-top)'}}>
  <nav className="max-w-7xl mx-auto flex items-center justify-between px-5 h-16" aria-label="Main">
   <Link to="/" className="font-serif text-xl text-rose" aria-label="Home">BM</Link>
   <ul className="hidden lg:flex gap-6 items-center text-sm">
    {sections.map(([id,n])=><li key={id}><button onClick={()=>l(id)} className="hover:text-rose">{n}</button></li>)}
    <li><Link to="/resume" className="hover:text-rose">Resume</Link></li>
    <li><button onClick={replay} className="text-silver hover:text-rose inline-flex gap-1 items-center"><RotateCcw size={14}/>Replay Intro</button></li>
    <li>{Th}</li><li><button onClick={openTerm} aria-label="Open terminal"><Terminal size={18}/></button></li>
    <li><button onClick={()=>l('contact')} className="btn p">Let's Talk</button></li></ul>
   <div className="lg:hidden flex">{Th}<button className="min-w-11 min-h-11 grid place-items-center" aria-expanded={open} aria-label="Menu" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div>
  </nav>
  {open&&<div className="lg:hidden fixed inset-0 top-16 bg-obsidian p-6 flex flex-col gap-2 text-2xl font-serif overflow-y-auto">
   {sections.map(([id,n])=><button key={id} className="text-left min-h-11" onClick={()=>l(id)}>{n}</button>)}
   <Link to="/resume" onClick={()=>setOpen(false)} className="min-h-11">Resume</Link>
   <button className="text-left min-h-11 text-silver text-lg" onClick={()=>{setOpen(false);replay()}}>Replay Intro</button></div>}
 </header>}

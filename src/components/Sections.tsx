import {useState} from 'react';import {Link} from 'react-router-dom';import {motion} from 'framer-motion'
import {ArrowUpRight,Copy,Check,Mail,Phone,Github,Linkedin,MapPin} from 'lucide-react'
import {profile,skills,skillInfo,education,certs,achievement} from '../data/site';import {useGo} from './Navbar';import {useContent,useProjects} from '../api';import ContactForm from './ContactForm'
const rev={initial:{opacity:0,y:30},whileInView:{opacity:1,y:0},viewport:{once:true,margin:'-60px'},transition:{duration:.7}}
export function Mountains(){return <svg className="absolute bottom-0 w-full h-[55%]" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice" aria-hidden>
 <polygon style={{fill:"rgb(var(--c-mocha))"}} opacity=".35" points="0,400 0,220 200,120 380,230 560,90 760,240 960,130 1200,250 1200,400"/>
 <polygon style={{fill:"rgb(var(--c-graphite))"}} opacity=".8" points="0,400 0,280 160,200 340,290 540,180 740,300 940,210 1200,300 1200,400"/>
 <polygon style={{fill:"rgb(var(--c-obsidian))"}} points="0,400 0,340 220,290 420,350 640,280 860,350 1050,300 1200,350 1200,400"/></svg>}
export function Hero(){const go=useGo();const {projects}=useProjects();const [p,setP]=useState({x:0,y:0})
 return <section id="home" onPointerMove={e=>setP({x:e.clientX/innerWidth-.5,y:e.clientY/innerHeight-.5})} className="relative min-h-screen flex items-center overflow-hidden pt-24 pb-16 px-5">
  <div className="absolute inset-0" style={{background:'radial-gradient(ellipse at 70% 30%,rgba(215,160,165,.25),transparent 60%)'}}/>
  <div className="absolute inset-0" style={{transform:`translate(${p.x*-20}px,${p.y*-10}px)`,transition:'transform .3s'}}><Mountains/></div>
  <div className="relative max-w-7xl mx-auto w-full">
   <p className="text-peach tracking-widest text-xs sm:text-sm mb-4">{profile.role.toUpperCase()}</p>
   <h1 className="h1">Bhavesh<br/><span className="text-rose">Malviya</span></h1>
   <p className="font-serif text-xl sm:text-3xl mt-6 max-w-2xl">Building Digital Experiences That Feel Different.</p>
   <p className="text-silver mt-3 max-w-xl">I build responsive, full-stack web applications with thoughtful interfaces, reliable backend systems, and practical functionality.</p>
   <div className="flex flex-wrap gap-3 mt-8"><button className="btn p" onClick={()=>go('projects')}>Explore My Work</button><Link className="btn" to="/resume">View My Resume</Link><button className="btn" onClick={()=>go('contact')}>Get In Touch</button></div>
   <p className="mt-8 text-sm text-silver flex flex-wrap gap-x-5 gap-y-1"><span><MapPin size={14} className="inline"/> {profile.location}</span><span>Open to relevant opportunities</span><span>{projects.length} projects · B.Tech IT 2027</span></p>
  </div></section>}
export function About(){return <section id="about" className="px-5 py-24 max-w-7xl mx-auto grid md:grid-cols-2 gap-10">
  <motion.h2 {...rev} className="h2">Turning Ideas Into Real Experiences.</motion.h2>
  <motion.div {...rev}><p className="text-lg text-silver leading-relaxed">{profile.about}</p><p className="mt-4 text-peach"><MapPin size={14} className="inline"/> {profile.location}</p></motion.div></section>}
export function Projects(){const {projects}=useProjects();const [q,setQ]=useState('');const [tech,setTech]=useState('');const [cat,setCat]=useState('');const cats=[...new Set(projects.map(p=>p.category||'').filter(Boolean))];const all=[...new Set(projects.flatMap(p=>p.tech))].sort()
 const shown=projects.filter(p=>(p.title+p.description).toLowerCase().includes(q.toLowerCase())&&(!tech||p.tech.includes(tech))&&(!cat||p.category===cat))
 return <section id="projects" className="px-5 py-24 max-w-7xl mx-auto">
  <motion.h2 {...rev} className="h2 mb-6">Building Real-World Solutions.</motion.h2>
  <div className="flex flex-wrap gap-3 mb-8"><input aria-label="Search projects" placeholder="Search projects" value={q} onChange={e=>setQ(e.target.value)} className="bg-graphite border border-white/15 rounded-lg px-4 min-h-11 flex-1 min-w-[10rem]"/>
   <select aria-label="Filter by technology" value={tech} onChange={e=>setTech(e.target.value)} className="bg-graphite border border-white/15 rounded-lg px-3 min-h-11"><option value="">All technologies</option>{all.map(t=><option key={t}>{t}</option>)}</select>
   <select aria-label="Filter by category" value={cat} onChange={e=>setCat(e.target.value)} className="bg-graphite border border-white/15 rounded-lg px-3 min-h-11"><option value="">All categories</option>{cats.map(t=><option key={t}>{t}</option>)}</select></div>
  {!shown.length&&<p className="text-silver">No projects match your search.</p>}
  <div className="grid md:grid-cols-2 gap-6">{shown.map(p=><motion.article key={p.slug} {...rev} whileHover={{y:-6}} className="rounded-2xl bg-graphite border border-white/10 overflow-hidden group">
   <div className="aspect-video grid place-items-center relative" style={{background:'linear-gradient(135deg,#5A403B,#151519)'}}>
    {p.image?<><img src={p.image} alt={`${p.title} — ${p.imageCaption||'project image'}`} width={1280} height={720} loading="lazy" onError={e=>{e.currentTarget.style.display='none'}} className="w-full h-full object-cover transition duration-700 group-hover:scale-105"/>{p.imageCaption&&<span className="absolute bottom-2 left-2 text-[10px] px-2 py-1 rounded bg-black/60 text-white">{p.imageCaption}</span>}</>:<span className="font-serif text-5xl text-ivory/80 group-hover:text-rose transition">{p.title}</span>}</div>
   <div className="p-6"><p className="text-peach text-xs tracking-widest uppercase">{p.category}</p><h3 className="font-serif text-3xl mt-1">{p.title}</h3>
    <p className="text-silver mt-3">{p.description}</p>
    <ul className="flex flex-wrap gap-2 mt-4 text-xs">{p.tech.map(t=><li key={t} className="px-3 py-1 rounded-full border border-white/15">{t}</li>)}</ul>
    <div className="flex flex-wrap gap-3 mt-5">{p.live&&<a className="btn p" href={p.live} target="_blank" rel="noreferrer">Live Demo <ArrowUpRight size={16}/></a>}
     {p.github&&<a className="btn" href={p.github} target="_blank" rel="noreferrer">GitHub</a>}<Link className="btn" to={`/projects/${p.slug}`}>Case Study</Link></div></div></motion.article>)}</div></section>}
interface Sk{name:string;description?:string}
const fbSkills:Sk[]=skills.map(name=>({name,description:skillInfo[name]}))
export function Skills(){const {projects}=useProjects();const list=useContent<Sk>('skills',fbSkills);const [sel,setSel]=useState('');const cur=list.find(s=>s.name===sel)??list[3]??list[0]
 if(!cur)return null
 return <section id="skills" className="px-5 py-24 max-w-7xl mx-auto"><motion.h2 {...rev} className="h2 mb-8">Skills Universe</motion.h2>
  <div className="flex flex-wrap gap-3">{list.map(s=><button key={s.name} aria-pressed={cur.name===s.name} onClick={()=>setSel(s.name)} className={`min-h-11 px-5 rounded-full border transition ${cur.name===s.name?'bg-rose text-obsidian border-rose shadow-[0_0_24px_rgb(var(--c-rose))]':'border-white/20 hover:border-rose'}`}>{s.name}</button>)}</div>
  <div className="mt-8 p-6 rounded-2xl bg-graphite" aria-live="polite"><h3 className="font-serif text-2xl">{cur.name}</h3><p className="text-silver mt-1">{cur.description||'Part of my working toolkit.'}</p>
   <p className="text-sm text-peach mt-3">Used in: {projects.filter(p=>p.tech.some(t=>t.toLowerCase().includes(cur.name.split('.')[0].toLowerCase()))).map(p=>p.title).join(', ')||'—'}</p></div></section>}
export function Contact(){const [ok,setOk]=useState(false)
 const copy=async()=>{try{await navigator.clipboard.writeText(profile.email);setOk(true);setTimeout(()=>setOk(false),2000)}catch{alert('Copy failed — '+profile.email)}}
 return <section id="contact" className="px-5 py-24 max-w-5xl mx-auto"><motion.h2 {...rev} className="h2">Let's Build Something Great Together.</motion.h2>
  <p className="text-silver mt-4 max-w-xl">I'm open to discussing interesting projects, development opportunities, and ideas for useful digital products.</p>
  <ul className="mt-8 grid sm:grid-cols-2 gap-3 break-words">
   <li><a className="btn w-full" href={`mailto:${profile.email}`}><Mail size={16}/>{profile.email}</a></li>
   <li><button className="btn w-full" onClick={copy}>{ok?<Check size={16}/>:<Copy size={16}/>}{ok?'Copied!':'Copy email'}</button></li>
   <li><a className="btn w-full" href={`tel:${profile.phoneHref}`}><Phone size={16}/>{profile.phone}</a></li>
   <li><a className="btn w-full" href={profile.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16}/>LinkedIn</a></li>
   <li><a className="btn w-full" href={profile.github} target="_blank" rel="noreferrer"><Github size={16}/>GitHub</a></li></ul><ContactForm/></section>}
export function Footer({replay}:{replay:()=>void}){return <footer className="relative overflow-hidden border-t border-white/10 mt-10 px-5 pt-16 pb-10 text-center">
  <div className="absolute inset-x-0 bottom-0 h-40 opacity-60"><Mountains/></div>
  <div className="relative"><p className="font-serif text-4xl text-rose">BM</p><p className="mt-2">Bhavesh Malviya · MERN Stack Developer</p>
   <p className="font-serif text-2xl mt-6">Let's make something worth remembering.</p>
   <div className="flex flex-wrap gap-4 justify-center mt-6 text-sm"><Link to="/resume">View Resume</Link><a href={profile.github}>GitHub</a><a href={profile.linkedin}>LinkedIn</a><a href={`mailto:${profile.email}`}>Email</a><button onClick={replay}>Replay Intro</button></div>
   <p className="text-silver text-xs mt-8">© {new Date().getFullYear()} Bhavesh Malviya</p></div></footer>}

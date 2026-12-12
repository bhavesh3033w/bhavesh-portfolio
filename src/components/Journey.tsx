import {useState} from 'react';import {Link} from 'react-router-dom';import {AnimatePresence,motion} from 'framer-motion';import {useContent} from '../api';import {education,certs,achievement} from '../data/site'
const rev={initial:{opacity:0,y:30},whileInView:{opacity:1,y:0},viewport:{once:true,margin:'-60px'},transition:{duration:.6}}
interface T{kind:string;title:string;subtitle?:string;date?:string;details?:string;link?:string}
const fb:T[]=[{kind:'education',title:education.degree,subtitle:`${education.school} · ${education.uni}`,date:education.when},...certs.map(title=>({kind:'certification',title})),{kind:'achievement',title:achievement}]
const KINDS=['all','education','certification','achievement','milestone']
export function Journey(){const items=useContent<T>('timeline',fb);const [k,setK]=useState('all');const [open,setOpen]=useState<number|null>(null)
 const shown=items.filter(i=>k==='all'||i.kind===k)
 return <section id="education" className="px-5 py-24 max-w-4xl mx-auto"><motion.h2 {...rev} className="h2 mb-6">Developer Journey</motion.h2>
  <div className="flex flex-wrap gap-2 mb-8" role="group" aria-label="Filter journey">{KINDS.map(x=><button key={x} aria-pressed={k===x} onClick={()=>{setK(x);setOpen(null)}} className={`min-h-11 px-4 rounded-full border capitalize text-sm ${k===x?'bg-rose text-obsidian border-rose':'border-white/20'}`}>{x}</button>)}</div>
  <ol className="border-l border-rose/50 ml-2 space-y-6">{shown.map((t,i)=>{const more=!!(t.subtitle||t.details||t.link||t.date),o=open===i
   return <motion.li key={t.title+i} {...rev} className="pl-6 relative"><span className={`absolute -left-[5px] top-3 w-2.5 h-2.5 rounded-full bg-rose ${o?'shadow-[0_0_14px_rgb(var(--c-rose))] scale-150':''} transition`}/>
    <button disabled={!more} aria-expanded={more?o:undefined} onClick={()=>setOpen(o?null:i)} className="text-left w-full min-h-11 disabled:cursor-default"><p className="text-peach text-xs tracking-widest uppercase">{t.kind}{t.date?` · ${t.date}`:''}</p><p className="font-serif text-xl">{t.title}</p></button>
    <AnimatePresence initial={false}>{o&&<motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} className="overflow-hidden text-silver text-sm">
     <div className="pt-2 space-y-2">{t.subtitle&&<p>{t.subtitle}</p>}{t.details&&<p className="whitespace-pre-wrap">{t.details}</p>}{t.link&&<a className="underline text-rose" href={t.link} target="_blank" rel="noreferrer">View credential</a>}</div></motion.div>}</AnimatePresence></motion.li>})}
   {!shown.length&&<li className="pl-6 text-silver">Nothing in this category yet.</li>}</ol></section>}
interface Post{slug:string;title:string;summary:string;createdAt:string}
export function BlogList(){const posts=useContent<Post>('posts',[]);if(!posts.length)return null
 return <section id="blog" className="px-5 py-24 max-w-5xl mx-auto"><motion.h2 {...rev} className="h2 mb-8">Build Log</motion.h2>
  <ul className="grid md:grid-cols-2 gap-4">{posts.map(p=><li key={p.slug}><Link to={`/blog/${p.slug}`} className="block p-6 rounded-2xl bg-graphite border border-white/10 hover:border-rose transition h-full"><p className="text-xs text-peach">{new Date(p.createdAt).toLocaleDateString()}</p><h3 className="font-serif text-2xl mt-1">{p.title}</h3><p className="text-silver mt-2">{p.summary}</p></Link></li>)}</ul></section>}
interface Te{author:string;role?:string;quote:string}
export function Testimonials(){const t=useContent<Te>('testimonials',[]);if(!t.length)return null
 return <section id="testimonials" className="px-5 py-24 max-w-5xl mx-auto"><motion.h2 {...rev} className="h2 mb-8">Kind Words</motion.h2>
  <ul className="grid md:grid-cols-2 gap-4">{t.map(x=><li key={x.author+x.quote} className="p-6 rounded-2xl bg-graphite"><blockquote className="font-serif text-lg">“{x.quote}”</blockquote><p className="mt-3 text-sm text-silver">— {x.author}{x.role?`, ${x.role}`:''}</p></li>)}</ul></section>}

import {useEffect} from 'react';import type {ReactNode} from 'react';import {Link,useParams} from 'react-router-dom';import {track,useProjects} from '../api'
const TBD=<span className="text-silver italic">To be provided by Bhavesh.</span>
const S=({t,children}:{t:string;children:ReactNode})=><section className="mt-8"><h2 className="font-serif text-2xl text-rose">{t}</h2><div className="mt-2 text-silver whitespace-pre-wrap">{children}</div></section>
const List=({a}:{a?:string[]})=>a&&a.length?<ul className="list-disc pl-5">{a.map(g=><li key={g}>{g}</li>)}</ul>:TBD
export default function ProjectDetails(){const {slug}=useParams();const {projects}=useProjects();const p=projects.find(x=>x.slug===slug)
 useEffect(()=>{if(p)track('project_view',p.slug)},[p?.slug]) // eslint-disable-line
 if(!p)return <main className="pt-28 px-5 max-w-3xl mx-auto"><p>Project not found.</p><Link className="underline" to="/">Back</Link></main>
 const c=p.caseStudy;document.title=`${p.title} — Bhavesh Malviya`
 return <main className="pt-24 px-5 pb-16 max-w-3xl mx-auto"><Link to="/#projects" className="text-silver hover:text-rose inline-block min-h-11">← Back to projects</Link>
  <p className="text-peach text-xs tracking-widest uppercase mt-4">{p.category}</p><h1 className="h2">{p.title}</h1>
  {p.image&&<figure className="mt-6"><img src={p.image} alt={`${p.title} — ${p.imageCaption||'project image'}`} width={1280} height={720} className="w-full h-auto rounded-xl border border-white/10" onError={e=>{e.currentTarget.style.display='none'}}/>{p.imageCaption&&<figcaption className="text-xs text-silver mt-2">{p.imageCaption}</figcaption>}</figure>}
  <S t="Overview">{p.description}</S><S t="Problem">{c.problem||TBD}</S><S t="Solution">{c.solution||TBD}</S>
  <S t="My contribution">{c.contribution||TBD}</S><S t="Key features"><List a={c.features}/></S>
  <S t="Technology">{p.tech.join(' · ')}</S><S t="Architecture & technical decisions">{c.architecture||TBD}</S><S t="Challenges & learnings">{c.challenges||TBD}</S>
  <div className="flex gap-3 mt-8 flex-wrap">{p.live&&<a className="btn p" href={p.live} target="_blank" rel="noreferrer">Live Demo</a>}{p.github&&<a className="btn" href={p.github} target="_blank" rel="noreferrer">Source</a>}</div></main>}

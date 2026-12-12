import {useEffect,useState} from 'react';import {Link} from 'react-router-dom';import {Download,ExternalLink,ArrowLeft} from 'lucide-react';import {RESUME_PATH} from '../data/site';import {track} from '../api'
export default function Resume(){const [st,setSt]=useState<'load'|'ok'|'missing'>('load')
 useEffect(()=>{track('resume_view')},[]);useEffect(()=>{fetch(RESUME_PATH).then(r=>setSt(r.ok&&(r.headers.get('content-type')||'').includes('pdf')?'ok':'missing')).catch(()=>setSt('missing'))},[])
 return <main className="pt-24 px-5 pb-16 max-w-5xl mx-auto"><Link to="/" className="inline-flex gap-1 items-center text-silver hover:text-rose min-h-11"><ArrowLeft size={16}/>Back to portfolio</Link>
  <h1 className="h2 my-4">Resume</h1>
  {st==='ok'&&<><div className="flex flex-wrap gap-3 mb-4"><a className="btn p" href={RESUME_PATH+'?download=1'} download onClick={()=>track('resume_download')}><Download size={16}/>Download PDF</a><button className="btn" onClick={()=>window.print()}>Print</button><a className="btn" href={RESUME_PATH} target="_blank" rel="noreferrer"><ExternalLink size={16}/>Open PDF</a></div>
   <object data={RESUME_PATH} type="application/pdf" className="w-full h-[75vh] rounded-xl bg-graphite" aria-label="Resume PDF"><p className="p-6">Your browser can't preview PDFs. <a className="underline" href={RESUME_PATH}>Download the resume</a>.</p></object></>}
  {st==='missing'&&<div className="p-8 rounded-2xl bg-graphite border border-rose/30"><p className="font-serif text-2xl">Resume file not added yet.</p><p className="text-silver mt-2">Sign in at <code>/admin</code> and upload it under Resume (or place it at <code>public/resume/Bhavesh-Malviya-Resume.pdf</code> before building).</p></div>}
  {st==='load'&&<p className="text-silver">Loading…</p>}</main>}

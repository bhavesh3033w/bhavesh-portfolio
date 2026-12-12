import {useEffect,useState} from 'react';import {Link,useParams} from 'react-router-dom';import {api,setMeta,track} from '../api'
interface Post{title:string;summary:string;body:string;cover?:string;createdAt:string}
export default function BlogPost(){const {slug}=useParams();const [p,setP]=useState<Post|null|undefined>(undefined)
 useEffect(()=>{setP(undefined);api<{post:Post}>(`/api/posts/${slug}`).then(r=>{setP(r.post);setMeta(`${r.post.title} — Bhavesh Malviya`,r.post.summary);track('blog_view',slug)}).catch(()=>setP(null))},[slug])
 return <main className="pt-24 px-5 pb-16 max-w-3xl mx-auto"><Link to="/#blog" className="text-silver hover:text-rose inline-block min-h-11">← Back to build log</Link>
  {p===undefined&&<p className="text-silver">Loading…</p>}{p===null&&<p>Post not found.</p>}
  {p&&<article><p className="text-xs text-peach mt-4">{new Date(p.createdAt).toLocaleDateString()}</p><h1 className="h2 mb-4">{p.title}</h1>
   {p.cover&&<img src={p.cover} alt="" className="w-full h-auto rounded-xl mb-6" loading="lazy"/>}
   {p.body.split(/\n{2,}/).map((para,i)=><p key={i} className="text-silver leading-relaxed mb-4 whitespace-pre-wrap">{para}</p>)}</article>}</main>}

import {FormEvent,useState} from 'react';import {api} from '../api'
export default function ContactForm(){
 const [s,setS]=useState<'idle'|'sending'|'ok'|'err'>('idle'),[msg,setMsg]=useState(''),[err,setErr]=useState<Record<string,string>>({})
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(s==='sending')return;const f=e.currentTarget;const d=Object.fromEntries(new FormData(f)) as Record<string,string>
  const er:Record<string,string>={};if(!d.name?.trim())er.name='Name is required';if(!/^\S+@\S+\.\S+$/.test(d.email||''))er.email='Enter a valid email';if((d.message||'').trim().length<10)er.message='At least 10 characters'
  setErr(er);if(Object.keys(er).length)return;setS('sending')
  try{const r=await api<{message:string}>('/api/contact',{method:'POST',body:d});setS('ok');setMsg(r.message);f.reset()}catch(x){setS('err');setMsg((x as Error).message||'Could not send')}}
 const i='w-full bg-graphite border border-white/15 rounded-lg px-4 min-h-11 py-2 focus:border-rose'
 return <form onSubmit={submit} noValidate className="mt-10 grid gap-4 max-w-2xl" aria-label="Contact form">
  <div><label htmlFor="cn">Name</label><input id="cn" name="name" className={i} autoComplete="name" aria-invalid={!!err.name}/>{err.name&&<p role="alert" className="text-rose text-sm">{err.name}</p>}</div>
  <div><label htmlFor="ce">Email</label><input id="ce" name="email" type="email" className={i} autoComplete="email" aria-invalid={!!err.email}/>{err.email&&<p role="alert" className="text-rose text-sm">{err.email}</p>}</div>
  <div><label htmlFor="ct">Inquiry type</label><select id="ct" name="type" className={i}>{['Job opportunity','Project','Collaboration','Other'].map(o=><option key={o}>{o}</option>)}</select></div>
  <div><label htmlFor="cm">Message</label><textarea id="cm" name="message" rows={5} className={i} aria-invalid={!!err.message}/>{err.message&&<p role="alert" className="text-rose text-sm">{err.message}</p>}</div>
  <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden"/>
  <button className="btn p justify-center" disabled={s==='sending'}>{s==='sending'?'Sending…':'Send message'}</button>
  {s!=='idle'&&s!=='sending'&&<p role="status" className={s==='ok'?'text-peach':'text-rose'}>{msg}</p>}</form>}

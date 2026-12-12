import './env.js'
import express from 'express';import helmet from 'helmet';import cookieParser from 'cookie-parser';import jwt from 'jsonwebtoken';import bcrypt from 'bcryptjs'
import rateLimit from 'express-rate-limit';import {z} from 'zod';import path from 'path';import fs from 'fs';import crypto from 'crypto'
import {init,col} from './repo.js';import {seed} from './seed.js';import {sniff,IMG_TYPES} from './files.js';import {sendContactMail} from './mailer.js'
const SECRET=process.env.JWT_SECRET,PORT=process.env.PORT||4000,PROD=process.env.NODE_ENV==='production',COOKIE=PROD?'__Host-token':'token'
if(!SECRET||SECRET.length<32){console.error('Set JWT_SECRET (32+ chars)');process.exit(1)}
await init();await seed(col)
const app=express();app.set('trust proxy',1);app.disable('x-powered-by')
app.use(helmet({contentSecurityPolicy:{directives:{...helmet.contentSecurityPolicy.getDefaultDirectives(),'img-src':["'self'",'data:','https:'],'object-src':["'self'"],'frame-src':["'self'"],'upgrade-insecure-requests':null}}}))
app.use(express.json({limit:'100kb'}));app.use(cookieParser())
// CSRF: SameSite=Strict cookie PLUS mandatory same-origin Origin header on every mutation
app.use('/api',(req,res,next)=>{
    if(!['GET','HEAD'].includes(req.method)){
      let ok=false;
      try {
        const origin = new URL(req.headers.origin || '');
        const host = origin.host;
  
        ok = host === req.headers.host ||
          (!PROD && ['localhost:5173','127.0.0.1:5173'].includes(host));
      } catch {}
  
      if(!ok) return bad(res,'Bad origin',403);
    }
    next();
  });
app.use('/api',rateLimit({windowMs:60e3,max:240,standardHeaders:true,legacyHeaders:false}))
app.use(['/api/admin','/api/auth'],(req,res,next)=>{res.set('Cache-Control','no-store');next()})
function bad(res,m,c=400){return res.status(c).json({error:m})}
const wrap=f=>(req,res,next)=>Promise.resolve(f(req,res,next)).catch(next)
const uid=()=>crypto.randomUUID(),iso=()=>new Date().toISOString(),clean=o=>JSON.parse(JSON.stringify(o)),fp=h=>crypto.createHash('sha256').update(h).digest('hex').slice(0,16)
const slugify=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'item'
// ---- validation
const str=(n,m=1)=>z.string().trim().min(m).max(n),txt=n=>z.string().max(n).optional()
const url=z.string().url().max(500).refine(u=>/^https?:\/\//.test(u),'URL must start with http(s)'),opt=s=>z.union([s,z.literal('')]).optional()
const img=opt(z.union([url,z.string().regex(/^\/(api\/files\/[0-9a-f-]{36}|images\/[\w./-]+)$/,'Invalid image path')]))
const S={
 projects:{slug:'title',schema:z.object({title:str(100),description:str(400),tech:z.array(str(40)).min(1).max(20),live:url,category:txt(100),github:opt(url),image:img,imageCaption:txt(200),featured:z.boolean().default(false),published:z.boolean().default(true),order:z.number().int().optional(),
  caseStudy:z.object({problem:txt(3000),solution:txt(3000),contribution:txt(3000),architecture:txt(3000),challenges:txt(3000),features:z.array(z.string().max(200)).max(30).optional()}).default({})})},
 skills:{schema:z.object({name:str(60),description:txt(300),group:txt(60),order:z.number().int().optional(),published:z.boolean().default(true)})},
 timeline:{schema:z.object({kind:z.enum(['education','certification','achievement','milestone']),title:str(200),subtitle:txt(300),date:txt(60),details:txt(2000),link:opt(url),order:z.number().int().optional(),published:z.boolean().default(true)})},
 posts:{slug:'title',schema:z.object({title:str(150),summary:str(300),body:str(20000),cover:img,published:z.boolean().default(false)})},
 testimonials:{schema:z.object({author:str(100),role:txt(150),quote:str(600),consent:z.boolean().default(false),order:z.number().int().optional(),published:z.boolean().default(false)}).refine(t=>!t.published||t.consent,{message:'Confirm you have permission before publishing',path:['consent']})}}
const byOrder=(a,b)=>((a.order??1e9)-(b.order??1e9))||a.createdAt.localeCompare(b.createdAt)
async function uniqueSlug(n,title){const base=slugify(title),used=new Set((await col(n).list()).map(x=>x.slug));let s=base,i=2;while(used.has(s))s=`${base}-${i++}`;return s}
const put=async(n,id,doc)=>(await col(n).get(id))?col(n).update(id,doc):col(n).insert({id,...doc})
// ---- auth
const loginLimit=rateLimit({windowMs:15*60e3,max:10,message:{error:'Too many attempts. Try later.'}})
const auth=wrap(async(req,res,next)=>{let ok=false;try{const t=jwt.verify(req.cookies[COOKIE]||'',SECRET,{algorithms:['HS256']});const a=await col('meta').get('admin');ok=!!a&&t.email===a.email&&t.fp===fp(a.hash)}catch{}
 if(!ok)return bad(res,'Not authenticated',401);next()})
app.post('/api/auth/login',loginLimit,wrap(async(req,res)=>{const {email,password}=req.body||{},a=await col('meta').get('admin')
 const ok=a&&typeof email==='string'&&typeof password==='string'&&email.toLowerCase()===a.email&&await bcrypt.compare(password,a.hash)
 if(!ok)return bad(res,'Invalid credentials',401)
 res.cookie(COOKIE,jwt.sign({email:a.email,fp:fp(a.hash)},SECRET,{algorithm:'HS256',expiresIn:'8h'}),{httpOnly:true,sameSite:'strict',secure:PROD,path:'/',maxAge:8*3600e3});res.json({email:a.email})}))
app.post('/api/auth/logout',(req,res)=>{res.clearCookie(COOKIE,{path:'/',httpOnly:true,sameSite:'strict',secure:PROD});res.json({ok:true})})
app.get('/api/auth/me',auth,wrap(async(req,res)=>res.json({email:(await col('meta').get('admin')).email})))
app.get('/api/health',(req,res)=>res.json({ok:true}))
// ---- public content
app.get('/api/projects',wrap(async(req,res)=>{const l=(await col('projects').list({published:true})).sort((a,b)=>(b.featured-a.featured)||byOrder(a,b));res.json({projects:l})}))
app.get('/api/content/:name',wrap(async(req,res)=>{const n=req.params.name;if(!['skills','timeline','posts','testimonials'].includes(n))return bad(res,'Not found',404)
 let items=(await col(n).list({published:true})).sort(byOrder);if(n==='posts')items=items.map(({body,...r})=>r).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));if(n==='testimonials')items=items.map(({consent,...r})=>r);res.json({items})}))
app.get('/api/posts/:slug',wrap(async(req,res)=>{const p=(await col('posts').list({slug:String(req.params.slug),published:true}))[0];if(!p)return bad(res,'Not found',404);res.json({post:p})}))
// ---- admin CRUD (projects, skills, timeline, posts, testimonials)
const known=(req,res,next)=>S[req.params.name]?next():bad(res,'Not found',404)
app.get('/api/admin/content/:name',auth,known,wrap(async(req,res)=>{const items=(await col(req.params.name).list()).sort(byOrder);res.json(req.params.name==='projects'?{items,projects:items}:{items})}))
app.post('/api/admin/content/:name',auth,known,wrap(async(req,res)=>{const n=req.params.name,c=S[n],d=c.schema.parse(req.body)
 const doc=clean({id:uid(),createdAt:iso(),...d,...(c.slug?{slug:await uniqueSlug(n,d[c.slug])}:{})});await col(n).insert(doc);res.status(201).json({item:doc})}))
app.put('/api/admin/content/:name/:id',auth,known,wrap(async(req,res)=>{const n=req.params.name;if(!await col(n).get(req.params.id))return bad(res,'Not found',404)
 res.json({item:await col(n).update(req.params.id,clean(S[n].schema.parse(req.body)))})}))
app.delete('/api/admin/content/:name/:id',auth,known,wrap(async(req,res)=>{if(!await col(req.params.name).remove(req.params.id))return bad(res,'Not found',404);res.json({ok:true})}))
// ---- uploads (stored in the database as base64; magic-byte validated; images ≤2 MB, resume PDF ≤5 MB)
const store=async(buf,kind,res)=>{const t=sniff(buf);if(!t||t.kind!==kind)return null;const id=uid();await col('files').insert({id,kind,mime:t.mime,size:buf.length,data:buf.toString('base64'),createdAt:iso()});return id}
app.post('/api/admin/upload',auth,express.raw({type:IMG_TYPES,limit:'2mb'}),wrap(async(req,res)=>{if(!Buffer.isBuffer(req.body)||!req.body.length)return bad(res,'Send a PNG, JPEG or WebP image (max 2 MB)',415)
 const t=sniff(req.body);if(!t||t.mime!==String(req.headers['content-type']).split(';')[0])return bad(res,'File content does not match its type',415)
 res.status(201).json({url:`/api/files/${await store(req.body,'image')}`})}))
app.post('/api/admin/resume',auth,express.raw({type:'application/pdf',limit:'5mb'}),wrap(async(req,res)=>{if(!Buffer.isBuffer(req.body)||!req.body.length)return bad(res,'Send a PDF (max 5 MB)',415)
 const id=await store(req.body,'pdf');if(!id)return bad(res,'Not a valid PDF',415);const old=await col('meta').get('resume');await put('meta','resume',{fileId:id,updatedAt:iso()});if(old)await col('files').remove(old.fileId);res.status(201).json({ok:true})}))
app.get('/api/files/:id',wrap(async(req,res)=>{if(!/^[0-9a-f-]{36}$/.test(req.params.id))return bad(res,'Not found',404);const f=await col('files').get(req.params.id);if(!f||f.kind!=='image')return bad(res,'Not found',404)
 res.set({'Content-Type':f.mime,'Cache-Control':'public, max-age=31536000, immutable','Content-Security-Policy':"default-src 'none'; sandbox"});res.send(Buffer.from(f.data,'base64'))}))
app.get('/api/resume',wrap(async(req,res)=>{const name='Bhavesh-Malviya-Resume.pdf',disp=`${req.query.download?'attachment':'inline'}; filename="${name}"`
 const m=await col('meta').get('resume'),f=m&&await col('files').get(m.fileId)
 if(f){res.set({'Content-Type':'application/pdf','Content-Disposition':disp,'Cache-Control':'no-cache'});return res.send(Buffer.from(f.data,'base64'))}
 for(const d of ['dist/resume','public/resume']){const p=path.resolve(d,name);if(fs.existsSync(p)){res.set({'Content-Disposition':disp,'Cache-Control':'no-cache'});return res.sendFile(p)}}
 bad(res,'Resume not uploaded yet',404)}))
// ---- contact: saved first, then emailed if a provider is configured; the response says exactly what happened
const C=z.object({name:str(100),email:z.string().trim().email().max(200),type:z.enum(['Job opportunity','Project','Collaboration','Other']).default('Other'),message:str(2000,10),website:z.string().max(0).optional()})
const contactLimit=rateLimit({windowMs:60*60e3,max:5,message:{error:'Too many messages. Try later.'}})
const track=(type,ref)=>col('events').insert(clean({id:uid(),type,ref,ts:Date.now(),day:iso().slice(0,10),at:new Date()}))
app.post('/api/contact',contactLimit,wrap(async(req,res)=>{if(req.body?.website)return res.json({message:'Thanks!'});const d=C.parse(req.body)
 const rec={id:uid(),name:d.name,email:d.email,type:d.type,message:d.message,createdAt:iso(),emailStatus:'pending'};await col('messages').insert(rec);await track('contact')
 const r=await sendContactMail(d);await col('messages').update(rec.id,{emailStatus:r.sent?'sent':'failed: '+r.reason})
 res.status(201).json({emailed:r.sent,message:r.sent?'Message sent. Thank you!':'Message saved, but the email notification could not be sent. It is stored for Bhavesh to read in his dashboard.'})}))
app.get('/api/admin/messages',auth,wrap(async(req,res)=>res.json({messages:(await col('messages').list()).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))})))
app.delete('/api/admin/messages/:id',auth,wrap(async(req,res)=>{await col('messages').remove(req.params.id);res.json({ok:true})}))
// ---- analytics: event type + slug + UTC day only; no IPs or user agents
const TYPES=['project_view','resume_view','resume_download','blog_view']
app.post('/api/track',rateLimit({windowMs:60e3,max:60}),wrap(async(req,res)=>{const {type,ref}=req.body||{};if(TYPES.includes(type))await track(type,typeof ref==='string'?ref.slice(0,80):undefined);res.json({ok:true})}))
app.get('/api/admin/analytics',auth,wrap(async(req,res)=>{const days=Math.min(Math.max(parseInt(req.query.days)||30,1),365),ev=await col('events').list({ts:{$gte:Date.now()-days*864e5}})
 const by={},totals={},top={};for(const e of ev){totals[e.type]=(totals[e.type]||0)+1;(by[e.day]??={})[e.type]=(by[e.day]?.[e.type]||0)+1;if(e.type==='project_view'&&e.ref)top[e.ref]=(top[e.ref]||0)+1}
 const series=[];for(let i=days-1;i>=0;i--){const d=new Date(Date.now()-i*864e5).toISOString().slice(0,10);series.push({day:d,...(by[d]||{})})}
 res.json({days,totals,series,topProjects:Object.entries(top).map(([ref,views])=>({ref,views})).sort((a,b)=>b.views-a.views).slice(0,10)})}))
app.use('/api',(req,res)=>bad(res,'Not found',404))
app.use((err,req,res,next)=>{if(err instanceof z.ZodError)return bad(res,(err.issues[0].path.join('.')||'input')+': '+err.issues[0].message);if(err.type==='entity.too.large')return bad(res,'File too large',413);if(err.type==='entity.parse.failed')return bad(res,'Bad JSON');console.error(err.message);bad(res,'Server error',500)})
const dist=path.resolve('dist');if(fs.existsSync(dist)){app.use(express.static(dist));app.get('*',(req,res)=>res.sendFile(path.join(dist,'index.html')))}
app.listen(PORT,()=>console.log('Listening on :'+PORT))

import fs from 'fs';import path from 'path'
const match=(d,f)=>Object.entries(f).every(([k,v])=>v!==null&&typeof v==='object'?d[k]>=v.$gte:d[k]===v)
let impl=null
function fileImpl(){const F=path.resolve(process.env.DATA_FILE||'server/data/db.json');let db={};try{db=JSON.parse(fs.readFileSync(F,'utf8'))}catch{}
 const flush=()=>{fs.mkdirSync(path.dirname(F),{recursive:true});fs.writeFileSync(F+'.tmp',JSON.stringify(db));fs.renameSync(F+'.tmp',F)}
 const cl=o=>o===undefined?o:structuredClone(o)
 return n=>{const a=()=>db[n]??=[];return{
  list:async(f={})=>a().filter(d=>match(d,f)).map(cl),
  get:async id=>cl(a().find(d=>d.id===id))??null,
  insert:async o=>{a().push(cl(o));flush();return o},
  update:async(id,p)=>{const d=a().find(x=>x.id===id);if(!d)return null;Object.assign(d,p);flush();return cl(d)},
  remove:async id=>{const i=a().findIndex(x=>x.id===id);if(i<0)return false;a().splice(i,1);flush();return true}}}}
async function mongoImpl(){const {MongoClient}=await import('mongodb')
 const c=new MongoClient(process.env.MONGODB_URI,{serverSelectionTimeoutMS:8000});await c.connect();const d=c.db(process.env.MONGODB_DB||'portfolio');const P={projection:{_id:0}}
 for(const n of ['projects','posts','skills','timeline','testimonials','files','meta','messages','events'])await d.collection(n).createIndex({id:1},{unique:true}).catch(()=>{})
 for(const n of ['projects','posts'])await d.collection(n).createIndex({slug:1},{unique:true}).catch(()=>{})
 await d.collection('events').createIndex({at:1},{expireAfterSeconds:34560000}).catch(()=>{}) // ~400 days
 return n=>{const x=d.collection(n);return{list:f=>x.find(f||{},P).toArray(),get:id=>x.findOne({id},P),insert:async o=>{await x.insertOne({...o});return o},
  update:async(id,p)=>{await x.updateOne({id},{$set:p});return x.findOne({id},P)},remove:async id=>(await x.deleteOne({id})).deletedCount>0}}}
export async function init(){if(process.env.MONGODB_URI)impl=await mongoImpl();else{if(process.env.NODE_ENV==='production')throw new Error('MONGODB_URI is required when NODE_ENV=production');impl=fileImpl()}}
export const col=n=>impl(n)

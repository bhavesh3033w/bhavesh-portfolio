import test from 'node:test';import assert from 'node:assert/strict';import os from 'os';import path from 'path';import fs from 'fs'
const F=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'bm-')),'db.json');process.env.DATA_FILE=F;delete process.env.MONGODB_URI;process.env.NODE_ENV='test'
const {init,col}=await import('../repo.js'),{seed}=await import('../seed.js'),{sendContactMail}=await import('../mailer.js');await init()
test('repo CRUD, $gte filter and persistence',async()=>{const c=col('x');await c.insert({id:'1',a:1,ts:5});await c.insert({id:'2',a:2,ts:10})
 assert.equal((await c.list({ts:{$gte:6}})).length,1);assert.equal((await c.update('1',{a:9})).a,9);assert.equal(await c.get('nope'),null);assert.equal(await c.remove('2'),true);assert.equal(await c.remove('2'),false)
 assert.equal(JSON.parse(fs.readFileSync(F,'utf8')).x.length,1)})
test('seed is idempotent and keeps real project URLs',async()=>{assert.equal(await seed(col),true);assert.equal(await seed(col),false);const p=await col('projects').list()
 assert.deepEqual(p.map(x=>x.live).sort(),['https://nexora-drab-six.vercel.app/','https://sharebite-tau.vercel.app/']);assert.ok(p.every(x=>!x.github))})
test('production without MONGODB_URI refuses to start',async()=>{const {init:i2}=await import('../repo.js?x=1');process.env.NODE_ENV='production';await assert.rejects(i2(),/MONGODB_URI/);process.env.NODE_ENV='test'})
const msg={name:'A',email:'a@b.co',type:'Other',message:'hello world!'}
test('mailer: not configured / ok / provider error / network error',async()=>{delete process.env.RESEND_API_KEY;assert.deepEqual(await sendContactMail(msg),{sent:false,reason:'not_configured'})
 Object.assign(process.env,{RESEND_API_KEY:'k',CONTACT_TO:'t@x.co',CONTACT_FROM:'f@x.co'});const real=globalThis.fetch
 globalThis.fetch=async()=>({ok:true});assert.deepEqual(await sendContactMail(msg),{sent:true})
 globalThis.fetch=async()=>({ok:false,status:500});assert.deepEqual(await sendContactMail(msg),{sent:false,reason:'provider_500'})
 globalThis.fetch=async()=>{throw new Error('x')};assert.deepEqual(await sendContactMail(msg),{sent:false,reason:'network'});globalThis.fetch=real})

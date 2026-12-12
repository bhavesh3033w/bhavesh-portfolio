// npm run create-admin -- you@example.com 'password-12+chars'   (or set ADMIN_PASSWORD). Safe to run while the server is up (data is in MongoDB).
import './env.js';import bcrypt from 'bcryptjs';import {init,col} from './repo.js'
const email=(process.argv[2]||'').toLowerCase(),pw=process.argv[3]||process.env.ADMIN_PASSWORD||''
if(!/^\S+@\S+\.\S+$/.test(email)||pw.length<12){console.error('Need a valid email and a password of 12+ characters.');process.exit(1)}
await init();const hash=await bcrypt.hash(pw,12),m=col('meta')
if(await m.get('admin'))await m.update('admin',{email,hash});else await m.insert({id:'admin',email,hash})
console.log('Admin saved for',email,'(existing sessions are invalidated).');process.exit(0)

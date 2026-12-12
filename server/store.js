import fs from 'fs';import path from 'path'
const FILE=process.env.DATA_FILE||'server/data/db.json'
const now=()=>new Date().toISOString()
const seed=[
{id:'p1',slug:'nexora',title:'Nexora',category:'Enterprise Workspace & Collaboration Platform',description:'An enterprise collaboration platform featuring responsive employee dashboards, task management, progress tracking, and workspace personalization.',tech:['React','TypeScript','Tailwind CSS','Node.js','Express.js','MongoDB'],live:'https://nexora-drab-six.vercel.app/',featured:true,published:true,createdAt:now(),caseStudy:{features:['Responsive employee dashboards','Task management','Progress tracking','Workspace personalization']}},
{id:'p2',slug:'sharebite',title:'ShareBite',category:'Smart Food Donation Platform',description:'A smart food donation platform connecting donors, NGOs, and volunteers to support food redistribution through role-based workflows and responsive interfaces.',tech:['React','Tailwind CSS','Node.js','Express.js','MongoDB'],live:'https://sharebite-tau.vercel.app/',featured:true,published:true,createdAt:now(),caseStudy:{features:['Role-based workflows for donors, NGOs and volunteers','Responsive interfaces']}}]
let loaded=null;try{loaded=JSON.parse(fs.readFileSync(FILE,'utf8'))}catch{}
export const db=loaded||{admin:null,projects:seed,messages:[],events:[]}
export function save(){fs.mkdirSync(path.dirname(FILE),{recursive:true});fs.writeFileSync(FILE+'.tmp',JSON.stringify(db,null,1));fs.renameSync(FILE+'.tmp',FILE)}

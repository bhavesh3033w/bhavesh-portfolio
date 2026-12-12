const now=()=>new Date().toISOString()
const NOTE='Concept illustration — not a product screenshot'
export async function seed(col){const m=col('meta');if(await m.get('seeded'))return false
 const projects=[
 {slug:'nexora',title:'Nexora',category:'Enterprise Workspace & Collaboration Platform',description:'An enterprise collaboration platform featuring responsive employee dashboards, task management, progress tracking, and workspace personalization.',tech:['React','TypeScript','Tailwind CSS','Node.js','Express.js','MongoDB'],live:'https://nexora-drab-six.vercel.app/',featured:true,image:'/images/nexora-concept.svg',imageCaption:NOTE,caseStudy:{features:['Responsive employee dashboards','Task management','Progress tracking','Workspace personalization']}},
 {slug:'sharebite',title:'ShareBite',category:'Smart Food Donation Platform',description:'A smart food donation platform connecting donors, NGOs, and volunteers to support food redistribution through role-based workflows and responsive interfaces.',tech:['React','Tailwind CSS','Node.js','Express.js','MongoDB'],live:'https://sharebite-tau.vercel.app/',featured:true,image:'/images/sharebite-concept.svg',imageCaption:NOTE,caseStudy:{features:['Role-based workflows for donors, NGOs and volunteers','Responsive interfaces']}}]
 const skills=['JavaScript','HTML5','CSS3','React.js','TypeScript','Tailwind CSS','Node.js','Express.js','REST APIs','MongoDB','MySQL','Git','GitHub','VS Code','Vercel','Render']
 const timeline=[{kind:'education',title:'Bachelor of Technology (B.Tech) — Information Technology',subtitle:'Chameli Devi Group of Institutions, Indore · RGPV, Bhopal',date:'Expected graduation: 2027'},
  {kind:'certification',title:'IBM SkillsBuild — Web Development'},{kind:'certification',title:'Codex Bharat — Web Development'},{kind:'certification',title:'College Lab Workshop — Web Development Workshop Certificate'},
  {kind:'achievement',title:'Second place — Sprint Hackathon',subtitle:'Organized by Echelon Dev Society'}]
 const add=(n,a)=>Promise.all(a.map((x,i)=>col(n).insert({id:crypto.randomUUID(),createdAt:now(),published:true,order:i,...x})))
 await add('projects',projects);await add('skills',skills.map(name=>({name})));await add('timeline',timeline)
 await m.insert({id:'seeded',at:now()});return true}

export const RESUME_PATH='/api/resume' // served from the database (admin upload) or public/resume/Bhavesh-Malviya-Resume.pdf
export const profile={name:'Bhavesh Malviya',role:'MERN Stack Developer | Full Stack Developer Intern',location:'Indore, Madhya Pradesh, India',
email:'bhaveshmalviya906@gmail.com',phone:'+91 8120750284',phoneHref:'+918120750284',
linkedin:'https://www.linkedin.com/in/bhavesh-malviya-19a406290',github:'https://github.com/bhavesh3033w',
about:'I am a developer focused on building modern web applications with React, JavaScript, Node.js, Express, and MongoDB. I enjoy creating responsive interfaces, practical REST APIs, authentication workflows, and database-driven applications.'}
export interface Project{slug:string;title:string;category:string;description:string;tech:string[];image?:string;imageCaption?:string;live?:string;github?:string;featured?:boolean;
 caseStudy:{problem?:string;solution?:string;goals?:string[];contribution?:string;features?:string[];architecture?:string;challenges?:string}}
// Add new projects here. Fields left undefined show "to be provided" on the case-study page. Do not invent URLs.
export const projects:Project[]=[
{slug:'nexora',title:'Nexora',category:'Enterprise Workspace & Collaboration Platform',description:'An enterprise collaboration platform featuring responsive employee dashboards, task management, progress tracking, and workspace personalization.',tech:['React','TypeScript','Tailwind CSS','Node.js','Express.js','MongoDB'],live:'https://nexora-drab-six.vercel.app/',featured:true,image:'/images/nexora-concept.svg',imageCaption:'Concept illustration — not a product screenshot',
 caseStudy:{features:['Responsive employee dashboards','Task management','Progress tracking','Workspace personalization']}},
{slug:'sharebite',title:'ShareBite',category:'Smart Food Donation Platform',description:'A smart food donation platform connecting donors, NGOs, and volunteers to support food redistribution through role-based workflows and responsive interfaces.',tech:['React','Tailwind CSS','Node.js','Express.js','MongoDB'],live:'https://sharebite-tau.vercel.app/',featured:true,image:'/images/sharebite-concept.svg',imageCaption:'Concept illustration — not a product screenshot',
 caseStudy:{features:['Role-based workflows for donors, NGOs and volunteers','Responsive interfaces']}}]
export const skills=['JavaScript','HTML5','CSS3','React.js','TypeScript','Tailwind CSS','Node.js','Express.js','REST APIs','MongoDB','MySQL','Git','GitHub','VS Code','Vercel','Render']
export const skillInfo:Record<string,string>={'React.js':'Component-based UIs.','Node.js':'Server-side JavaScript runtime.','Express.js':'Backend framework for REST APIs.','MongoDB':'Document database for MERN apps.','TypeScript':'Typed JavaScript.','Tailwind CSS':'Utility-first styling.','REST APIs':'API design and integration.','Vercel':'Frontend deployment.','Render':'Backend deployment.'}
export const education={degree:'Bachelor of Technology (B.Tech) — Information Technology',school:'Chameli Devi Group of Institutions, Indore',uni:'Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV), Bhopal',when:'Expected graduation: 2027'}
export const certs=['IBM SkillsBuild — Web Development','Codex Bharat — Web Development','College Lab Workshop — Web Development Workshop Certificate']
export const achievement='Secured second place in the Sprint Hackathon organized by Echelon Dev Society.'
export const sections=[['home','Home'],['about','About'],['projects','Projects'],['skills','Skills'],['education','Journey'],['blog','Blog'],['contact','Contact']] as const

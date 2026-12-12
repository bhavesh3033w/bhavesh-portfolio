import {lazy,Suspense,useCallback,useState} from 'react';import {Route,Routes,useLocation} from 'react-router-dom';import {AnimatePresence} from 'framer-motion'
import CinematicIntro from './components/CinematicIntro';import Navbar from './components/Navbar';import {Hero,About,Projects,Skills,Contact,Footer} from './components/Sections';import {Journey,BlogList,Testimonials} from './components/Journey';import BlogPost from './pages/BlogPost'
import {CommandPalette,DeveloperTerminal,useShortcuts} from './components/Overlays';const Admin=lazy(()=>import('./pages/Admin'));import Resume from './pages/Resume';import ProjectDetails from './pages/ProjectDetails';import {reduced} from './utils'
const KEY='bm-intro-done'
const seen=()=>{try{return localStorage.getItem(KEY)==='1'}catch{return false}}
export default function App(){
 const [intro,setIntro]=useState(()=>!seen()&&!reduced()),[pal,setPal]=useState(false),[term,setTerm]=useState(false),loc=useLocation()
 const done=useCallback(()=>{try{localStorage.setItem(KEY,'1')}catch{}setIntro(false)},[])
 const replay=useCallback(()=>{window.scrollTo(0,0);setIntro(true)},[])
 useShortcuts(setPal,setTerm)
 return <div className="grain"><a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-[80] focus:bg-rose focus:text-obsidian focus:p-2">Skip to content</a>
  <AnimatePresence>{intro&&<CinematicIntro onDone={done}/>}</AnimatePresence>
  <Navbar replay={replay} openTerm={()=>setTerm(true)}/>
  <div id="main"><Routes location={loc}>
   <Route path="/" element={<main><Hero/><About/><Projects/><Skills/><Journey/><BlogList/><Testimonials/><Contact/></main>}/>
   <Route path="/admin" element={<Suspense fallback={null}><Admin/></Suspense>}/><Route path="/blog/:slug" element={<BlogPost/>}/><Route path="/resume" element={<Resume/>}/><Route path="/projects/:slug" element={<ProjectDetails/>}/></Routes></div>
  <Footer replay={replay}/>
  {pal&&<CommandPalette close={()=>setPal(false)} replay={replay}/>}{term&&<DeveloperTerminal close={()=>setTerm(false)} replay={replay}/>}</div>}

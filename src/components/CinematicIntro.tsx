import {useEffect,useState} from 'react';import {AnimatePresence,motion} from 'framer-motion'
export default function CinematicIntro({onDone}:{onDone:()=>void}){
 const [s,setS]=useState(0)
 useEffect(()=>{const t=[setTimeout(()=>setS(1),900),setTimeout(()=>setS(2),2500),setTimeout(()=>setS(3),3900),setTimeout(onDone,4600)];return()=>t.forEach(clearTimeout)},[onDone])
 return <motion.div className="fixed inset-0 z-[70] bg-obsidian grid place-items-center overflow-hidden" exit={{opacity:0,scale:1.08}} transition={{duration:.8}} role="dialog" aria-label="Intro">
  <div className="absolute inset-0" style={{background:'radial-gradient(ellipse at 50% 40%,rgba(232,182,158,.22),transparent 60%)'}}/>
  {Array.from({length:24}).map((_,i)=><motion.i key={i} className="absolute w-1 h-1 rounded-full bg-peach" style={{left:`${(i*37)%100}%`,top:`${(i*53)%100}%`}} animate={{opacity:[0,.8,0],y:-40}} transition={{duration:3,delay:i*.1,repeat:Infinity}}/>)}
  <AnimatePresence mode="wait">
   {s===1&&<motion.div key="n" className="h1 text-center" exit={{opacity:0,y:-20}} initial={{opacity:0}} animate={{opacity:1}}>
     {['BHAVESH','MALVIYA'].map((w,r)=><div key={w} className="bg-gradient-to-r from-ivory via-rose to-ivory bg-clip-text text-transparent">{w.split('').map((c,i)=><motion.span key={i} className="inline-block" initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{delay:r*.5+i*.05,duration:.6}}>{c}</motion.span>)}</div>)}</motion.div>}
   {s>=2&&<motion.div key="w" className="text-center" exit={{opacity:0}}>
     <div className="h1" style={{fontSize:'clamp(2rem,10vw,7rem)'}}>{'WEBSITE'.split('').map((c,i)=><motion.span key={i} className="inline-block" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:i*.07}}>{c}</motion.span>)}</div>
     <motion.div className="h-px bg-rose mx-auto mt-4 shadow-[0_0_20px_#D7A0A5]" initial={{width:0}} animate={{width:'80%'}} transition={{delay:.6,duration:.9}}/></motion.div>}
  </AnimatePresence>
  <button onClick={onDone} className="btn absolute bottom-6 right-6 text-sm" style={{marginBottom:'env(safe-area-inset-bottom)'}}>Skip Intro</button>
 </motion.div>}

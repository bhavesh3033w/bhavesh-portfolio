export const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches
export function scrollToId(id:string){document.getElementById(id)?.scrollIntoView({behavior:reduced()?'auto':'smooth'})}

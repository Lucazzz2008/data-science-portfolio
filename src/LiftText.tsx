import {useEffect,useSyncExternalStore} from 'react'

const enabled=matchMedia('(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference)')
function subscribe(update:()=>void){
  enabled.addEventListener('change',update)
  return ()=>enabled.removeEventListener('change',update)
}
const matches=()=>enabled.matches

export function Lift({children}:{children:string}){
  const animate=useSyncExternalStore(subscribe,matches)
  if(!animate)return <>{children}</>
  return <span className="lift-text">{children.split(/(\s+)/).map((word,i)=>
    word.trim()?<span className="lift-word" key={i}>{Array.from(word,(letter,j)=>
      <span className="glyph" key={j}>{letter}</span>
    )}</span>:word
  )}</span>
}

// One pointer listener for the page, including content mounted in dialogs.
export function TextMotion(){
  useEffect(()=>{
    const radius=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--glow-radius'))
    let active=new Set<HTMLElement>()
    let frame=0,x=0,y=0
    function reset(){
      cancelAnimationFrame(frame)
      frame=0
      active.forEach(letter=>letter.style.removeProperty('--rise'))
      active.clear()
    }
    function draw(){
      frame=0
      const root=document.querySelector('dialog[open]')??document
      const next=new Map<HTMLElement,string>()
      for(const word of root.querySelectorAll<HTMLElement>('.lift-word')){
        const rect=word.getBoundingClientRect()
        const dy=y-rect.top-rect.height/2
        if(!rect.width||Math.abs(dy)>=radius||x<rect.left-radius||x>rect.right+radius)continue
        const lift=word.closest('h1,h2,h3')?5:3
        // Measure each letter against its stationary word so the lift stays stable.
        for(const letter of word.querySelectorAll<HTMLElement>('.glyph')){
          const dx=x-rect.left-letter.offsetLeft-letter.offsetWidth/2
          const weight=1-(dx*dx+dy*dy)/(radius*radius)
          if(weight>0)next.set(letter,(-lift*weight).toFixed(1)+'px')
        }
      }
      active.forEach(letter=>{if(!next.has(letter))letter.style.removeProperty('--rise')})
      next.forEach((rise,letter)=>letter.style.setProperty('--rise',rise))
      active=new Set(next.keys())
    }
    function hover(event:PointerEvent){
      if(!enabled.matches||event.pointerType!=='mouse')return reset()
      x=event.clientX
      y=event.clientY
      if(!frame)frame=requestAnimationFrame(draw)
    }
    window.addEventListener('pointermove',hover)
    window.addEventListener('scroll',reset,true)
    window.addEventListener('blur',reset)
    document.documentElement.addEventListener('pointerleave',reset)
    return ()=>{
      window.removeEventListener('pointermove',hover)
      window.removeEventListener('scroll',reset,true)
      window.removeEventListener('blur',reset)
      document.documentElement.removeEventListener('pointerleave',reset)
      reset()
    }
  },[])
  return null
}

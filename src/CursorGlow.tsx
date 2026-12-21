import {useEffect} from 'react'

export function CursorGlow(){
  useEffect(()=>{
    const root=document.documentElement
    const enabled=matchMedia('(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference)')
    const svg='http://www.w3.org/2000/svg'
    const trail=document.createElementNS(svg,'svg')
    trail.classList.add('cursor-trail')
    trail.setAttribute('aria-hidden','true')
    const stroke=document.createElementNS(svg,'path')
    trail.append(stroke)
    const points=Array.from({length:10},()=>({x:0,y:0}))
    let x=0,y=0,frame=0,last=0
    function draw(now:number){
      const dt=Math.min(40,Math.max(1,now-last))
      last=now
      // Each point follows the one ahead of it, independent of display refresh rate.
      let ahead={x,y}
      for(const [i,point] of points.entries()){
        const blend=1-Math.exp(-dt/(i===0?45:24))
        point.x+=(ahead.x-point.x)*blend
        point.y+=(ahead.y-point.y)*blend
        ahead=point
      }
      let path='M'+points[0].x+' '+points[0].y
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i]
        path+=' Q'+a.x+' '+a.y+' '+(a.x+b.x)/2+' '+(a.y+b.y)/2
      }
      stroke.setAttribute('d',path)
      frame=trail.classList.contains('moving')||Math.hypot(ahead.x-x,ahead.y-y)>.1
        ? requestAnimationFrame(draw):0
    }
    let timer:number
    const hide=()=>{
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      frame=0
      trail.remove()
      root.removeAttribute('data-glow')
    }
    function move(event:PointerEvent){
      if(event.pointerType!=='mouse'||!enabled.matches)return hide()
      const host=document.querySelector('dialog[open]')??document.body
      x=event.clientX
      y=event.clientY
      if(trail.parentNode!==host){
        for(const point of points){point.x=x;point.y=y}
        stroke.removeAttribute('d')
        host.append(trail)
      }
      if(!frame){
        last=performance.now()
        frame=requestAnimationFrame(draw)
      }
      trail.classList.add('moving')
      clearTimeout(timer)
      timer=window.setTimeout(()=>trail.classList.remove('moving'),70)
      root.style.setProperty('--pointer-x',event.clientX+'px')
      root.style.setProperty('--pointer-y',event.clientY+'px')
      root.toggleAttribute('data-glow',true)
    }
    window.addEventListener('pointermove',move,{passive:true})
    root.addEventListener('pointerleave',hide)
    window.addEventListener('blur',hide)
    return ()=>{
      window.removeEventListener('pointermove',move)
      root.removeEventListener('pointerleave',hide)
      window.removeEventListener('blur',hide)
      hide()
    }
  },[])
  return null
}

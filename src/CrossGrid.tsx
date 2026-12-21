import {useEffect,useRef} from 'react'

export function CrossGrid(){
  const grid=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const layer=grid.current!
    const enabled=matchMedia('(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference)')
    let active=new Set<HTMLElement>()
    let radius=0,centerX=0,centerY=0
    let spacing=0,columns=0,rows=0
    function reset(){
      active.forEach(tile=>tile.classList.remove('lift'))
      active.clear()
    }
    function layout(){
      reset()
      layer.replaceChildren()
      if(!enabled.matches)return
      const {width,height}=layer.getBoundingClientRect()
      centerX=width/2
      centerY=height/2
      radius=parseFloat(getComputedStyle(layer).getPropertyValue('--glow-radius'))
      spacing=Math.min(58,Math.max(27,innerWidth*.0312))
      columns=Math.ceil(width/spacing/2)
      rows=Math.ceil(height/spacing/2)
      const tiles=document.createDocumentFragment()
      for(let y=-rows;y<=rows;y++){
        for(let x=-columns;x<=columns;x++){
          const tile=document.createElement('span')
          tile.style.left=`calc(50% + ${x*spacing}px)`
          tile.style.top=`calc(50% + ${y*spacing}px)`
          tiles.append(tile)
        }
      }
      layer.append(tiles)
    }
    function hover(event:PointerEvent){
      if(!enabled.matches||event.pointerType!=='mouse')return reset()
      const dx=event.clientX-centerX,dy=event.clientY-centerY
      const next=new Set<HTMLElement>()
      const left=Math.max(-columns,Math.ceil((dx-radius)/spacing))
      const right=Math.min(columns,Math.floor((dx+radius)/spacing))
      const top=Math.max(-rows,Math.ceil((dy-radius)/spacing))
      const bottom=Math.min(rows,Math.floor((dy+radius)/spacing))
      for(let y=top;y<=bottom;y++){
        for(let x=left;x<=right;x++){
          const distance=Math.hypot(x*spacing-dx,y*spacing-dy)
          if(distance>=radius)continue
          const tile=layer.children[(y+rows)*(2*columns+1)+x+columns] as HTMLElement
          const lift=5*(1-(distance/radius)**2)
          tile.style.setProperty('--lift',lift.toFixed(1)+'px')
          tile.classList.add('lift')
          next.add(tile)
        }
      }
      active.forEach(tile=>{if(!next.has(tile))tile.classList.remove('lift')})
      active=next
    }
    const observer=new ResizeObserver(layout)
    observer.observe(layer)
    enabled.addEventListener('change',layout)
    window.addEventListener('pointermove',hover)
    window.addEventListener('blur',reset)
    document.documentElement.addEventListener('pointerleave',reset)
    return ()=>{
      observer.disconnect()
      enabled.removeEventListener('change',layout)
      window.removeEventListener('pointermove',hover)
      window.removeEventListener('blur',reset)
      document.documentElement.removeEventListener('pointerleave',reset)
    }
  },[])
  return <div className="cross-grid" ref={grid} aria-hidden="true"/>
}

import {useLayoutEffect,useRef} from 'react'

export function usePreviewZoom(zoomed:boolean,setZoom:(value:boolean)=>void){
  const ref=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    if(zoomed)return
    const media=ref.current?.querySelector<HTMLElement>('canvas,img')
    if(!media)return
    media.style.removeProperty('transition')
    media.style.removeProperty('width')
  },[zoomed])

  useLayoutEffect(()=>{
    const area=ref.current
    const page=area?.querySelector<HTMLCanvasElement|HTMLImageElement>('canvas,img')
    if(!area||!page)return
    const controller=new AbortController()
    const options={passive:false,signal:controller.signal}
    // Keep the point under the cursor or pinch midpoint stationary while resizing.
    function resize(factor:number,x:number,y:number){
      if(!area||!page||page.hidden||!Number.isFinite(factor))return
      const before=page.getBoundingClientRect()
      if(!before.width)return
      const image=page instanceof HTMLImageElement
      const ratio=image?page.naturalWidth/page.naturalHeight:page.width/page.height
      if(!Number.isFinite(ratio)||!ratio)return
      const height=image?area.clientHeight:parseFloat(getComputedStyle(area).maxHeight)
      const fit=Math.min(area.clientWidth,height*ratio)
      const width=Math.max(fit,Math.min(Math.max(2200,fit*4),before.width*factor))
      if(width<=fit+.5){
        // Never expose the enlarged CSS preset between the gesture and React's reset.
        if(!area.classList.contains('enlarged')&&!page.style.width)return
        page.style.transition='none'
        page.style.width=fit+'px'
        area.scrollTo(0,0)
        setZoom(false)
        return
      }
      const u=Math.max(0,Math.min(1,(x-before.left)/before.width))
      const v=Math.max(0,Math.min(1,(y-before.top)/before.height))
      page.style.transition='none'
      page.style.width=width+'px'
      const after=page.getBoundingClientRect()
      area.scrollBy(after.left+u*after.width-x,after.top+v*after.height-y)
      setZoom(true)
    }
    let touchDistance=0
    let safariScale=0
    const viewer:HTMLElement=area.closest('dialog')??area
    viewer.addEventListener('wheel',event=>{
      if(event.defaultPrevented)return
      if(!event.ctrlKey&&!event.metaKey)return
      event.preventDefault()
      if(safariScale)return
      const delta=event.deltaY*(event.deltaMode===1?16:1)
      resize(Math.exp(-Math.max(-.35,Math.min(.35,delta*.009))),event.clientX,event.clientY)
    },options)
    function pinch(event:TouchEvent){
      if(event.defaultPrevented)return
      if(event.touches.length!==2){touchDistance=0;return}
      event.preventDefault()
      const [a,b]=event.touches
      const distance=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
      if(touchDistance)resize(distance/touchDistance,(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2)
      touchDistance=distance
    }
    for(const type of ['touchstart','touchmove','touchend','touchcancel'] as const)
      viewer.addEventListener(type,pinch,options)
    // Safari on macOS reports trackpad pinches as gesture events.
    for(const type of ['gesturestart','gesturechange','gestureend']){
      viewer.addEventListener(type,event=>{
        if(event.defaultPrevented)return
        event.preventDefault()
        const gesture=event as MouseEvent & {scale:number}
        if(type==='gestureend'){safariScale=0;return}
        if(type==='gesturechange'&&safariScale&&!touchDistance)
          resize(gesture.scale/safariScale,gesture.clientX,gesture.clientY)
        safariScale=gesture.scale
      },options)
    }
    return ()=>controller.abort()
  },[setZoom])
  return ref
}

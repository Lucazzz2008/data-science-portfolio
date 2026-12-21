import {usePreviewZoom} from './usePreviewZoom'
import {tiltSpotlight} from './spotlight'
import {Lift} from './LiftText'
import {AnimatePresence,motion,useReducedMotion} from 'motion/react'
import {graphs} from './content'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import {createPortal} from 'react-dom'
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

function PdfPage({url,title}:{url:string,title:string}){
  const canvas=useRef<HTMLCanvasElement>(null)
  const [status,setStatus]=useState('Loading PDF…')
  useEffect(()=>{
    let active=true
    let dispose=()=>{}
    async function render(){
      const pdf=await import('pdfjs-dist')
      if(!active)return
      pdf.GlobalWorkerOptions.workerSrc=worker
      const task=pdf.getDocument(url)
      dispose=()=>{void task.destroy()}
      const doc=await task.promise
      const page=await doc.getPage(1)
      if(!active || !canvas.current)return
      const viewport=page.getViewport({scale:2200/page.getViewport({scale:1}).width})
      const target=canvas.current
      target.width=viewport.width
      target.height=viewport.height
      target.style.setProperty('--ratio',String(target.width/target.height))
      await page.render({canvas:target,viewport}).promise
      if(active)setStatus('')
    }
    render().catch(()=>{if(active)setStatus('Preview unavailable. Download the PDF to view it.')})
    return ()=>{active=false;dispose()}
  },[url])
  return <>
    {status&&<p role="status" className="p-8"><Lift>{status}</Lift></p>}
    <canvas hidden={!!status} ref={canvas} aria-label={title} role="img"/>
  </>
}

function PanArea({zoom,children,onZoom}:{zoom:boolean,children:ReactNode,onZoom:(value:boolean)=>void}){
  const areaRef=usePreviewZoom(zoom,onZoom)
  const drag=useRef<{id:number,x:number,y:number}|null>(null)
  return <div ref={areaRef} className={zoom?'media enlarged':'media'} tabIndex={0}
    onPointerDown={event=>{
      const area=event.currentTarget
      // Leave native scrollbars, touch gestures and non-primary clicks alone.
      if(!zoom || event.pointerType!=='mouse' || event.button!==0 || event.target===area)return
      event.preventDefault()
      area.setPointerCapture(event.pointerId)
      drag.current={id:event.pointerId,x:event.clientX+area.scrollLeft,y:event.clientY+area.scrollTop}
      area.classList.add('dragging')
    }}
    onPointerMove={event=>{
      const start=drag.current
      if(!zoom || start?.id!==event.pointerId)return
      event.currentTarget.scrollTo(start.x-event.clientX,start.y-event.clientY)
    }}
    onLostPointerCapture={event=>{
      if(drag.current?.id!==event.pointerId)return
      drag.current=null
      event.currentTarget.classList.remove('dragging')
    }}>
    {children}
  </div>
}

type PreviewProps = {children:ReactNode,className?:string} & (
  {graphIndex:number} | {title:string,src:string}
)

export function Preview(props:PreviewProps){
  const {children,className}=props
  const start='graphIndex' in props ? props.graphIndex : 0
  const [index,setIndex]=useState(start)
  const graph=graphs[index]
  const [src,title,caption]='graphIndex' in props
    ? [`/graphs/${graph[0]}.png`,graph[1],graph[2]]
    : [props.src,props.title,undefined]
  const touch=useRef<{x:number,y:number}|null>(null)
  const reduceMotion=useReducedMotion()
  const [direction,setDirection]=useState(1)
  function move(step:number){
    if(index+step<0 || index+step>=graphs.length)return
    setDirection(step)
    setIndex(current=>Math.max(0,Math.min(graphs.length-1,current+step)))
    setZoom(false)
  }
  const dialog=useRef<HTMLDialogElement>(null)
  const [open,setOpen]=useState(false)
  const [zoom,setZoom]=useState(false)
  const [closing,setClosing]=useState(false)
  useEffect(()=>{if(open)dialog.current?.showModal()},[open])
  function close(){
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)dialog.current?.close()
    else setClosing(true)
  }
  return <>
    <button className={className==='resume'?'resume spotlight':className}
      onPointerMove={className==='resume'?tiltSpotlight:undefined} aria-haspopup="dialog" onClick={()=>{setIndex(start);setOpen(true)}}>{children}</button>
    {open&&createPortal(
      <dialog ref={dialog} aria-label={title} className={closing?'closing':''}
        onKeyDown={event=>{
          if(!caption || event.altKey || event.ctrlKey || event.metaKey)return
          if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
            event.preventDefault()
            move(event.key==='ArrowRight'?1:-1)
          }
        }}
        onClose={()=>{setOpen(false);setClosing(false);setZoom(false)}}
        onCancel={event=>{event.preventDefault();close()}}
        onClick={event=>{if(event.target===dialog.current)close()}}
        onAnimationEnd={event=>{if(event.animationName==='leaveViewer')dialog.current?.close()}}>
        <div className="toolbar">
          <button onClick={()=>setZoom(!zoom)}><Lift>{zoom?'Fit to screen':'Zoom in +'}</Lift></button>
          {caption&&<div className="graph-nav">
            <button disabled={index===0} aria-label="Previous graph" onClick={()=>move(-1)}>‹</button>
            <span aria-live="polite"><Lift>{(index+1)+' / '+graphs.length}</Lift><span className="sr-only"> {title}</span></span>
            <button disabled={index===graphs.length-1} aria-label="Next graph" onClick={()=>move(1)}>›</button>
          </div>}
          {!caption&&<a href={src} download><Lift>Download PDF</Lift></a>}
          <button onClick={close}><Lift>Close ×</Lift></button>
        </div>
        <div className={caption?'graph-stage':'document-stage'}>
        <AnimatePresence initial={false} custom={direction}>
        <motion.div key={src} className="viewer-body"
          custom={direction}
          variants={{
            enter:(step:number)=>({x:step>0?'32%':'-32%',opacity:0}),
            center:{x:'0%',opacity:1},
            leave:(step:number)=>({x:step>0?'-32%':'32%',opacity:0})
          }}
          initial="enter" animate="center" exit="leave"
          transition={{duration:reduceMotion?0:0.32,ease:[0.25,0.8,0.3,1]}}
          style={{touchAction:caption&&!zoom?'pan-y':'auto'}}
          onTouchStart={event=>{
            const first=event.touches[0]
            touch.current=caption&&!zoom&&event.touches.length===1
              ? {x:first.clientX,y:first.clientY}:null
          }}
          onTouchCancel={()=>{touch.current=null}}
          onTouchEnd={event=>{
            const origin=touch.current
            touch.current=null
            if(!origin || zoom || event.touches.length)return
            const end=event.changedTouches[0]
            const dx=end.clientX-origin.x
            if(Math.abs(dx)>48 && Math.abs(dx)>1.5*Math.abs(end.clientY-origin.y))move(dx<0?1:-1)
          }}>
          <PanArea zoom={zoom} onZoom={setZoom}>
            {caption?<img src={src} alt={title} onLoad={({currentTarget:image})=>{
              image.style.setProperty('--ratio',String(image.naturalWidth/image.naturalHeight))
            }}/>:<PdfPage url={src} title={title}/>}
          </PanArea>
          {caption&&<p className="finding">{caption.split('**').map((part,i)=>i%2?<b key={i}><Lift>{part}</Lift></b>:<Lift key={i}>{part}</Lift>)}</p>}
        </motion.div>
        </AnimatePresence>
        </div>
      </dialog>,document.body)}
  </>
}

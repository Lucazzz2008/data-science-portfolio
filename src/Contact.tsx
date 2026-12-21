import {tiltSpotlight} from './spotlight'
import {Lift} from './LiftText'
import {useRef,useState} from 'react'

export function Contact(){
  const dialog=useRef<HTMLDialogElement>(null)
  const [closing,setClosing]=useState(false)

  function close(){
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)dialog.current?.close()
    else setClosing(true)
  }

  return <>
    <button className="contact-trigger spotlight" onPointerMove={tiltSpotlight} aria-haspopup="dialog"
      onClick={()=>dialog.current?.showModal()}><Lift>Contact me</Lift></button>
    <dialog ref={dialog} aria-labelledby="contact-title" className={closing?'contact closing':'contact'}
      onCancel={event=>{event.preventDefault();close()}}
      onClick={event=>{if(event.target===dialog.current)close()}}
      onAnimationEnd={event=>{if(event.animationName==='leaveViewer')dialog.current?.close()}}
      onClose={()=>setClosing(false)}>
      <div className="contact-content">
        <div className="flex items-center justify-between">
          <h2 id="contact-title"><Lift>Contact me</Lift></h2>
          <button onClick={close}><Lift>Close ×</Lift></button>
        </div>
        <a href="https://www.linkedin.com/in/lucas-moreno-8a1413406/" target="_blank" rel="noopener noreferrer"><Lift>LinkedIn ↗</Lift></a>
        <a href="mailto:luquitas7200@gmail.com"><Lift>luquitas7200@gmail.com</Lift></a>
        <a href="tel:+13369950461"><Lift>336-995-0461</Lift></a>
      </div>
    </dialog>
  </>
}

import type {PointerEvent} from 'react'

export function spotlight(event:PointerEvent<HTMLElement>){
  if(event.pointerType!=='mouse')return
  const element=event.currentTarget
  const rect=element.getBoundingClientRect()
  element.style.setProperty('--spot-x',event.clientX-rect.left+'px')
  element.style.setProperty('--spot-y',event.clientY-rect.top+'px')
}

export function tiltSpotlight(event:PointerEvent<HTMLElement>){
  if(event.pointerType!=='mouse')return
  spotlight(event)
  const card=event.currentTarget
  const rect=card.getBoundingClientRect()
  const x=(event.clientX-rect.left)/rect.width-.5
  const y=(event.clientY-rect.top)/rect.height-.5
  card.style.setProperty('--tilt-x',y*5+'deg')
  card.style.setProperty('--tilt-y',-x*6+'deg')
}

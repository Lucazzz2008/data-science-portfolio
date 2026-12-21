import {spotlight,tiltSpotlight} from './spotlight'
import {Lift,TextMotion} from './LiftText'
import {CrossGrid} from './CrossGrid'
import {CursorGlow} from './CursorGlow'
import {Contact} from './Contact'
import {useState,type ReactNode} from 'react'
import {createRoot} from 'react-dom/client'
import {MotionConfig,motion,AnimatePresence} from 'motion/react'
import '@fontsource-variable/montserrat'
import '@fontsource-variable/inter'
import './style.css'
import {Preview} from './Preview'
import {credentials,graphs,project} from './content'

const documents = import.meta.glob<string>('./documents/*.pdf',{eager:true,import:'default',query:'?url'})
function DocumentLink({name,children,className}:{name:string,children:ReactNode,className:string}){
  const url=documents['./documents/'+name+'.pdf']
  return url ? <Preview className={className} src={url} title={credentials.find(c=>c.id===name)?.title??'Resume'}>{children}</Preview>
    : <span className={className} aria-disabled="true" title="PDF coming soon">{children}<span className="sr-only"> (PDF coming soon)</span></span>
}

function Section({id,children}:{id:string,children:ReactNode}){
  return <motion.section id={id} initial={{opacity:0,y:14}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{duration:.5}}>{children}</motion.section>
}

function Gallery(){
  return <div className="gallery">
    {graphs.map(([key,title],index)=>{
      const src='/graphs/'+key+'.png'
      return <Preview key={key} graphIndex={index}>
        <span><Lift>{title+" ↗"}</Lift></span><img src={src} alt={title}/>
      </Preview>
    })}
  </div>
}

function Project(){
  const [open,toggle]=useState(false)
  const control={'aria-expanded':open,'aria-controls':'analysis',onClick:()=>toggle(!open)}
  return <Section id="projects">
    <small><Lift>01 / SELECTED WORK</Lift></small>
    <h2><Lift>From data to discovery.</Lift></h2>
    <p><Lift>My latest data science project explores the relationship between data center proximity and socioeconomic conditions in Mecklenburg and Wake counties, North Carolina.</Lift></p>
    <article className="spotlight" data-expanded={open} onPointerMove={open?spotlight:tiltSpotlight}>
      <button className="art" {...control} aria-label="Toggle economic analysis graphs">
        <span><Lift>NORTH CAROLINA · ECONOMIC ANALYSIS</Lift></span>
        <div aria-hidden="true">{[51,69,39,78,56,88,66,48,75,58,96,69].map((h,i)=><i key={i} style={{height:h+'%'}}/>)}</div>
      </button>
      <div className="info">
        <small><Lift>FEATURED PROJECT · 2026</Lift></small>
        <h3><Lift>{project.title}</Lift></h3><p><Lift>{project.description}</Lift></p>
        <div className="grid grid-cols-3 gap-2 my-5">{project.details.map(([value,label])=><div className="stat" key={label}><strong><Lift>{value}</Lift></strong><Lift>{label}</Lift></div>)}</div>
        <div className="flex flex-wrap gap-2 mb-5">{project.tools.map(tool=><span className="tag" key={tool}><Lift>{tool}</Lift></span>)}</div>
        <button className="link" {...control}><Lift>{open?'Collapse case study ↑':'Explore case study ↓'}</Lift></button>
        <div id="analysis"><AnimatePresence>{open&&<motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} className="overflow-hidden"><Gallery/></motion.div>}</AnimatePresence></div>
      </div>
    </article>
  </Section>
}

function App(){
  return <MotionConfig reducedMotion="user">
    <CrossGrid/>
    <TextMotion/>
    <CursorGlow/>
    <nav className="fixed top-0 z-10 flex justify-end w-full"><a href="#home"><Lift>Home</Lift></a><a href="#projects"><Lift>Projects</Lift></a><a href="#credentials"><Lift>Credentials</Lift></a><Contact/></nav>
    <main>
      <header id="home" className="flex flex-col items-center justify-center text-center">
        <small><Lift>DATA SCIENCE &amp; AI</Lift></small><h1 className="hero-name"><Lift>Lucas Moreno.</Lift></h1>
        <p><Lift>Transforming data into meaningful insights.</Lift></p>
        <div><Lift>UNC Charlotte · Data Science &amp; Business Analytics</Lift></div>
        <div className="actions flex justify-center"><a href="#projects" className="spotlight" onPointerMove={tiltSpotlight}><Lift>Explore my work</Lift></a><DocumentLink name="resume" className="resume"><Lift>Resume</Lift></DocumentLink></div>
      </header>
      <Project/>
      <Section id="credentials">
        <small><Lift>02 / CREDENTIALS</Lift></small><h2><Lift>Always learning.</Lift></h2>
        <p><Lift>Professional certifications and continued technical development.</Lift></p>
        <div className="grid md:grid-cols-2 gap-5">{credentials.map(c=><article key={c.id} className="cert spotlight" onPointerMove={tiltSpotlight}>
          <div className={'logo '+c.id} role="img" aria-label={c.issuer}/>
          <h3><Lift>{c.title}</Lift></h3><p><Lift>{c.issuer}</Lift><br/><Lift>{c.date}</Lift></p>
          <DocumentLink name={c.id} className="link"><Lift>View credential ↗</Lift></DocumentLink>
        </article>)}</div>
      </Section>
      <Section id="closing"><h2><Lift>Just getting started.</Lift></h2><p><Lift>More projects, research and discoveries are on the way. Follow along as I continue to learn, build and explore.</Lift></p></Section>
    </main>
  </MotionConfig>
}
createRoot(document.getElementById('root')!).render(<App/>)

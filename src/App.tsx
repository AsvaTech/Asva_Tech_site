import { Component, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight, Bot, BriefcaseBusiness, Building2, Check, ChevronRight,
  Code2, ExternalLink, Eye, EyeOff, GraduationCap, Menu,
  MessageCircle, MonitorCog, Palette, ShieldCheck, Smartphone, Sparkles,
  TestTube2, X, Zap,
} from 'lucide-react'

class ErrorBoundary extends Component<{ children: ReactNode }, { err: string | null }> {
  state = { err: null as string | null }
  static getDerivedStateFromError(e: Error) { return { err: e.message } }
  componentDidCatch(err: Error, info: unknown) { console.error('BoundaryCatch:', err, info) }
  render() {
    return this.state.err
      ? <div className="p-8 font-mono text-sm text-red-700 bg-red-50 border border-red-200 m-6 rounded-xl"><b>Runtime Error:</b> {this.state.err}</div>
      : this.props.children
  }
}

const nav = [
  ['/', 'Home'], ['/about', 'About Us'], ['/services', 'Services'], ['/solutions', 'Solutions'],
  ['/team', 'Meet Our Team'], ['/contact', 'Contact'],
]

function Logo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2" aria-label="AsvaTech home">
      <div className="relative grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-blue-600 via-cyan-500 to-pink-600 text-white shadow-lg">
        <span className="text-sm font-black tracking-tighter">AT</span>
      </div>
      {!compact && <span className={light ? "text-lg font-black tracking-tight text-white" : "text-lg font-black tracking-tight text-slate-900"}>Asva<span className="text-blue-600">Tech</span></span>}
    </Link>
  )
}
function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
        <Logo />
        <nav className="hidden items-center gap-6 lg:flex">
          {nav.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>{label}</NavLink>)}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Link to="/login" className="px-3 py-2 text-sm font-bold text-slate-700">Sign in</Link>
          <Link to="/contact" className="btn-primary !py-2.5">Get a Quote <ArrowRight size={16}/></Link>
        </div>
        <button className="rounded-lg border p-2 lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X/> : <Menu/>}</button>
      </div>
      {open && <nav className="border-t border-slate-100 bg-white px-5 py-4 lg:hidden">
        <div className="grid gap-3">{nav.map(([to,label]) => <NavLink key={to} to={to} onClick={() => setOpen(false)} className="nav-link">{label}</NavLink>)}</div>
        <div className="mt-4 flex gap-2"><Link onClick={() => setOpen(false)} to="/login" className="btn-outline flex-1">Sign in</Link><Link onClick={() => setOpen(false)} to="/contact" className="btn-primary flex-1">Get a Quote</Link></div>
      </nav>}
    </header>
  )
}

function Footer() {
  return (
    <footer className="bg-[#071426] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4">
        <div><Logo light/><p className="mt-4 max-w-xs text-sm leading-6">Cloud, AI & full-stack engineering for ambitious businesses around the world.</p></div>
        <div><h3 className="font-bold text-white">Company</h3><div className="mt-4 grid gap-3 text-sm"><Link to="/about">About Us</Link><Link to="/team">Our Team</Link><Link to="/contact">Contact</Link></div></div>
        <div><h3 className="font-bold text-white">Services</h3><div className="mt-4 grid gap-3 text-sm"><Link to="/services">Web & Software</Link><Link to="/services">AI & Automation</Link><Link to="/solutions">Industry Solutions</Link></div></div>
        <div><h3 className="font-bold text-white">Legal</h3><div className="mt-4 grid gap-3 text-sm"><Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms & Conditions</Link><a href="mailto:info@asvatech.in">info@asvatech.in</a></div></div>
      </div>
      <div className="border-t border-white/10 px-5 py-5 text-center text-xs">© {new Date().getFullYear()} AsvaTech. Pune & Nagpur, India · Serving globally.</div>
    </footer>
  )
}

function Page({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <main className={className}>{children}</main>
}

function SectionTitle({ eyebrow, title, copy }: { eyebrow: string; title: string; copy?: string }) {
  return <div className="mb-9 max-w-3xl"><p className="section-label">{eyebrow}</p><h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900 md:text-4xl">{title}</h2>{copy && <p className="mt-4 text-base leading-7 text-slate-600">{copy}</p>}</div>
}

function Home() {
  const [selected, setSelected] = useState<(typeof studies)[number] | null>(null)
  return <Page>
    <section className="relative overflow-hidden bg-[#0A192F] text-white">
      <div className="brand-grid absolute inset-0 opacity-40" />
      <div className="absolute right-[-8%] top-10 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-[1.15fr_.85fr] md:py-28">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-xs font-bold text-cyan-300"><Sparkles size={14}/> Cloud · AI · Full-Stack Engineering</div>
          <h1 className="max-w-4xl text-4xl font-black leading-[1.08] md:text-6xl">AsvaTech: Cloud, AI &amp; Full-Stack Engineering Studio</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">We build scalable, cloud-native systems, intelligent AI workflows, and full-stack software — from first concept to production. Made for individuals, startups, students, small businesses, and established companies.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link to="/contact" className="btn-primary !bg-cyan-500 !text-slate-950">Request a Proposal <ArrowRight size={17}/></Link><Link to="/solutions" className="btn-outline !border-white/20 !bg-white/5 !text-white">Explore Case Studies</Link></div>
        </div>
        <div className="relative hidden min-h-[390px] md:block">
          <div className="absolute left-10 top-16 h-64 w-64 rounded-3xl border border-cyan-400/30 bg-gradient-to-br from-blue-600/30 to-cyan-400/10 p-6 backdrop-blur">
            <div className="grid h-full grid-cols-3 gap-3">{Array.from({length:9}).map((_,i)=><div key={i} className={`rounded-lg ${i%3===0?'bg-cyan-400/70':i%3===1?'bg-blue-500/60':'bg-orange-400/60'} ${i===4?'scale-110 shadow-[0_0_30px_rgba(6,182,212,.5)]':''}`} />)}</div>
          </div>
          <div className="pixel-block absolute bottom-24 right-8" />
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-5 py-16">
      <SectionTitle eyebrow="Core capabilities" title="One team, from launch to scale." />
      <div className="grid gap-4 md:grid-cols-3">{[
        [MonitorCog,'Website Development','Fast, conversion-focused digital experiences.'],[Code2,'Custom Software','Management systems, ERP, CRM and billing platforms.'],[TestTube2,'IT & QA Testing','Manual and automated testing that catches issues early.'],
      ].map(([Icon,title,copy])=>{const I=Icon as typeof MonitorCog; return <div className="card p-6" key={title as string}><I className="text-blue-600" /><h3 className="mt-5 text-lg font-black">{title as string}</h3><p className="mt-2 text-sm text-slate-600">{copy as string}</p></div>})}</div>
      <div className="mt-4 grid gap-4 md:grid-cols-3">{[
        [Bot,'AI & Automation','Chatbots, RAG, analytics and AWS pipelines'],[Smartphone,'Mobile Apps','Android, cross-platform and business apps'],[Palette,'UI/UX & Branding','Distinct brands and polished product interfaces'],
      ].map(([Icon,title,copy])=>{const I=Icon as typeof Bot; return <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5" key={title as string}><I size={21} className="text-cyan-600"/><h3 className="mt-3 font-black">{title as string}</h3><p className="mt-1 text-sm text-slate-600">{copy as string}</p></div>})}</div>
    </section>

    <section className="bg-slate-50 py-16">
      <div className="mx-auto max-w-7xl px-5">
        <SectionTitle eyebrow="How we deliver" title="A transparent, seven-step pipeline." />
        <div className="grid gap-3 md:grid-cols-7">{['Requirement','Architecture','Development','QA Testing','Delivery','Payment','Support'].map((step,i)=><div key={step} className="relative rounded-xl border border-slate-200 bg-white p-4"><span className="grid h-8 w-8 place-items-center rounded-full bg-blue-600 text-xs font-black text-white">{i+1}</span><p className="mt-5 text-sm font-black">{step}</p>{i<6&&<ChevronRight className="absolute -right-3 top-8 hidden text-slate-300 md:block"/>}</div>)}</div>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-5 py-16">
      <SectionTitle eyebrow="Selected work" title="Ideas engineered into working systems." />
      <div className="grid gap-5 md:grid-cols-2">{studies.map((study)=><button key={study.title} onClick={()=>setSelected(study)} className="card group text-left transition hover:-translate-y-1 hover:shadow-xl">
        <div className={`h-40 rounded-t-2xl bg-gradient-to-br ${study.color}`}><div className="grid h-full place-items-center"><study.icon size={54} className="text-white/90"/></div></div>
        <div className="p-6"><p className="text-xs font-bold uppercase tracking-wider text-blue-600">{study.tag}</p><h3 className="mt-2 text-xl font-black">{study.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{study.summary}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-blue-600">View case study <ArrowRight size={15}/></span></div>
      </button>)}</div>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-sm font-black text-slate-500"><span className="rounded-lg border bg-white px-5 py-3">AWS</span><span className="rounded-lg border bg-white px-5 py-3">Python / FastAPI</span><span className="rounded-lg border bg-white px-5 py-3">React / TypeScript</span><span className="rounded-lg border bg-white px-5 py-3">Docker</span></div>
    </section>
    {selected && <CaseDrawer study={selected} close={()=>setSelected(null)}/>}
  </Page>
}

const studies = [
  {title:'Nagpur Pulse',tag:'AI · Civic Technology',summary:'AI-based traffic risk heatmap and police deployment decision-support system.',detail:'Built for the Viksit Nagpur Hackathon 2026, where it won 2nd Prize. The system combines XGBoost predictions and TreeSHAP explanations behind a FastAPI decision-support interface.',tech:['XGBoost','TreeSHAP','FastAPI'],color:'from-blue-700 to-cyan-500',icon:Zap},
  {title:'IAM Guard AI Auditor v2.0',tag:'AWS · Security',summary:'Event-driven serverless AWS IAM policy security auditor.',detail:'An automated security auditor that evaluates IAM policy events, generates actionable findings, and uses Bedrock for contextual explanation.',tech:['AWS Lambda','Amazon Bedrock','Boto3'],color:'from-slate-800 to-blue-700',icon:ShieldCheck},
  {title:'SAHARA',tag:'AI · Healthcare',summary:'AI-assisted mental healthcare and wellness web platform.',detail:'A mental wellness platform combining guided digital experiences, AI-assisted conversations, and a secure full-stack application architecture.',tech:['React','Node.js','MongoDB Atlas','FastAPI','OpenRouter'],color:'from-violet-600 to-pink-500',icon:Bot},
  {title:'Avani Library 3D',tag:'3D · Education',summary:'Interactive 3D library web application.',detail:'A spatial, interactive library experience for exploring digital collections and institutional resources through a modern 3D interface.',tech:['React','Three.js','React Three Fiber','Node.js','SQLite'],color:'from-emerald-600 to-cyan-600',icon:GraduationCap},
]

function CaseDrawer({study,close}:{study:typeof studies[number];close:()=>void}) {
  useEffect(()=>{const f=(e:KeyboardEvent)=>e.key==='Escape'&&close();window.addEventListener('keydown',f);return()=>window.removeEventListener('keydown',f)},[close])
  return <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60" onMouseDown={close}><aside onMouseDown={e=>e.stopPropagation()} className="h-full w-full max-w-md overflow-y-auto bg-white p-7 shadow-2xl"><button onClick={close} className="ml-auto block rounded-full border p-2" aria-label="Close"><X size={18}/></button><div className={`mt-5 grid h-44 place-items-center rounded-2xl bg-gradient-to-br ${study.color}`}><study.icon size={64} className="text-white"/></div><p className="mt-7 section-label">{study.tag}</p><h2 className="mt-2 text-3xl font-black">{study.title}</h2><p className="mt-4 leading-7 text-slate-600">{study.detail}</p><div className="mt-6 flex flex-wrap gap-2">{study.tech.map(t=> <span key={t} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">{t}</span>)}</div><Link onClick={close} to="/contact" className="btn-primary mt-8 w-full">Build a similar solution</Link></aside></div>
}

function About() {
  return <Page><PageHero eyebrow="Our story" title="Built for speed. Designed for trust." copy="AsvaTech brings the agility of a startup and the discipline of an enterprise engineering team."/>
    <section className="mx-auto max-w-7xl px-5 py-16"><div className="grid gap-8 md:grid-cols-2"><div className="card p-8"><p className="section-label">The name</p><h2 className="mt-3 text-3xl font-black">Asva means speed and agility.</h2><p className="mt-4 leading-7 text-slate-600">The name combines that Sanskrit meaning with the founders' initials: <b>Abhay, Shubham, Vedant, and Aniket</b>. It reflects how we move: quickly, thoughtfully, and together.</p></div><div className="rounded-2xl bg-[#0A192F] p-8 text-white"><p className="text-cyan-400 section-label">Mission & vision</p><p className="mt-4 text-xl font-bold leading-8">To be a virtual-first IT studio delivering enterprise-grade Cloud, AI, and web solutions at an affordable cost — without sacrificing engineering quality or communication.</p></div></div></section>
    <section className="bg-slate-50 py-16"><div className="mx-auto max-w-7xl px-5"><SectionTitle eyebrow="Why choose us" title="Clarity in every engagement."/><div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">{[
      ['01','Direct engineer-to-client communication','No middleman delays or lost requirements.'],['02','Transparent 40% / 30% / 30% billing','Milestones keep delivery and spend predictable.'],['03','Security & QA built into every build','Testing and secure practices are never an afterthought.'],['04','Post-launch AMC support','Maintenance and cloud monitoring after launch.']].map(([n,t,c])=><div key={n} className="card p-6"><span className="text-xs font-black text-cyan-600">{n}</span><h3 className="mt-4 font-black">{t}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{c}</p></div>)}</div></div></section>
  </Page>
}

function PageHero({eyebrow,title,copy}:{eyebrow:string,title:string,copy:string}) {
  return <section className="bg-[#0A192F] text-white"><div className="brand-grid mx-auto max-w-7xl px-5 py-16 md:py-20"><p className="text-xs font-black uppercase tracking-[.18em] text-cyan-400">{eyebrow}</p><h1 className="mt-4 max-w-4xl text-4xl font-black md:text-5xl">{title}</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">{copy}</p></div></section>
}

const serviceList = [
  {title:'Website Development',icon:MonitorCog,phase:'Immediate Launch',deliverables:'Business, portfolio, e-commerce, landing and institute websites',tech:'React, TypeScript, Tailwind, CMS',timeline:'1–4 weeks',price:'₹2,500–₹50,000+',details:['Landing page ₹2,500–₹5,000','Basic portfolio ₹3,000–₹6,000','Business website ₹8,000–₹20,000','E-commerce ₹20,000–₹50,000+']},
  {title:'Custom Software Development',icon:Code2,phase:'Immediate Launch',deliverables:'ERP, CRM, billing, inventory and desktop/web applications',tech:'React, FastAPI, PostgreSQL, Docker',timeline:'3–8 weeks',price:'₹15,000–₹35,000+',details:['Custom management systems','Custom software ₹30,000+','Billing and inventory']},
  {title:'IT & QA Testing Services',icon:TestTube2,phase:'Immediate Launch',deliverables:'Manual, automation and website testing; bug fixing; maintenance',tech:'Selenium, Playwright, Postman',timeline:'Per sprint / monthly',price:'₹2,000+ testing',details:['Automation testing','Website maintenance ₹500–₹3,000/month','Bug fixing']},
  {title:'AI & Cloud Automation',icon:Bot,phase:'Advanced & AI Scale',deliverables:'AI chatbots, RAG, business automation and analytics dashboards',tech:'Python, FastAPI, AWS, Bedrock, PostgreSQL',timeline:'3–10 weeks',price:'Project scoped',details:['Predictive dashboards','AWS serverless pipelines','AI integrations']},
  {title:'Mobile App Development',icon:Smartphone,phase:'Advanced & AI Scale',deliverables:'Android, customer management and cross-platform apps',tech:'React Native, CapacitorJS, FastAPI',timeline:'4–10 weeks',price:'Project scoped',details:['Business applications','Mobile-friendly web apps','CapacitorJS builds']},
  {title:'Digital & Creative',icon:Palette,phase:'Advanced & AI Scale',deliverables:'Brand identity, UI/UX, social creatives and presentation design',tech:'Figma, Adobe Creative Cloud',timeline:'3–14 days',price:'Logo ₹1,500–₹5,000',details:['UI/UX & Figma prototyping','Social media creatives','Digital marketing websites']},
]

function Services() {
  const [filter,setFilter]=useState('All')
  const visible=filter==='All'?serviceList:serviceList.filter(s=>s.phase===filter)
  return <Page><PageHero eyebrow="Services" title="Engineering services for every stage." copy="Clear deliverables, practical timelines, and transparent starting prices."/>
    <section className="mx-auto max-w-7xl px-5 py-16"><div className="mb-8 flex flex-wrap gap-2">{['All','Immediate Launch','Advanced & AI Scale'].map(x=><button key={x} onClick={()=>setFilter(x)} className={`rounded-full px-4 py-2 text-sm font-bold ${filter===x?'bg-blue-600 text-white':'border bg-white text-slate-600'}`}>{x}</button>)}</div>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{visible.map(s=>{const I=s.icon;return <article key={s.title} className="card flex flex-col p-6"><div className="flex items-start justify-between"><div className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-50 text-cyan-600"><I size={23}/></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-black uppercase text-slate-500">{s.phase}</span></div><h2 className="mt-5 text-xl font-black">{s.title}</h2><p className="mt-2 text-sm font-bold text-slate-500">Starting: <span className="text-blue-600">{s.price}</span></p><div className="mt-5 space-y-4 border-t pt-5 text-sm"><p><b>Deliverables</b><br/><span className="text-slate-600">{s.deliverables}</span></p><p><b>Tech Stack</b><br/><span className="text-slate-600">{s.tech}</span></p><p><b>Estimated Timeline</b><br/><span className="text-slate-600">{s.timeline}</span></p></div><ul className="mt-5 space-y-2 text-sm text-slate-600">{s.details.map(d=><li key={d} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-cyan-600"/>{d}</li>)}</ul><Link to="/contact" className="btn-outline mt-auto w-full">Request proposal <ArrowRight size={16}/></Link></article>})}</div>
    </section>
  </Page>
}

function Solutions() {
  const segments=[
    {icon:BriefcaseBusiness,title:'For Startups',tag:'MVP in 2–4 weeks',problem:'Founders need to validate an idea without a slow, expensive engineering cycle.',solution:'Rapid full-stack product launch with a practical MVP, hosted foundations and clear iteration path.',tech:['React','FastAPI','AWS']},
    {icon:Building2,title:'For Local Businesses & Clinics',tag:'More leads, less manual work',problem:'Missed calls and disconnected booking, billing and follow-up processes reduce growth.',solution:'A conversion website plus WhatsApp lead automation and automated billing or booking workflows.',tech:['Website','WhatsApp','Automation']},
    {icon:GraduationCap,title:'For Educational Institutes & Libraries',tag:'Smarter campus operations',problem:'Institutes need accessible digital resources and reliable attendance and fee workflows.',solution:'Digital library management, student portals, and attendance and fee automation — such as Avani Library 3D.',tech:['React','3D','SQLite','FastAPI']},
    {icon:ShieldCheck,title:'For Enterprises & Tech Teams',tag:'Security, quality and cloud efficiency',problem:'Growing infrastructure creates cloud cost, IAM security and software quality challenges.',solution:'Cloud cost optimization, AWS IAM audits such as IAM Guard AI, and dedicated QA testing pods.',tech:['AWS','IAM Audit','QA Pods']},
  ]
  return <Page><PageHero eyebrow="Solutions" title="We solve the problem behind the project." copy="Industry-focused systems built around measurable business outcomes."/><section className="mx-auto max-w-7xl px-5 py-16"><div className="grid gap-5">{segments.map((x)=>{const I=x.icon;return <article key={x.title} className="card grid gap-6 p-6 md:grid-cols-[auto_1fr_1fr_1fr] md:items-start"><div className="grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-blue-600"><I/></div><div><p className="text-xs font-bold uppercase text-blue-600">{x.tag}</p><h2 className="mt-2 text-xl font-black">{x.title}</h2></div><div><h3 className="text-sm font-black">Problem</h3><p className="mt-2 text-sm leading-6 text-slate-600">{x.problem}</p></div><div><h3 className="text-sm font-black">Solution</h3><p className="mt-2 text-sm leading-6 text-slate-600">{x.solution}</p><div className="mt-3 flex flex-wrap gap-2">{x.tech.map(t=><span key={t} className="rounded bg-slate-100 px-2 py-1 text-xs font-bold">{t}</span>)}</div></div></article>})}</div></section></Page>
}

const team=[
  {name:'Abhay Rajesh Patle',short:'Abhay',role:'Co-Founder & Technical Head',skills:'Cloud Architecture, AWS, AI/ML, FastAPI, System Design',linkedin:'#',github:'#',color:'from-blue-600 to-cyan-400'},
  {name:'Aniket',role:'Co-Founder & Design & Product Head',skills:'UI/UX Design, Figma, Branding, Frontend Experience',linkedin:'#',github:'#',color:'from-orange-400 to-pink-600'},
  {name:'Shubham',role:'Co-Founder & Business Head',skills:'Client Partnerships, Sales Strategy, Project Scoping & Proposals',linkedin:'#',github:'#',color:'from-violet-600 to-blue-500'},
  {name:'Vedant',role:'Co-Founder & QA & Operations Head',skills:'Software Testing, Documentation, Delivery & Finance Ops',linkedin:'#',github:'#',color:'from-emerald-500 to-cyan-600'},
]
function Team(){return <Page><PageHero eyebrow="Meet our team" title="Four builders. One accountable team." copy="A small, direct engineering collective from Pune and Nagpur."/><section className="mx-auto max-w-7xl px-5 py-16"><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{team.map(p=><article key={p.short||p.name} className="card overflow-hidden"><div className={`grid h-52 place-items-center bg-gradient-to-br ${p.color}`}><div className="grid h-28 w-28 place-items-center rounded-full border-4 border-white/60 bg-white/15 text-4xl font-black text-white">{(p.short||p.name)[0]}</div></div><div className="p-5"><h2 className="text-lg font-black">{p.name}</h2><p className="mt-1 text-xs font-bold text-blue-600">{p.role}</p><p className="mt-4 min-h-16 text-sm leading-6 text-slate-600">{p.skills}</p><div className="mt-5 flex gap-2"><a href={p.linkedin} className="grid h-9 w-9 place-items-center border text-xs font-black" aria-label={`${p.name} LinkedIn`}>in</a><a href={p.github} className="grid h-9 w-9 place-items-center rounded-full border" aria-label={`${p.name} GitHub`}><ExternalLink size={16}/></a></div></div></article>)}</div></section></Page>}

function Contact() {
  const [sent,setSent]=useState(false)
  const submit=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();setSent(true);e.currentTarget.reset()}
  return <Page><PageHero eyebrow="Get a quote" title="Tell us what you want to build." copy="Share a few details and we’ll respond with the right scope, team and next step."/><section className="mx-auto max-w-7xl px-5 py-16"><div className="grid gap-8 lg:grid-cols-[1fr_340px]"><div className="card p-6 md:p-8">{sent?<div className="grid min-h-[430px] place-items-center text-center"><div><div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-cyan-100 text-cyan-600"><Check size={32}/></div><h2 className="mt-5 text-2xl font-black">Proposal request received</h2><p className="mt-3 text-slate-600">Thank you. The AsvaTech team will follow up within one business day.</p><button onClick={()=>setSent(false)} className="btn-outline mt-6">Send another request</button></div></div>:<form onSubmit={submit} className="grid gap-5 md:grid-cols-2"><div><label className="mb-2 block text-sm font-bold">Full Name</label><input required className="input" name="name" placeholder="Your name"/></div><div><label className="mb-2 block text-sm font-bold">Work Email</label><input required type="email" className="input" name="email" placeholder="you@company.com"/></div><div><label className="mb-2 block text-sm font-bold">Phone / WhatsApp</label><input required className="input" name="phone" placeholder="+91 00000 00000"/></div><div><label className="mb-2 block text-sm font-bold">Service Category</label><select required className="input" defaultValue=""><option value="" disabled>Select a service</option>{serviceList.map(s=><option key={s.title}>{s.title}</option>)}</select></div><div className="md:col-span-2"><label className="mb-2 block text-sm font-bold">Budget Range</label><select required className="input" defaultValue=""><option value="" disabled>Select a budget</option>{['<₹10k','₹10k–₹25k','₹25k–₹50k','₹50k+'].map(x=><option key={x}>{x}</option>)}</select></div><div className="md:col-span-2"><label className="mb-2 block text-sm font-bold">Project Brief</label><textarea required minLength={20} className="input min-h-32" name="brief" placeholder="Goals, required features, timeline and any links…"/></div><button className="btn-primary md:col-span-2" type="submit">Submit proposal request <ArrowRight size={17}/></button></form>}</div>
      <aside className="space-y-4"><div className="card p-6"><h3 className="font-black">Direct channels</h3><a href="mailto:info@asvatech.in" className="mt-4 flex items-center gap-3 text-sm text-slate-600"><MessageCircle size={18} className="text-cyan-600"/>info@asvatech.in</a><a href="https://wa.me/" target="_blank" className="mt-4 flex items-center gap-3 text-sm font-bold text-green-700"><Smartphone size={18}/>Click to chat on WhatsApp</a></div><div className="card p-6"><h3 className="font-black">Book a discovery call</h3><p className="mt-2 text-sm leading-6 text-slate-600">A focused 15-minute Google Meet call to define goals and scope.</p><a href="https://calendar.google.com/" target="_blank" className="btn-outline mt-4 w-full">Open calendar <ExternalLink size={15}/></a></div><div className="rounded-2xl bg-[#0A192F] p-6 text-white"><Building2 className="text-cyan-400"/><h3 className="mt-4 font-black">Operating presence</h3><p className="mt-2 text-sm leading-6 text-slate-300">Virtual-first operations across Pune &amp; Nagpur, Maharashtra, India. Serving clients globally.</p></div></aside></div></section></Page>
}

function Legal({kind}:{kind:'privacy'|'terms'}) {
  if(kind==='privacy') return <Page><PageHero eyebrow="Privacy" title="Privacy Policy" copy="Our DPDP Act-ready approach to data, confidentiality and client trust."/><article className="prose mx-auto max-w-4xl px-5 py-16 prose-slate"><h2>Information Collected</h2><p>We collect information submitted through contact forms, client project files, work email and account details, and analytics cookies.</p><h2>How Data Is Used</h2><p>Personal and project data is used strictly for project quotation, communication, account management and service delivery. <strong>We never sell client data to third parties.</strong></p><h2>Confidentiality & Cloud Security</h2><p>Client credentials, API keys and business data are stored in encrypted storage with strict role-based team access. Access is granted only where required for delivery and support.</p><h2>User Rights & Grievance Contact</h2><p>Subject to applicable law, you may request access, correction or deletion of your personal data under India’s DPDP Act. For a grievance, contact <a href="mailto:info@asvatech.in">info@asvatech.in</a>.</p></article></Page>
  return <Page><PageHero eyebrow="Legal" title="Terms & Conditions" copy="Clear commercial terms that protect scope, quality and ownership."/><article className="prose mx-auto max-w-4xl px-5 py-16 prose-slate"><h2>Payment Milestones</h2><p><strong>40% advance</strong> before project kick-off, <strong>30% at the first working demo</strong>, and <strong>30% before final delivery and source code handover</strong>.</p><h2>Revisions & Scope Creep</h2><p>Maximum <strong>2–3 design or feature revisions</strong> are included per package. Extra features outside the approved scope require a separate Change Request quotation.</p><h2>Third-Party Costs</h2><p>Domains, cloud hosting on AWS/Vercel/Render, SSL certificates and paid APIs are borne by the client unless expressly included.</p><h2>Intellectual Property</h2><p>Final source code and design assets transfer to the client only after <strong>100% of the agreed payment</strong> is cleared.</p><h2>Refund & Cancellation</h2><p>Once work begins, the advance is non-refundable. Cancellation is settled against completed work hours and approved expenses.</p></article></Page>
}

function Auth({mode}:{mode:'login'|'register'|'forgot'}) {
  const [show,setShow]=useState(false)
  const [password,setPassword]=useState('')
  const [otpOpen,setOtpOpen]=useState(false)
  const [workspace,setWorkspace]=useState('')
  const navigate=useNavigate()
  const slug=workspace.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')
  const strength=password.length>10?100:password.length>6?65:password.length>0?30:0
  const submit=(e:FormEvent)=>{e.preventDefault();setOtpOpen(true)}
  return <main className="grid min-h-[calc(100vh-64px)] lg:grid-cols-[1fr_520px]">
    <section className="brand-grid relative hidden overflow-hidden bg-[#0A192F] p-12 text-white lg:flex lg:flex-col lg:justify-between">
      <Logo light/><div className="relative"><div className="pixel-block absolute right-16 top-[-80px]"/><h1 className="max-w-xl text-5xl font-black leading-tight">One workspace.<br/><span className="gradient-text">Every collaboration.</span></h1><p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">Manage clients, projects, delivery and team access in a secure multi-tenant AsvaTech workspace.</p><div className="mt-8 flex gap-3">{['Client','Agency','Developer'].map(x=><span key={x} className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm">{x}</span>)}</div></div><p className="text-sm text-slate-400">Pune & Nagpur · Serving globally</p>
    </section>
    <section className="grid place-items-center bg-slate-50 px-5 py-10"><div className="w-full max-w-md">
      <Link to="/" className="mb-8 flex justify-center lg:hidden"><Logo/></Link>
      {mode==='forgot'?<><p className="section-label">Password recovery</p><h1 className="mt-2 text-3xl font-black">Reset your password</h1><p className="mt-3 text-sm leading-6 text-slate-600">Enter your work email and we’ll send a 6-digit verification code.</p><form onSubmit={submit} className="mt-7 space-y-5"><div><label className="mb-2 block text-sm font-bold">Work Email</label><input required type="email" className="input" placeholder="you@company.com"/></div><button className="btn-primary w-full">Send verification code</button></form><Link to="/login" className="mt-5 block text-center text-sm font-bold text-blue-600">Back to sign in</Link></>:
      <><p className="section-label">{mode==='login'?'Welcome back':'Create workspace'}</p><h1 className="mt-2 text-3xl font-black">{mode==='login'?'Sign in to AsvaTech':'Start your workspace'}</h1>
      <form onSubmit={submit} className="mt-7 space-y-4">
        {mode==='register'&&<><div><label className="mb-2 block text-sm font-bold">Full Name</label><input required className="input" placeholder="Full name"/></div><div><label className="mb-2 block text-sm font-bold">Work Email</label><input required type="email" className="input" placeholder="you@company.com"/><p className="mt-1 text-xs text-slate-500">Work domain recommended</p></div><div><label className="mb-2 block text-sm font-bold">Company / Workspace Name</label><input required className="input" value={workspace} onChange={e=>setWorkspace(e.target.value)} placeholder="Acme Labs"/><p className="mt-1 text-xs font-bold text-cyan-600">{slug?`${slug}.asvatech.in`:'workspace-name.asvatech.in'}</p></div><div><label className="mb-2 block text-sm font-bold">Role / Account Type</label><select className="input"><option>Client</option><option>Agency Admin</option><option>Developer</option></select></div></>}
        {mode==='login'&&<div><label className="mb-2 block text-sm font-bold">Work Email</label><input required type="email" className="input" placeholder="you@company.com"/></div>}
        <div><label className="mb-2 block text-sm font-bold">Password</label><div className="relative"><input required type={show?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} className="input pr-11" placeholder="At least 8 characters"/><button type="button" onClick={()=>setShow(!show)} className="absolute right-3 top-3 text-slate-400" aria-label="Toggle password">{show?<EyeOff size={19}/>:<Eye size={19}/>}</button></div>{mode==='register'&&<div className="mt-2 h-1.5 overflow-hidden rounded bg-slate-200"><div className={`h-full ${strength>70?'bg-cyan-500':strength>40?'bg-orange-400':'bg-pink-600'}`} style={{width:`${strength}%`}}/></div>}</div>
        {mode==='login'?<div className="flex items-center justify-between text-sm"><label className="flex items-center gap-2"><input type="checkbox"/>Remember me</label><Link className="font-bold text-blue-600" to="/forgot-password">Forgot password?</Link></div>:<label className="flex items-start gap-2 text-sm text-slate-600"><input required type="checkbox" className="mt-1"/>I agree to the <Link to="/terms" className="font-bold text-blue-600">Terms</Link> and <Link to="/privacy" className="font-bold text-blue-600">Privacy Policy</Link>.</label>}
        <button className="btn-primary w-full">{mode==='login'?'Sign in':'Create workspace'} <ArrowRight size={17}/></button>
      </form>
      <div className="my-5 flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200"/>or continue with<span className="h-px flex-1 bg-slate-200"/></div><div className="grid grid-cols-2 gap-3"><button onClick={submit} className="btn-outline">Google</button><button onClick={submit} className="btn-outline">GitHub</button></div>
      <p className="mt-6 text-center text-sm text-slate-600">{mode==='login'?<>New to AsvaTech? <Link to="/register" className="font-bold text-blue-600">Create a workspace</Link></>:<>Already have a workspace? <Link to="/login" className="font-bold text-blue-600">Sign in</Link></>}</p></>}
    </div></section>
    {otpOpen&&<OtpModal close={()=>setOtpOpen(false)} verified={()=>{setOtpOpen(false);navigate('/workspace')}}/>}
  </main>
}

function OtpModal({close,verified}:{close:()=>void;verified:()=>void}) {
  const [digits,setDigits]=useState(['','','','','',''])
  const [seconds,setSeconds]=useState(30)
  const refs=useRef<(HTMLInputElement|null)[]>([])
  useEffect(()=>{if(seconds<=0)return;const id=window.setInterval(()=>setSeconds(s=>s-1),1000);return()=>window.clearInterval(id)},[seconds])
  const change=(i:number,v:string)=>{const d=v.replace(/\D/g,'').slice(-1);const next=[...digits];next[i]=d;setDigits(next);if(d&&i<5)refs.current[i+1]?.focus()}
  const key=(i:number,e:React.KeyboardEvent)=>{if(e.key==='Backspace'&&!digits[i]&&i>0)refs.current[i-1]?.focus()}
  return <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70 p-5"><div className="w-full max-w-md rounded-2xl bg-white p-7 text-slate-900 shadow-2xl"><button onClick={close} className="ml-auto block text-slate-400" aria-label="Close"><X/></button><div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-cyan-100 text-cyan-600"><ShieldCheck/></div><h2 className="mt-5 text-center text-2xl font-black">Verify your email</h2><p className="mt-2 text-center text-sm text-slate-600">Enter the 6-digit code sent to your work email.</p><div className="mt-6 flex justify-center gap-2">{digits.map((d,i)=><input key={i} ref={el=>{refs.current[i]=el}} value={d} onChange={e=>change(i,e.target.value)} onKeyDown={e=>key(i,e)} inputMode="numeric" maxLength={1} className="h-12 w-11 rounded-lg border-2 border-slate-200 text-center text-xl font-black outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"/>)}</div><button onClick={verified} disabled={digits.some(d=>!d)} className="btn-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-50">Verify & Activate Workspace</button><button disabled={seconds>0} onClick={()=>setSeconds(30)} className="mt-4 w-full text-sm font-bold text-blue-600 disabled:text-slate-400">Resend code {seconds>0?`in 0:${String(seconds).padStart(2,'0')}`:''}</button></div></div>
}

function Workspace(){return <main className="bg-slate-50"><div className="mx-auto max-w-7xl px-5 py-12"><div className="flex flex-wrap items-center justify-between gap-4"><div><p className="section-label">Workspace preview</p><h1 className="mt-2 text-3xl font-black">Good afternoon, Team</h1></div><button className="btn-primary"><BriefcaseBusiness size={17}/> New project</button></div><div className="mt-8 grid gap-4 md:grid-cols-3"><div className="card p-5"><p className="text-sm text-slate-500">Active projects</p><p className="mt-2 text-3xl font-black">8</p></div><div className="card p-5"><p className="text-sm text-slate-500">Tasks completed</p><p className="mt-2 text-3xl font-black">64%</p></div><div className="card p-5"><p className="text-sm text-slate-500">Team members</p><p className="mt-2 text-3xl font-black">12</p></div></div><div className="mt-5 grid gap-5 lg:grid-cols-[2fr_1fr]"><div className="card p-6"><h2 className="font-black">Active projects</h2>{['Cloud migration','AI lead assistant','Portfolio redesign'].map((p,i)=><div key={p} className="mt-5 border-t pt-5"><div className="flex justify-between text-sm"><b>{p}</b><span>{[72,48,86][i]}%</span></div><div className="mt-3 h-2 rounded bg-slate-100"><div className="h-full rounded bg-cyan-500" style={{width:`${[72,48,86][i]}%`}}/></div></div>)}</div><div className="card p-6"><h2 className="font-black">Team activity</h2>{['Abhay deployed API','Aniket shared UI review','Vedant completed QA'].map(x=><div key={x} className="mt-5 flex gap-3 text-sm text-slate-600"><div className="h-8 w-8 rounded-full bg-blue-100"/><p>{x}</p></div>)}</div></div></div></main>}

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function AppInner() {
  const loc = useLocation()
  const auth = loc.pathname === '/' ? false : ['/login', '/register', '/forgot-password', '/workspace'].includes(loc.pathname)
  return (
    <>
      <ScrollTop />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/solutions" element={<Solutions />} />
        <Route path="/team" element={<Team />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Legal kind="privacy" />} />
        <Route path="/terms" element={<Legal kind="terms" />} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/register" element={<Auth mode="register" />} />
        <Route path="/forgot-password" element={<Auth mode="forgot" />} />
        <Route path="/workspace" element={<Workspace />} />
      </Routes>
      {!auth && <Footer />}
    </>
  )
}

export default function App() {
  return <ErrorBoundary><AppInner /></ErrorBoundary>
}
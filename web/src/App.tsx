import { createContext, useCallback, useContext, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { motion, MotionConfig } from 'framer-motion'
import { ArrowRight, ArrowUpRight, BookOpen, BriefcaseBusiness, Flower2, GraduationCap, HeartHandshake, Lightbulb, Menu, Moon, ShieldCheck, Sparkles, Sun, UsersRound, X } from 'lucide-react'

type User = { id: string; email: string; name: string; organization: string | null; role: string }
type Opportunity = { id: string; title: string; type: string; provider: string; description: string; deadline: string | null; isDemo: boolean; saved: boolean }
type Community = { id: string; name: string; description: string; category: string; memberCount: number; joined: boolean }
type AcademyPath = { id: string; title: string; description: string; category: string; progress: number }
type Venture = { id: string; name: string; description: string; createdAt: string }
type PlatformContextValue = {
  user: User | null
  setUser: (user: User | null) => void
  loading: boolean
  apiUnavailable: boolean
  dark: boolean
  setDark: (dark: boolean) => void
  demoContacts: string[]
  setDemoContacts: (contacts: string[]) => void
  checkInPlan: string
  setCheckInPlan: (plan: string) => void
  api: <T>(path: string, init?: RequestInit) => Promise<T>
}

const PlatformContext = createContext<PlatformContextValue | null>(null)
function usePlatform() {
  const context = useContext(PlatformContext)
  if (!context) throw new Error('Platform context is unavailable.')
  return context
}

class ApiUnavailableError extends Error {}

const menuLinks = [
  ['About', '/about'], ['Services', '/services'], ['How it works', '/how-it-works'],
  ['Safety guidelines', '/guidelines'], ['Contact', '/contact'],
]

function PublicLayout({ children }: { children: ReactNode }) {
  const { user, dark, setDark } = usePlatform()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    localStorage.setItem('safeher-theme', dark ? 'dark' : 'light')
  }, [dark])
  if (location.pathname.startsWith('/dashboard')) return <>{children}</>
  return <div className="public-shell">
    <header className="site-header">
      <div className="header-capsule">
        <Link className="brand" to="/" aria-label="SAFEHER home" onClick={() => setMenuOpen(false)}><span className="brand-mark"><Flower2 size={21} strokeWidth={2.2} /></span><span>SAFEHER<small>ETHIOPIA</small></span></Link>
        <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          {menuLinks.map(([label, path]) => <Link key={path} to={path} onClick={() => setMenuOpen(false)}>{label}</Link>)}
          {user ? <Link className="nav-cta" to="/dashboard" onClick={() => setMenuOpen(false)}>My workspace <ArrowUpRight size={14} /></Link> : <><Link to="/login" onClick={() => setMenuOpen(false)}>Log in</Link><Link className="nav-cta" to="/register" onClick={() => setMenuOpen(false)}>Get started <ArrowUpRight size={14} /></Link></>}
        </nav>
        <div className="header-actions">
          <button className="icon-btn theme-toggle" type="button" aria-label={`Use ${dark ? 'light' : 'dark'} theme`} onClick={() => setDark(!dark)}>{dark ? <Sun size={17} /> : <Moon size={17} />}</button>
          <button className="icon-btn menu-toggle" type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={19} /> : <Menu size={19} />}</button>
        </div>
      </div>
    </header>
    {children}
    <footer className="site-footer">
      <div className="footer-brand"><Link className="brand" to="/"><span className="brand-mark"><Flower2 size={21} /></span><span>SAFEHER</span></Link><p>Your safety, your community, your priority.</p></div>
      <div><h3>Explore</h3>{menuLinks.slice(0, 4).map(([label, path]) => <Link key={path} to={path}>{label}</Link>)}</div>
      <div><h3>Account</h3>{user ? <Link to="/dashboard">My workspace</Link> : <><Link to="/login">Log in</Link><Link to="/register">Create account</Link></>}<Link to="/privacy">Privacy policy</Link></div>
      <div><h3>Support</h3><Link to="/contact">Contact</Link><Link to="/terms">Terms</Link></div>
      <p className="footer-disclaimer">A development platform, not an emergency service. No real alerts are sent.</p>
    </footer>
  </div>
}

function Home() {
  const [openService, setOpenService] = useState('unity')
  const services = [
    { id: 'unity', number: '01', title: 'Females Unity & mentorship', detail: 'Find peer communities, mentors, graduates, and collaborators across a shared platform.', path: '/dashboard/community', icon: <UsersRound size={19} /> },
    { id: 'academic', number: '02', title: 'Academic excellence', detail: 'Explore learning paths, study resources, and student-led academic communities.', path: '/dashboard/academics', icon: <GraduationCap size={20} /> },
    { id: 'opportunities', number: '03', title: 'Scholarships & opportunities', detail: 'Browse opportunity listings. Verify eligibility and details with each provider before applying.', path: '/dashboard/opportunities', icon: <BookOpen size={19} /> },
    { id: 'innovation', number: '04', title: 'Innovation & entrepreneurship', detail: 'Capture early ideas and explore pathways for women-led innovation and enterprise.', path: '/dashboard/innovation', icon: <Lightbulb size={19} /> },
    { id: 'academy', number: '05', title: 'Women Empowerment Academy', detail: 'Build leadership and practical skills through structured learning paths.', path: '/dashboard/academy', icon: <Sparkles size={19} /> },
    { id: 'careers', number: '06', title: 'Employment & career gateway', detail: 'Explore career resources and illustrative listings to support your next step.', path: '/dashboard/careers', icon: <BriefcaseBusiness size={19} /> },
    { id: 'protection', number: '07', title: 'Protection & support', detail: 'Review general support information. Secure case management and emergency response are not active services.', path: '/dashboard/protection', icon: <ShieldCheck size={19} /> },
  ]
  return <MotionConfig reducedMotion="user">
    <main className="home-page">
      <section className="hero-section page-width">
        <motion.div className="hero-copy" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
          <p className="eyebrow"><Sparkles size={14} /> A national platform for women and young people</p>
          <h1>Together We <em>Rise.</em><br />Together We <em>Lead.</em></h1>
          <p className="hero-description"><strong>Together We Are Safe.</strong> A connected place for learning, community, leadership, and opportunity.</p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/register">Join the community <ArrowRight size={16} /></Link>
            <Link className="button button-light" to="/services">Explore SAFEHER <ArrowUpRight size={15} /></Link>
          </div>
        </motion.div>
        <motion.div className="hero-stage" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.12 }}>
          <div className="hero-side-note hero-note-left"><span className="note-icon"><HeartHandshake size={18} /></span><span>Strength grows<br />in community.</span></div>
          <div className="hero-art">
            <span className="art-sun" aria-hidden="true"></span>
            <span className="art-ring" aria-hidden="true"></span>
            <img src="https://upload.wikimedia.org/wikipedia/commons/8/8d/Students_Meeting.jpg" alt="Two Ethiopian women students discussing their notes together" fetchPriority="high" />
            <span className="photo-credit">Photo: <a href="https://commons.wikimedia.org/wiki/File:Students_Meeting.jpg" target="_blank" rel="noreferrer">Nebiyu.s / Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></span>
            <span className="art-sticker"><Flower2 size={18} /><span>HER<br />FUTURE</span></span>
          </div>
          <div className="hero-side-note hero-note-right"><span className="note-overline">ONE PLATFORM</span><strong>Many paths<br />forward.</strong><span className="note-arrow"><ArrowUpRight size={18} /></span></div>
        </motion.div>
        <p className="hero-footnote"><span></span> Rooted in community. Built for possibility.</p>
      </section>

      <div className="focus-ticker" aria-label="SAFEHER areas of focus">
        <div className="ticker-track"><span>ACADEMIC EXCELLENCE</span><Flower2 size={15} /><span>WOMEN’S UNITY</span><Flower2 size={15} /><span>LEADERSHIP</span><Flower2 size={15} /><span>INNOVATION</span><Flower2 size={15} /><span>OPPORTUNITY</span><Flower2 size={15} /><span>ACADEMIC EXCELLENCE</span><Flower2 size={15} /><span>WOMEN’S UNITY</span><Flower2 size={15} /><span>LEADERSHIP</span><Flower2 size={15} /><span>INNOVATION</span><Flower2 size={15} /><span>OPPORTUNITY</span><Flower2 size={15} /></div>
      </div>

      <motion.section className="section-block page-width services-section" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.5 }}>
        <div className="section-intro">
          <div><p className="eyebrow"><span className="eyebrow-dot"></span> What we’re building</p><h2>Many ways to grow.<br /><em>One place to begin.</em></h2></div>
          <p>Explore connected pathways for learning, support, and leadership. Some services are still in development; each section explains what is currently available.</p>
        </div>
        <div className="service-list">
          {services.map((service) => {
            const isOpen = openService === service.id
            const panelId = `service-panel-${service.id}`
            return <article className={`service-row ${isOpen ? 'is-open' : ''}`} key={service.id}>
              <button className="service-trigger" id={`service-trigger-${service.id}`} type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => setOpenService(isOpen ? '' : service.id)}>
                <span className="service-number">{service.number}</span><span className="service-icon">{service.icon}</span><span className="service-title">{service.title}</span><span className="service-toggle" aria-hidden="true">{isOpen ? '−' : '+'}</span>
              </button>
              <motion.div className="service-panel" id={panelId} role="region" aria-labelledby={`service-trigger-${service.id}`} hidden={!isOpen} initial={false} animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }} transition={{ duration: 0.24 }}>
                <p>{service.detail}</p><Link to={service.path}>Explore this pathway <ArrowRight size={15} /></Link>
              </motion.div>
            </article>
          })}
        </div>
      </motion.section>

      <section className="mission-section">
        <div className="page-width mission-content">
          <div className="mission-copy">
            <p className="eyebrow"><Flower2 size={14} /> About SAFEHER</p>
            <h2>Her ambition deserves a <em>whole ecosystem.</em></h2>
            <p>SAFEHER brings students, graduates, mentors, entrepreneurs, and organizations into one connected platform—designed to help women learn, lead, and shape what comes next.</p>
            <Link className="button button-primary" to="/about">Our mission <ArrowUpRight size={15} /></Link>
          </div>
          <div className="mission-art-card">
            <span className="mission-orbit orbit-one"></span><span className="mission-orbit orbit-two"></span>
            <div className="mission-emblem"><Flower2 size={35} /><span>SAFEHER<br />ETHIOPIA</span></div>
            <div className="mission-values"><span>LEARN</span><span>CONNECT</span><span>LEAD</span></div>
            <p>Stronger futures, built together.</p>
          </div>
        </div>
      </section>
      <Notice />
    </main>
  </MotionConfig>
}

function Notice() { return <aside className="notice page-width"><strong>Safety notice</strong><p>This platform does not provide emergency response or accept sensitive case reports. No alerts or messages are sent to responders.</p><Link to="/privacy">Privacy policy →</Link></aside> }

const publicPages: Record<string, { title: string; intro: string; items: [string, string][] }> = {
  about: { title: 'Safety is a right', intro: 'SAFE HER is a women’s safety and empowerment concept designed for Ethiopia.', items: [['Our purpose', 'Make practical safety tools and educational information easier to access.'], ['Our approach', 'Privacy-first, community-aware, and clear about every service limitation.'], ['Our vision', 'A future where every woman can move, study, work, and connect with confidence.']] },
  services: { title: 'Built around your needs', intro: 'Explore supportive tools designed for everyday confidence.', items: [['Trusted community', 'Connect students, mentors, graduates, researchers, and women-led organizations.'], ['Learning and opportunities', 'Discover peer learning, academic resources, scholarships, and career preparation.'], ['Innovation and leadership', 'Explore entrepreneurship, practical training, and leadership development.'], ['Safety information', 'Review guidance and support pathways. This prototype does not provide emergency response or case intake.']] },
  'how-it-works': { title: 'How SAFE HER works', intro: 'A simple, human-centered empowerment experience.', items: [['1. Create an account', 'Set up a profile with only the information you choose to provide.'], ['2. Build connections', 'Explore learning communities, opportunities, and mentors.'], ['3. Use with control', 'You decide what to share. Safety response and case-management services are not live.']] },
  guidelines: { title: 'Safety guidelines', intro: 'Practical reminders for emergencies and everyday situations.', items: [['Stay aware', 'Notice exits, lighting, transport options, and nearby places of assistance.'], ['Prepare a route', 'Plan transport and tell a trusted person where you expect to be.'], ['Protect digital privacy', 'Use strong passwords and share sensitive details only when necessary.']] },
  privacy: { title: 'Privacy policy', intro: 'This prototype processes account and platform data through the configured API and PostgreSQL database.', items: [['Account data', 'Account credentials are hashed; browser sessions use HttpOnly cookies and server-side sessions.'], ['Contact messages', 'General contact messages are saved in PostgreSQL for platform operators. Do not send sensitive or confidential details.'], ['Use only test data', 'Do not enter real safety-case details. Protection case intake and emergency dispatch are not available. Trusted contacts and check-in notes remain in page memory only.'], ['Your choices', 'Use the account controls to sign out. Contact the platform operator to request account deletion; automated deletion tools are not yet provided.']] },
  terms: { title: 'Terms and conditions', intro: 'SAFE HER is a development prototype, not an emergency service or substitute for local authorities or professional support.', items: [['Prototype content', 'Sample opportunities and platform content may be incomplete or illustrative. Verify offers with providers.'], ['Responsible use', 'Do not submit another person’s personal information or sensitive case details.'], ['Service boundaries', 'No emergency alerts, notifications to authorities, or protected case-management service is offered.']] },
}

function PublicPage({ page }: { page: string }) {
  const content = publicPages[page]
  return <main className="simple-page page-width"><p className="eyebrow">SAFE HER</p><h1>{content.title}</h1><p className="simple-intro">{content.intro}</p><div className="simple-card-grid">{content.items.map(([title, text]) => <article className="simple-card" key={title}><span className="card-icon">✧</span><h2>{title}</h2><p>{text}</p></article>)}</div></main>
}

function Contact() {
  const { api } = usePlatform()
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setBusy(true); setStatus('')
    try {
      await api('/contact', { method: 'POST', body: JSON.stringify({ name: data.get('name'), email: data.get('email'), message: data.get('message') }) })
      form.reset()
      setStatus('Your message was saved for the platform team.')
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Message could not be sent.') }
    finally { setBusy(false) }
  }
  return <main className="simple-page page-width"><p className="eyebrow">We’re here to listen</p><h1>Contact SAFE HER</h1><p className="simple-intro">This form sends a general message to the configured platform database. Do not include passwords, personal safety reports, or sensitive details.</p><form className="form-card" onSubmit={submit}><label>Full name<input name="name" required maxLength={100} autoComplete="name" /></label><label>Email<input name="email" type="email" required maxLength={254} autoComplete="email" /></label><label>Message<textarea name="message" required minLength={5} maxLength={2000} placeholder="How can we help?" /></label><button className="button button-primary" disabled={busy}>{busy ? 'Sending…' : 'Send message'}</button>{status && <p className="form-status" role="status">{status}</p>}</form></main>
}

function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { api, setUser } = usePlatform()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const isRegister = mode === 'register'
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setError('')
    const form = new FormData(event.currentTarget)
    const body = isRegister ? {
      name: form.get('name'), email: form.get('email'), password: form.get('password'), organization: form.get('organization') || undefined,
      acknowledgeDemo: form.get('acknowledgeDemo') === 'on',
    } : { email: form.get('email'), password: form.get('password') }
    try {
      const result = await api<{ user: User }>(`/auth/${mode}`, { method: 'POST', body: JSON.stringify(body) })
      setUser(result.user); navigate('/dashboard')
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to continue.') }
    finally { setBusy(false) }
  }
  return <main className="auth-page"><section className="auth-card"><Link className="brand auth-brand" to="/"><span className="brand-mark">✿</span><span>SAFE HER</span></Link><span className="auth-mark">♡</span><h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1><p>{isRegister ? 'Set up your SAFE HER account.' : 'Log in to continue to your workspace.'}</p><form className="auth-form" onSubmit={submit}>
    {isRegister && <label>Full name<input name="name" required minLength={2} maxLength={100} autoComplete="name" /></label>}
    <label>Email address<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
    <label>Password<input name="password" type="password" required minLength={isRegister ? 12 : 1} autoComplete={isRegister ? 'new-password' : 'current-password'} />{isRegister && <small>Use at least 12 characters.</small>}</label>
    {isRegister && <><label>University or organization (optional)<input name="organization" maxLength={160} /></label><label className="check-label"><input name="acknowledgeDemo" type="checkbox" required />I understand this is a development platform and will not submit sensitive safety information.</label></>}
    {error && <p className="error-message" role="alert">{error}</p>}
    <button className="button button-primary button-wide" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}</button>
  </form><p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to SAFE HER?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Log in' : 'Create account'}</Link></p>{!isRegister && <p className="auth-help">Need help signing in? <Link to="/contact">Contact SAFE HER</Link>. Automated password recovery is not configured.</p>}<p className="auth-disclaimer">Do not use this prototype for emergency response or sensitive case reporting.</p></section></main>
}

function Protected({ children }: { children: ReactNode }) {
  const { user, loading } = usePlatform()
  const location = useLocation()
  if (loading) return <main className="loading-state">Checking your session…</main>
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <>{children}</>
}

const moduleLinks = [
  ['Overview', 'overview', '⌂'], ['Safety information', 'safety', '✧'], ['Trusted contacts', 'contacts', '♧'],
  ['Safety check-ins', 'check-in', '◷'], ['Safety reports', 'reports', '▤'], ['Emergency readiness', 'emergency', '♡'],
  ['Location preview', 'location', '◎'], ['Notifications', 'notifications', '◉'], ['Settings', 'settings', '⚙'],
  ['Academic excellence', 'academics', '▤'], ['Females Unity', 'community', '♧'],
  ['Scholarships & opportunities', 'opportunities', '✧'], ['Women innovators', 'innovation', '✳'],
  ['Empowerment academy', 'academy', '◇'], ['Career gateway', 'careers', '↗'], ['Protection & support', 'protection', '♡'],
  ['Institutional dashboards', 'institutions', '▦'],
]
const moduleDescription: Record<string, string> = {
  safety: 'Read practical, original guidance and know this is not an emergency service.',
  contacts: 'Manage example contacts in this page only; no message is sent.',
  'check-in': 'Make a temporary check-in plan; this prototype sends no reminders.',
  reports: 'Learn about service boundaries. Sensitive case intake is not active.',
  emergency: 'Emergency alerts are not connected and cannot contact anyone.',
  location: 'Request a one-time browser location preview; coordinates are not sent.',
  notifications: 'No email, SMS, or push notification delivery is configured.',
  settings: 'Change the site theme or clear page-local demo data.',
  academics: 'Explore study resources, peer learning, and academic support.',
  community: 'Connect with peers and cross-campus learning groups.',
  opportunities: 'Review illustrative scholarships, fellowships, and jobs.',
  innovation: 'Record a non-sensitive venture idea and explore support.',
  academy: 'Track progress through leadership and practical learning paths.',
  careers: 'Prepare for opportunities and review career listings.',
  protection: 'Read safety information and understand service boundaries.',
  institutions: 'View privacy-preserving aggregate platform indicators.',
}

function Workspace({ children }: { children: ReactNode }) {
  const { user, api, setUser } = usePlatform()
  const [menu, setMenu] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const current = moduleLinks.find(([, slug]) => location.pathname.endsWith(`/${slug}`))?.[0] ?? 'Overview'
  const signOut = async () => {
    try { await api('/auth/logout', { method: 'POST' }); setUser(null); navigate('/') }
    catch (error) { window.alert(error instanceof Error ? error.message : 'Could not sign out.') }
  }
  return <div className="workspace">
    <aside className={`workspace-sidebar ${menu ? 'sidebar-open' : ''}`}><Link className="brand" to="/dashboard"><span className="brand-mark">✿</span><span>safeher<small>Together we rise.</small></span></Link><p className="side-label">Workspace</p><nav className="side-nav" aria-label="Workspace navigation">{moduleLinks.map(([label, slug, icon]) => <Link key={slug} className={current === label ? 'active' : ''} to={slug === 'overview' ? '/dashboard' : `/dashboard/${slug}`} onClick={() => setMenu(false)}><span aria-hidden="true">{icon}</span>{label}</Link>)}</nav><div className="sidebar-bottom"><div className="sidebar-note"><strong>Every woman belongs.</strong><p>A place to learn, lead, create, and find support — together.</p></div><div className="profile-summary"><span className="avatar">{user?.name.slice(0, 1).toUpperCase()}</span><div><strong>{user?.name}</strong><small>{user?.role.replaceAll('_', ' ').toLowerCase()}</small></div></div></div></aside>
    <main className="workspace-main"><header className="workspace-topbar"><div className="topbar-title"><button className="icon-btn workspace-menu" onClick={() => setMenu(!menu)} aria-label="Open workspace navigation">☰</button><span>SafeHer <b>/</b> {current}</span></div><div className="topbar-actions"><Link to="/">Public site</Link><button className="text-button" onClick={signOut}>Sign out</button></div></header><div className="workspace-content">{children}</div></main>
  </div>
}

function DashboardHome({ user }: { user: User }) {
  return <><div className="welcome-row"><div><p className="eyebrow">Your community, your next step</p><h1>Welcome, {user.name.split(' ')[0]}</h1><p className="simple-intro">Learn, lead, create, and explore opportunities — at your own pace.</p></div><span className="date-pill">SAFE HER · ETHIOPIA</span></div><section className="dashboard-hero"><p className="eyebrow">Together we rise. Together we lead.</p><h2>Your ambition has a community.</h2><p>Explore learning, opportunity, innovation, and leadership tools in one place.</p><Link className="button button-light" to="/dashboard/community">Find your community →</Link></section><div className="section-heading"><h2>Explore your workspace</h2><p>Your account has the {user.role.replaceAll('_', ' ').toLowerCase()} role.</p></div><div className="workspace-cards">{moduleLinks.slice(1).map(([label, slug, icon]) => <Link className="workspace-card" key={slug} to={`/dashboard/${slug}`}><span className="module-icon">{icon}</span><h3>{label}</h3><p>{moduleDescription[slug]}</p><span className="text-link">Open section →</span></Link>)}</div><p className="safe-note">No emergency alert or sensitive case-reporting service is active on this platform.</p></>
}

function LocalTool({ slug }: { slug: string }) {
  const { dark, setDark, demoContacts, setDemoContacts, checkInPlan, setCheckInPlan } = usePlatform()
  const [status, setStatus] = useState('')
  const [coordinates, setCoordinates] = useState<string | null>(null)
  const title = moduleLinks.find(([, key]) => key === slug)?.[0] ?? 'Safety tools'
  if (slug === 'safety') return <><PageHeader eyebrow="Stay informed" title={title} intro="Practical reminders for emergencies and everyday situations." /><div className="simple-card-grid">{[['Stay aware', 'Notice exits, lighting, transport options, and nearby places of assistance.'], ['Prepare a route', 'Plan transport and tell a trusted person where you expect to be.'], ['Protect digital privacy', 'Use strong passwords and share sensitive details only when necessary.']].map(([heading, copy]) => <article className="simple-card" key={heading}><h2>{heading}</h2><p>{copy}</p></article>)}</div></>
  if (slug === 'contacts') {
    const addContact = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      const form = event.currentTarget
      const data = new FormData(form)
      setDemoContacts([...demoContacts, `${String(data.get('name')).trim()} — ${String(data.get('relationship')).trim()}`])
      form.reset(); setStatus('Added to this page session only. No message was sent.')
    }
    return <><PageHeader eyebrow="Your trusted circle" title={title} intro="Demo-only contacts are held in page memory. Do not enter real names, phone numbers, or contact details." /><form className="form-card" onSubmit={addContact}><label>Name or alias<input name="name" required maxLength={60} /></label><label>Relationship<input name="relationship" required maxLength={60} placeholder="Example: trusted friend" /></label><button className="button button-primary">Add demo contact</button>{status && <p className="form-status" role="status">{status}</p>}</form><ul className="local-list">{demoContacts.map((contact, index) => <li key={`${contact}-${index}`}>{contact}<button className="text-button" onClick={() => setDemoContacts(demoContacts.filter((_, itemIndex) => itemIndex !== index))}>Remove</button></li>)}</ul></>
  }
  if (slug === 'check-in') {
    const savePlan = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      setCheckInPlan(`${String(data.get('activity')).trim()} · ${String(data.get('time'))}`)
      setStatus('Plan saved in page memory only. No reminders or check-ins will be sent.')
    }
    return <><PageHeader eyebrow="Prepare ahead" title={title} intro="Create a temporary planning note. It stays in this page session and does not send reminders." /><form className="form-card" onSubmit={savePlan}><label>Activity or destination<input name="activity" required maxLength={120} /></label><label>Planned time<input name="time" type="datetime-local" required /></label><button className="button button-primary">Save local plan</button>{status && <p className="form-status" role="status">{status}</p>}</form>{checkInPlan && <article className="simple-card local-plan"><h2>Current page-session plan</h2><p>{checkInPlan}</p></article>}</>
  }
  if (slug === 'location') {
    const preview = () => {
      setStatus('')
      setCoordinates(null)
      if (!navigator.geolocation) { setStatus('This browser does not support location preview.'); return }
      navigator.geolocation.getCurrentPosition(
        (position) => setCoordinates(`${position.coords.latitude.toFixed(5)}, ${position.coords.longitude.toFixed(5)}`),
        (error) => setStatus(error.message),
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 0 },
      )
    }
    return <><PageHeader eyebrow="Your choice, your control" title={title} intro="Request a one-time browser location preview. Coordinates stay in page memory and are never transmitted." /><button className="button button-primary" onClick={preview}>Request location permission</button>{coordinates && <p className="location-result" role="status">Current device coordinates: {coordinates}</p>}{status && <p className="form-status" role="status">{status}</p>}</>
  }
  if (slug === 'settings') return <><PageHeader eyebrow="Your preferences" title={title} intro="Choose a theme and clear this page session’s demo data." /><div className="settings-actions"><button className="button button-outline" onClick={() => setDark(!dark)}>Switch to {dark ? 'light' : 'dark'} theme</button><button className="button button-outline" onClick={() => { setDemoContacts([]); setCheckInPlan(''); setStatus('Page-session demo data cleared.') }}>Clear page-session demo data</button>{status && <p className="form-status" role="status">{status}</p>}</div><p className="safe-note">Theme preference is saved on this browser. Contacts and check-in notes are held in memory only.</p></>
  if (slug === 'reports') return <><PageHeader eyebrow="Support with care" title={title} intro="This prototype does not accept or route safety reports." /><div className="notice notice-dashboard"><strong>Case intake is not active</strong><p>Do not enter sensitive case details here. No trained caseworker, secure case-management service, or emergency response channel is connected.</p></div><Link className="button button-light" to="/guidelines">Review safety information</Link></>
  if (slug === 'emergency') return <><PageHeader eyebrow="Be prepared" title="Emergency readiness" intro="No SOS or emergency dispatch integration is configured. This site cannot contact emergency services or trusted people." /><div className="notice notice-dashboard"><strong>If you are in immediate danger</strong><p>Contact local emergency services directly or reach someone you trust. Do not rely on this prototype for help.</p></div><Link className="button button-light" to="/guidelines">Review safety guidelines</Link></>
  if (slug === 'notifications') return <><PageHeader eyebrow="Updates" title={title} intro="Email, SMS, push, and emergency notifications are not configured." /><div className="empty-state">No notifications are available. This platform has not sent any alerts or messages.</div></>
  return <><PageHeader eyebrow="Support with care" title={title} intro="Protection services are not active." /><Link to="/guidelines">Review safety guidelines</Link></>
}

function ModulePage({ slug, user }: { slug: string; user: User }) {
  const { api } = usePlatform()
  const [items, setItems] = useState<Array<Opportunity | Community | AcademyPath | Venture>>([])
  const [summary, setSummary] = useState<Record<string, number> | null>(null)
  const [statuses, setStatuses] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [loadedPath, setLoadedPath] = useState('')
  const [query, setQuery] = useState('')
  const title = moduleLinks.find(([, key]) => key === slug)?.[0] ?? 'Workspace'
  const isInstitution = slug === 'institutions'
  const status = statuses[slug] ?? ''
  const setStatus = useCallback((message: string) => {
    setStatuses((current) => ({ ...current, [slug]: message }))
  }, [slug])
  const apiPath = useMemo(() => ({ community: '/communities', opportunities: '/opportunities', careers: '/opportunities', academy: '/academy/paths', innovation: '/ventures', institutions: '/institutions/summary' }[slug]), [slug])
  useEffect(() => {
    if (!apiPath) return
    let active = true
    api(apiPath).then((result) => {
      if (!active) return
      if (isInstitution) setSummary(result as Record<string, number>)
      else if (Array.isArray(result)) setItems(result as Array<Opportunity | Community | AcademyPath | Venture>)
      setStatus('')
      setLoadedPath(apiPath)
    }).catch((error: unknown) => {
      if (!active) return
      setStatus(error instanceof Error ? error.message : 'Unable to load this section.')
      setLoadedPath(apiPath)
    })
    return () => { active = false }
  }, [api, apiPath, isInstitution, setStatus])

  const act = async (path: string, method: string, body?: unknown, success = 'Saved.') => {
    setBusy(true); setStatus('')
    try {
      await api(path, { method, body: body === undefined ? undefined : JSON.stringify(body) })
      setStatus(success)
      if (apiPath) {
        const result = await api(apiPath)
        if (Array.isArray(result)) setItems(result as Array<Opportunity | Community | AcademyPath | Venture>)
      }
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Action could not be completed.') }
    finally { setBusy(false) }
  }
  const currentItems = loadedPath === apiPath ? items : []
  const loadingItems = Boolean(apiPath && loadedPath !== apiPath)
  const visible = currentItems.filter((item) => JSON.stringify(item).toLowerCase().includes(query.toLowerCase()))

  if (slug === 'overview') return <DashboardHome user={user} />
  if (['safety', 'contacts', 'check-in', 'reports', 'emergency', 'location', 'notifications', 'settings'].includes(slug)) return <LocalTool slug={slug} />
  if (slug === 'institutions' && !['UNIVERSITY_ADMIN', 'MINISTRY_ADMIN'].includes(user.role)) return <section className="simple-card access-card"><span className="card-icon">▦</span><h1>Institutional access is restricted</h1><p>This view is available only to an authorized university or ministry administrator. Public registration cannot grant institutional permissions.</p><Link className="button button-light" to="/dashboard">Return to workspace</Link></section>
  if (slug === 'protection') return <><PageHeader eyebrow="You deserve to feel safe" title="Protection and support" intro="This prototype offers information only. It does not accept or route safety reports, assess risk, or contact support services." /><div className="notice notice-dashboard"><strong>Important service boundary</strong><p>Do not enter sensitive case details. For immediate danger, contact local emergency services or a trusted person directly. SAFE HER does not dispatch alerts.</p></div><div className="simple-card-grid">{[['Campus support', 'A university gender affairs or student support office may explain available local options.'], ['Counselling and wellbeing', 'A qualified local professional can discuss support suited to your needs.'], ['Legal information', 'Seek advice from a qualified local legal-aid provider or trusted organization.']].map(([heading, copy]) => <article className="simple-card" key={heading}><h2>{heading}</h2><p>{copy}</p></article>)}</div><Link className="text-link" to="/guidelines">Review safety guidelines →</Link></>
  if (slug === 'academics') return <><PageHeader eyebrow="Learn without limits" title={title} intro="Build confidence through peer-led learning, shared resources, and study communities." /><div className="simple-card-grid">{[['Peer tutorials', 'Find student-led sessions by subject and department.'], ['Study resources', 'Use revision and exam preparation checklists.'], ['Learning communities', 'Explore cross-campus academic collaboration.'], ['Academic excellence', 'Celebrate learning progress without publishing private grades.']].map(([heading, copy]) => <article className="simple-card" key={heading}><span className="card-icon">▤</span><h2>{heading}</h2><p>{copy}</p><Link to="/dashboard/community">Explore community →</Link></article>)}</div></>
  if (slug === 'community' || slug === 'opportunities' || slug === 'careers' || slug === 'academy' || slug === 'innovation' || isInstitution) {
    return <><PageHeader eyebrow="Your SafeHer workspace" title={title} intro={moduleDescription[slug] ?? 'View institution-approved aggregate metrics.'} />{!isInstitution && slug !== 'innovation' && <label className="search-field"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${slug === 'community' ? 'communities' : slug === 'academy' ? 'learning paths' : 'opportunities'}…`} /></label>}{status && <p className={status.includes('request') || status.includes('Unable') || status.includes('Unauthorized') ? 'error-message' : 'form-status'} role="status">{status}</p>}
      {isInstitution && summary && <div className="stats-grid">{Object.entries(summary).map(([label, value]) => <article className="stat-card" key={label}><span>{label.replace(/([A-Z])/g, ' $1')}</span><strong>{value}</strong><small>Aggregate platform data</small></article>)}</div>}
      {(slug === 'community' || slug === 'opportunities' || slug === 'careers') && <div className="listing">{visible.map((item) => {
        if (slug === 'community') { const community = item as Community; return <article className="listing-card" key={community.id}><span className="module-icon">♧</span><div className="listing-copy"><h2>{community.name}</h2><p>{community.description}</p><small>{community.category} · {community.memberCount} members</small></div><button className="button button-outline" disabled={busy || community.joined} onClick={() => void act(`/communities/${community.id}/join`, 'POST', {}, community.joined ? 'Already joined.' : 'You joined this community.')}>{community.joined ? 'Joined' : 'Join'}</button></article> }
        const opportunity = item as Opportunity
        return <article className="listing-card" key={opportunity.id}><span className="module-icon">✧</span><div className="listing-copy"><h2>{opportunity.title}</h2><p>{opportunity.description}</p><small>{opportunity.type} · {opportunity.provider}{opportunity.deadline ? ` · ${new Date(opportunity.deadline).toLocaleDateString()}` : ''}{opportunity.isDemo ? ' · Example listing, not verified' : ''}</small></div><button className="button button-outline" disabled={busy} onClick={() => void act(`/opportunities/${opportunity.id}/save`, opportunity.saved ? 'DELETE' : 'POST', undefined, opportunity.saved ? 'Removed from saved items.' : 'Saved for this account.')}>{opportunity.saved ? 'Saved' : 'Save'}</button></article>
      })}</div>}
      {slug === 'academy' && <div className="listing">{visible.map((item) => { const path = item as AcademyPath; return <article className="listing-card" key={path.id}><span className="module-icon">◇</span><div className="listing-copy"><h2>{path.title}</h2><p>{path.description}</p><small>{path.category} · {path.progress}% complete</small><div className="progress-track"><span style={{ width: `${path.progress}%` }} /></div></div><button className="button button-outline" disabled={busy || path.progress >= 100} onClick={() => void act(`/academy/paths/${path.id}/progress`, 'POST', {}, 'Learning progress updated.')}>{path.progress >= 100 ? 'Completed' : 'Continue'}</button></article> })}</div>}
      {slug === 'innovation' && <><VentureForm busy={busy} onSubmit={(body) => act('/ventures', 'POST', body, 'Venture idea saved to your account.')} />{currentItems.length > 0 && <section className="venture-list"><h2>Your saved ideas</h2>{currentItems.map((item) => { const venture = item as Venture; return <article className="simple-card" key={venture.id}><h3>{venture.name}</h3><p>{venture.description}</p></article> })}</section>}</>}
      {!currentItems.length && !status && !isInstitution && slug !== 'innovation' && <div className="empty-state">{loadingItems ? 'Loading…' : 'No items are available yet. Try again after the sample content has been seeded.'}</div>}
      {isInstitution && !summary && !status && <div className="empty-state">{loadingItems ? 'Loading aggregate metrics…' : 'No aggregate metrics are available.'}</div>}</>
  }
  return <PageHeader eyebrow="Your next move" title={title} intro={moduleDescription[slug] ?? 'Explore this SafeHer section.'} />
}

function PageHeader({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) { return <div className="page-header"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{intro}</p></div> }

function VentureForm({ busy, onSubmit }: { busy: boolean; onSubmit: (body: { name: string; description: string }) => void }) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const form = event.currentTarget; const data = new FormData(form)
    onSubmit({ name: String(data.get('name')), description: String(data.get('description')) }); form.reset()
  }
  return <form className="form-card venture-form" onSubmit={submit}><p className="notice"><strong>Use non-sensitive information only.</strong>Do not include confidential business, financial, or personal data in this prototype.</p><label>Idea or venture name<input name="name" required maxLength={120} /></label><label>Short description<textarea name="description" required maxLength={1500} /></label><button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : 'Save venture idea'}</button></form>
}

function WorkspaceRoutes() {
  const { user } = usePlatform()
  return <Workspace><Routes><Route index element={<DashboardHome user={user!} />} /><Route path=":slug" element={<WorkspaceRouteContent user={user!} />} /><Route path="*" element={<Navigate to="/dashboard" replace />} /></Routes></Workspace>
}

function WorkspaceRouteContent({ user }: { user: User }) {
  const { slug = 'overview' } = useParams()
  return <ModulePage slug={slug} user={user} />
}

function ApplicationRoutes() {
  const { user, loading, apiUnavailable } = usePlatform()
  return <PublicLayout>{apiUnavailable && <div className="api-warning" role="status">The backend is not reachable. Sign-in and connected workspace features require the API and PostgreSQL service.</div>}<Routes>
    <Route path="/" element={<Home />} />
    {Object.keys(publicPages).map((page) => <Route key={page} path={`/${page}`} element={<PublicPage page={page} />} />)}
    <Route path="/contact" element={<Contact />} />
    <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage mode="login" />} />
    <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage mode="register" />} />
    <Route path="/dashboard/*" element={<Protected><WorkspaceRoutes /></Protected>} />
    <Route path="*" element={<PublicPage page="about" />} />
  </Routes>{loading && <span className="sr-only" aria-live="polite">Checking your session</span>}</PublicLayout>
}

function Application() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [apiUnavailable, setApiUnavailable] = useState(false)
  const [dark, setDark] = useState(() => localStorage.getItem('safeher-theme') === 'dark')
  const [demoContacts, setDemoContacts] = useState<string[]>([])
  const [checkInPlan, setCheckInPlan] = useState('')
  const api = useCallback(async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
    const response = await fetch(`/api${path}`, {
      ...init,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...init.headers },
    })
    const body = response.status === 204 ? null : await response.json().catch(() => null)
    if (response.status >= 500) throw new ApiUnavailableError('The backend is unavailable. Start the API and PostgreSQL services.')
    if (!response.ok) throw new Error(body?.message ?? 'The request could not be completed.')
    return body as T
  }, [])
  useEffect(() => {
    api<{ user: User }>('/auth/me').then((result) => setUser(result.user)).catch((error: unknown) => {
      if (error instanceof ApiUnavailableError || error instanceof TypeError) setApiUnavailable(true)
    }).finally(() => setLoading(false))
  }, [api])
  const value = useMemo(() => ({ user, setUser, loading, api, apiUnavailable, dark, setDark, demoContacts, setDemoContacts, checkInPlan, setCheckInPlan }), [user, loading, api, apiUnavailable, dark, demoContacts, checkInPlan])
  return <PlatformContext.Provider value={value}><BrowserRouter><ApplicationRoutes /></BrowserRouter></PlatformContext.Provider>
}

export default Application

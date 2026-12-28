import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowDownToLine, ArrowRight, ArrowUp, ArrowUpRight, AudioLines, GitFork, Menu, X } from 'lucide-react'
import { Gallery } from './Gallery'
import { Master, MixerPanel, NotificationDemo, Presets, useMixer } from './Mixer'
import { fallback, latestRelease, releaseLabel, releaseSize, type Release } from './release'
import { faq, icon, installation, issues, navigation, permissions, releases, repo } from './site'

function DownloadLink({ release }: { release: Release }) {
  return <a className="button primary" href={release.url}><ArrowDownToLine size={19}/> Download APK</a>
}

function Navigation({ release }: { release: Release }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const menu = useRef<HTMLButtonElement>(null)
  const [current, setCurrent] = useState('')
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 12)
      setCurrent([...navigation].reverse().find(([,hash]) => (document.querySelector(hash)?.getBoundingClientRect().top ?? Infinity) < 140)?.[1] ?? '')
    }
    update()
    window.addEventListener('scroll', update, { passive:true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  function close(restoreFocus = true) {
    dialog.current?.close()
    if (restoreFocus) menu.current?.focus()
  }
  return <header className={scrolled ? 'header scrolled' : 'header'}>
    <div className="shell nav">
      <a className="brand" href="#top"><img src={icon} width="34" height="34" alt=""/> Volumix</a>
      <nav className="desktop-nav" aria-label="Main navigation">{navigation.map(([label,href]) => <a href={href} key={href} aria-current={current === href ? 'location' : undefined}>{label}</a>)}</nav>
      <div className="nav-actions"><a className="repo-link" href={repo}><GitFork size={18}/> GitHub</a><DownloadLink release={release}/></div>
      <button className="icon-button mobile-menu" type="button" aria-label="Open menu" aria-haspopup="dialog" aria-controls="mobile-dialog" ref={menu} onClick={() => dialog.current?.showModal()}><Menu/></button>
      <dialog className="menu-dialog" id="mobile-dialog" ref={dialog} aria-label="Main menu" onCancel={e => {e.preventDefault();close()}} onClick={e => { if (e.target === e.currentTarget) close() }}>
        <div className="menu-sheet">
          <div className="menu-title"><span className="brand"><img src={icon} width="34" height="34" alt=""/> Volumix</span><button className="icon-button" type="button" aria-label="Close menu" autoFocus onClick={() => close()}><X/></button></div>
          <nav aria-label="Mobile navigation">{navigation.map(([label,href]) => <a href={href} key={href} onClick={() => {close(false); document.querySelector<HTMLElement>(href)?.focus({preventScroll:true})}}>{label}<ArrowUpRight size={17}/></a>)}<a href={repo}>GitHub<GitFork size={17}/></a></nav>
          <div onClick={() => close(false)}><DownloadLink release={release}/></div>
        </div>
      </dialog>
    </div>
  </header>
}

function ReleaseDetails({ release }: { release: Release }) {
  return <ul className="release-details mono" aria-label="Release details"><li>{releaseLabel(release)}</li><li>{releaseSize(release)}</li><li>{release.tag === fallback.tag ? 'Android 7.0+' : <a href={releases}>Check Android requirements</a>}</li></ul>
}

function DownloadSection({ release }: { release: Release }) {
  const [qr, setQr] = useState<{url:string;img:string} | null>(null)
  useEffect(() => {
    if (release.url === fallback.url) return
    let alive = true
    void import('qrcode').then(({ default: encoder }) => encoder.toDataURL(release.url, { margin:4,width:220,errorCorrectionLevel:'M'})).then(img => { if (alive) setQr({url:release.url,img}) }).catch(() => {})
    return () => { alive = false }
  }, [release.url])
  const image = release.url === fallback.url ? '/assets/download-qr.svg' : qr?.url === release.url ? qr.img : undefined
  return <section className="download-section section" id="download"><div className="shell download-grid">
    <div><img className="download-icon" src={icon} width="64" height="64" alt=""/><h2>Take control<br/>of your sound.</h2><div className="actions"><DownloadLink release={release}/><a className="button secondary" href={releases}>Release notes <ArrowUpRight size={17}/></a></div><ReleaseDetails release={release}/></div>
    {image && <figure className="qr"><img src={image} alt="QR code linking to the official Volumix APK" width="156" height="156" loading="lazy"/><figcaption>Scan with your Android phone</figcaption></figure>}
  </div></section>
}

export function App() {
  const [release, setRelease] = useState(fallback)
  const mixer = useMixer()
  useEffect(() => {
    const controller = new AbortController()
    latestRelease(controller.signal).then(value => { if (!controller.signal.aborted) setRelease(value) })
    return () => controller.abort()
  }, [])
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <div id="top"/>
    <Navigation release={release}/>
    <main id="main">
      <section className="hero">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="label"><span/> Android volume manager</p>
            <h1>Every sound.<br/><em>Under control.</em></h1>
            <p className="intro">Turn down your ringtone without touching your alarm. Set media, calls and system sounds from one place.</p>
            <div className="actions"><DownloadLink release={release}/><a className="button secondary" href="#try">Try the controls <ArrowDown size={17}/></a></div>
            <ReleaseDetails release={release}/>
          </div>
          <MixerPanel mixer={mixer}/>
        </div>
        <div className="shell hero-foot mono"><span><AudioLines size={17}/> SIX ANDROID AUDIO STREAMS</span><a href="#features">Explore Volumix <ArrowDown size={15}/></a></div>
      </section>
      <section className="section master-section" id="features" tabIndex={-1}>
        <div className="shell split">
          <div><p className="label"><span/> 01 / Master control</p><h2>Move them<br/>together.</h2><p className="intro">Set every supported stream to the same percentage in one move. Mute all for a quiet moment, then bring back the mix you had.</p><p className="muted">Android rounds each stream to the steps available on your phone.</p></div>
          <Master mixer={mixer}/>
        </div>
      </section>
      <section className="section presets-section" id="presets" tabIndex={-1}>
        <div className="shell"><div className="preset-heading">
          <div><p className="label"><span/> 02 / Presets</p><h2>Find a level.<br/>Keep it.</h2></div>
          <p className="intro">Start with one of four built-in presets, or save your own mix for the next time you need it. Demo presets stay on this page.</p>
        </div><Presets mixer={mixer}/></div>
      </section>
      <section className="section quick-section" id="quick"><div className="shell split">
        <figure className="quick-visual">
          <div className="quick-head"><AudioLines/> <span>Quick Controls</span></div>
          {[25,50,75,100].map(n => <button type="button" key={n} className="quick-preset mono" aria-pressed={mixer.active === n} onClick={() => mixer.apply(n)}>{n}<small>%</small></button>)}
          <figcaption>Quick screen illustration · controls affect the demo only</figcaption>
        </figure>
        <div><p className="label"><span/> 03 / Quick controls</p><h2>Less hunting.<br/>More listening.</h2><p className="intro">Open the Quick tab for common streams and one-tap presets. Drop to 25% before a call or bring everything back up without digging through Android settings.</p><a className="inline-link" href="#screens">See the interface <ArrowRight size={18}/></a></div>
      </div></section>
      <section className="section notification-section" id="notification"><div className="shell split">
        <div><p className="label"><span/> 04 / Notification controls</p><h2>One swipe<br/>away.</h2><p className="intro">Keep Media, Ring, Alarm and Call controls in your notification drawer. Choose which streams show, hide the compact percentage badge or switch off the mute buttons.</p><p className="muted">Website illustration. It does not request browser permissions or create an Android notification.</p></div>
        <NotificationDemo mixer={mixer}/>
      </div></section>
      <Gallery/>
      <section className="section privacy-section" id="privacy"><div className="shell privacy-grid">
        <div><p className="label"><span/> Permissions</p><h2>What Android<br/>asks for.</h2><p className="intro">In-app volume changes and presets run on your phone. Optional access is for the features below.</p></div>
        <dl>{permissions.map(([title,copy]) => <div key={title}><dt>{title}</dt><dd>{copy}</dd></div>)}</dl>
      </div></section>
      <section className="section install-section" id="install"><div className="shell">
        <p className="label"><span/> Installation</p><h2>From download<br/>to first launch.</h2>
        <ol>{installation.map(([title,copy],i) => <li key={title}><span className="label">0{i + 1}</span><h3>{title}</h3><p>{copy}</p></li>)}</ol>
      </div></section>
      <section className="section faq-section" id="faq" tabIndex={-1}><div className="shell split">
        <div><p className="label"><span/> FAQ</p><h2>Good to know.</h2><a className="inline-link" href={issues}>Report an issue <ArrowUpRight size={17}/></a></div>
        <div>{faq.map(([question,answer]) => <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div>
      </div></section>
      <DownloadSection release={release}/>
    </main>
    <footer className="footer"><div className="shell footer-row">
      <div><a className="brand" href="#top"><img src={icon} width="31" height="31" alt=""/> Volumix</a><p>Developed by Anant Raj</p></div>
      <nav aria-label="Footer"><a href={repo}>GitHub</a><a href={releases}>Releases</a><a href={issues}>Report an issue</a><a href="#privacy">Privacy</a><a href="#top">Back to top <ArrowUp size={15}/></a></nav>
    </div></footer>
  </>
}

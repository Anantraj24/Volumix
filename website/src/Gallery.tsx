import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, AudioLines, Bell, CircleHelp, LayoutGrid, SlidersHorizontal } from 'lucide-react'
import { icon } from './site'

const screens = [
  { name: 'Home', title: 'Volume Manager', details: ['Media', 'Ring', 'Notification', 'Alarm', 'Call', 'System'], kind: 'levels' },
  { name: 'Quick', title: 'Quick Controls', details: ['Media', 'Ring', 'Alarm', 'Call'], kind: 'levels' },
  { name: 'Presets', title: 'Volume Presets', details: ['25%','50%','75%','100%','Create Custom Preset'], kind: 'list' },
  { name: 'Notifications', title: 'Notification Controls', details: ['Media volume', 'Ring volume', 'Alarm volume', 'Call volume', 'Show percentage', 'Show mute'], kind: 'switches' },
  { name: 'Settings', title: 'Settings', details: ['Persistent Notification', 'Notification Controls', 'Manage Custom Presets', 'AMOLED Pure Black', 'About Volumix'], kind: 'list' },
  { name: 'Permissions', title: 'Permission Setup', details: ['Notification permission', 'Do Not Disturb access'], kind: 'list' },
] as const
const values = [68, 48, 48, 70, 58, 32]

export function Gallery() {
  const [index, setIndex] = useState(0)
  const start = useRef<number | null>(null)
  const slide = screens[index] ?? screens[0]
  const move = (diff: number) => setIndex(current => (current + diff + screens.length) % screens.length)
  return <section className="section gallery-section" id="screens">
    <div className="shell split">
      <div>
        <p className="label"><span /> Interface tour</p>
        <h2>A place for<br/>every control.</h2>
        <p className="intro">From the main mixer to the preferences you change once and forget.</p>
        <p className="muted">Illustrations based on the Android interface, not device screenshots.</p>
        <div className="gallery-nav" aria-label="Choose a screen">{screens.map((item, i) =>
          <button type="button" key={item.name} aria-pressed={index === i} onClick={() => setIndex(i)}>{item.name}</button>)}</div>
        <div className="gallery-arrows"><button type="button" className="icon-button" aria-label="Previous screen" onClick={() => move(-1)}><ArrowLeft /></button>
          <span className="mono" aria-live="polite">{String(index + 1).padStart(2, '0')} / {String(screens.length).padStart(2, '0')}</span>
          <button type="button" className="icon-button" aria-label="Next screen" onClick={() => move(1)}><ArrowRight /></button></div>
      </div>
      <div className="device-stage" tabIndex={0} role="group" aria-label="Android interface illustration; use arrow keys to change screen" onKeyDown={event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1) }
      }} onPointerDown={e => { if (e.pointerType === 'touch') start.current = e.clientX }} onPointerCancel={() => { start.current = null }} onPointerUp={e => { if (start.current !== null && Math.abs(e.clientX - start.current) > 40) move(e.clientX < start.current ? 1 : -1); start.current = null }}>
        <div className="device" key={slide.name}>
          <div className="device-top"><img src={icon} alt="" width="28" height="28" loading="lazy" /><span>Volumix</span><AudioLines size={16}/></div>
          <p className="device-title">{slide.title}</p>
          {slide.kind === 'levels' && slide.name === 'Home' && <div className="device-actions"><span>Mute All</span><span>Restore All</span></div>}
          {slide.details.map((detail, i) => <div className="device-row" key={detail}><span>{detail}</span>{slide.kind === 'levels' ? <><span className="mono">{values[i]}%</span><div className="device-meter"><i style={{ width: values[i] + '%' }}/></div></> : slide.kind === 'switches' ? <i className="device-switch"/> : <span className="device-chevron">›</span>}</div>)}
          <div className="device-bottom" aria-hidden="true"><SlidersHorizontal/><LayoutGrid/><Bell/><CircleHelp/></div>
        </div>
      </div>
    </div>
  </section>
}

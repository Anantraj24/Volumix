import { useState, type CSSProperties } from 'react'
import { AlarmClock, Bell, BellRing, Minus, Music2, Phone, Plus, RotateCcw, SlidersHorizontal, Speaker, Volume2, VolumeX } from 'lucide-react'
import { clamp, initialMixer, masterSet, masterValue, muteAll, presetMap, restoreAll, stepLevel, streams, toggleStream, type Levels, type Stream } from './mixerModel'

const config = {
  media: { label:'Media', Icon:Music2 }, ring:{label:'Ring',Icon:BellRing},
  notification:{label:'Notification',Icon:Bell}, alarm:{label:'Alarm',Icon:AlarmClock},
  call:{label:'Call',Icon:Phone}, system:{label:'System',Icon:Speaker},
}
const levels = [25,50,75,100]
const notificationRows = ['media','ring','alarm','call'] as const
const settings = [...notificationRows, 'percent', 'mute'] as const
const settingName = {media:'Media', ring:'Ring', alarm:'Alarm', call:'Call', percent:'Compact percentage', mute:'Mute buttons'}
const defaultOptions = {media:true,ring:true,alarm:true,call:true,percent:true,mute:true}
const fill = (value: number) => ({ '--fill': value + '%' } as CSSProperties)

export function useMixer() {
  const [state, setState] = useState(initialMixer)
  const [active, setActive] = useState<number | 'custom' | null>(null)
  const [custom, setCustom] = useState<Levels | null>(null)
  const update = (key: Stream, level: number) => {
    setState(s => ({ ...s, levels: { ...s.levels, [key]: clamp(level) } }))
    setActive(null)
  }
  const transform = (fn: typeof muteAll) => { setState(fn); setActive(null) }
  return {
    state, active, custom, update,
    reset: () => { setState(initialMixer); setActive(null) },
    mute: () => transform(muteAll),
    restore: () => transform(restoreAll),
    master: (n: number) => transform(s => ({...s, levels:masterSet(n)})),
    apply: (n: number | 'custom') => {
      const values = n === 'custom' ? custom : masterSet(n)
      if (!values) return
      setState(s => ({...s, levels:presetMap(values)}))
      setActive(n)
    },
    save: () => setCustom(presetMap(state.levels)),
  }
}
type Mixer = ReturnType<typeof useMixer>

export function MixerPanel({ mixer }: { mixer: Mixer }) {
  return <div className="mixer" id="try" tabIndex={-1} aria-label="Interactive volume mixer">
    <div className="mixer-top"><span><SlidersHorizontal size={18}/> Volume mixer</span><span className="mono mixer-tag">WEB DEMO</span></div>
    <div className="mixer-rows">{streams.map(key => {
      const { label, Icon } = config[key], value = mixer.state.levels[key]
      return <div className="stream" key={key}>
        <label htmlFor={'level-' + key}><Icon size={16}/> <span>{label}</span></label>
        <input id={'level-' + key} type="range" min="0" max="100" value={value} aria-valuetext={value + '%'} onChange={e => mixer.update(key, e.currentTarget.valueAsNumber)} style={fill(value)}/>
        <span className="mono level" aria-hidden="true">{String(value).padStart(2,'0')}<small>%</small></span>
        <button type="button" title={value ? 'Mute ' + label : 'Unmute ' + label} aria-label={value ? 'Mute ' + label : 'Unmute ' + label} onClick={() => mixer.update(key,toggleStream(key,value))}>{value ? <Volume2 size={17}/> : <VolumeX size={17}/>}</button>
      </div>
    })}</div>
    <div className="mixer-bottom"><p>Interactive preview. Your device volume stays unchanged.</p><button type="button" aria-label="Reset mixer" onClick={mixer.reset}><RotateCcw size={16}/> Reset</button></div>
  </div>
}

export function Master({ mixer }: { mixer: Mixer }) {
  const value = masterValue(mixer.state.levels)
  return <div className="master-control">
    <div className="master-readout"><label className="label" htmlFor="master-volume">Master level</label><span className="mono">{String(value).padStart(2,'0')}<small>%</small></span></div>
    <input id="master-volume" type="range" min="0" max="100" aria-valuetext={value + '%'} value={value} style={fill(value)} onChange={e => mixer.master(e.currentTarget.valueAsNumber)}/>
    <div className="scale mono"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div>
    <div className="small-ctl"><button type="button" onClick={mixer.mute}><VolumeX size={16}/> Mute all</button><button type="button" onClick={mixer.restore}><Volume2 size={16}/> Restore all</button></div>
  </div>
}

export function Presets({ mixer }: { mixer: Mixer }) {
  return <div className="presets">
    <div className="preset-buttons">{levels.map(level => <button key={level} type="button" aria-pressed={mixer.active === level} onClick={() => mixer.apply(level)}><span className="mono">{level}<small>%</small></span><span>{mixer.active === level ? 'Applied' : 'Apply preset'}</span></button>)}</div>
    <div className="preset-bottom"><div className="mini-meters">{streams.map(key => <div key={key}><span>{config[key].label}</span><i style={fill(mixer.state.levels[key])}/><span className="mono">{mixer.state.levels[key]}%</span></div>)}</div>
      <div className="small-ctl"><button type="button" onClick={mixer.save}><Plus size={15}/>{mixer.custom ? 'Replace custom preset' : 'Save demo levels'}</button>{mixer.custom && <button type="button" aria-pressed={mixer.active === 'custom'} onClick={() => mixer.apply('custom')}>Apply custom</button>}</div>
    </div>
  </div>
}

export function NotificationDemo({ mixer }: { mixer: Mixer }) {
  const [options, setOptions] = useState(defaultOptions)
  const [expanded, setExpanded] = useState(true)
  const rows = expanded ? notificationRows.filter(key => options[key]) : (['media'] as const)
  return <div className="notification-demo">
    <div className="notification-toggles" aria-label="Notification display options">{settings.map(key =>
      <label key={key}><input type="checkbox" checked={options[key]} onChange={e => { const checked=e.currentTarget.checked; setOptions(current=>({...current,[key]:checked})) }}/>{settingName[key]}</label>)}</div>
    <div className="notification-sheet" id="notification-preview">
      <div className="notification-label"><Bell size={15}/> Volumix <span className="mono">ILLUSTRATION</span></div>
      <div className="small-ctl"><button type="button" aria-expanded={expanded} aria-controls="notification-rows" onClick={() => setExpanded(!expanded)}>{expanded ? 'Collapse preview' : 'Expand preview'}</button></div>
      <div id="notification-rows">
      {rows.length === 0 && <p className="muted">Enable a stream to show its controls.</p>}
      {rows.map(key => {
        const value = mixer.state.levels[key], { label, Icon } = config[key]
        return <div className="notification-row" key={key}><Icon size={17}/><span>{label}</span><i style={fill(value)}/>{(expanded || options.percent) && <span className="mono">{value}%</span>}
          <button type="button" aria-label={'Decrease ' + label} onClick={() => mixer.update(key,stepLevel(key,value,-1))}><Minus size={17}/></button>
          <button type="button" aria-label={'Increase ' + label} onClick={() => mixer.update(key,stepLevel(key,value,1))}><Plus size={17}/></button></div>
      })}
      </div>
    </div>
  </div>
}

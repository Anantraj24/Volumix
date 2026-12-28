export const streams = ['media','ring','notification','alarm','call','system'] as const
export type Stream = typeof streams[number]
export type Levels = Record<Stream, number>
export const defaultLevels: Levels = {media:75,ring:60,notification:75,alarm:100,call:70,system:50}
const bounds: Levels = {media:15,ring:7,notification:7,alarm:7,call:5,system:7}
export const clamp = (value: number) => Number.isFinite(value) ? Math.min(100, Math.max(0, Math.round(value))) : 0
export const masterValue = (x: Levels) => Math.round((x.media+x.ring+x.notification+x.alarm)/4)
export const masterSet = (value: number): Levels => {
  const n = clamp(value)
  return {media:n, ring:n, notification:n, alarm:n, call:n, system:n}
}
export function presetMap(x: Pick<Levels,'media'|'ring'|'alarm'|'call'>): Levels {
  return {media:clamp(x.media),ring:clamp(x.ring),alarm:clamp(x.alarm),call:clamp(x.call),notification:clamp(x.media),system:clamp(x.media)}
}
export function stepLevel(key: Stream, value: number, delta: -1 | 1) {
  const limit = bounds[key]
  return clamp(Math.max(0, Math.min(limit, Math.round(clamp(value)*limit/100)+delta))*100/limit)
}
export const toggleStream = (key: Stream, value: number) => value > 0 ? 0 : clamp(Math.max(1, Math.floor(bounds[key]/2))*100/bounds[key])
export type MixerState = { levels: Levels; snapshot: Levels | null }
export const initialMixer: MixerState = {levels:defaultLevels,snapshot:null}
export const muteAll = (s: MixerState): MixerState =>
  ({levels:masterSet(0),snapshot:streams.some(key => s.levels[key] > 0) ? {...s.levels} : s.snapshot})
export const restoreAll = (s: MixerState): MixerState => ({levels:s.snapshot ?? defaultLevels,snapshot:null})

import test from 'node:test'
import assert from 'node:assert/strict'
import {clamp,defaultLevels,initialMixer,masterSet,masterValue,muteAll,presetMap,restoreAll,stepLevel,toggleStream} from '../src/mixerModel.ts'
test('clamps slider values and rounds percentages', () => {
  assert.deepEqual([-4,49.8,104,NaN].map(clamp), [0,50,100,0])
})
test('master targets each channel; displayed average excludes call and system', () => {
  assert.deepEqual(Object.values(masterSet(80)), [80,80,80,80,80,80])
  assert.equal(masterValue({...defaultLevels, call:0, system:0}),78)
})
test('preset maps system and notification to media', () => {
  assert.deepEqual(presetMap({media:30,ring:60,alarm:90,call:10}), {media:30,ring:60,notification:30,alarm:90,call:10,system:30})
})
test('mute snapshot survives repeated mute and is cleared on restore', () => {
  const muted = muteAll(muteAll(initialMixer))
  assert.deepEqual(Object.values(muted.levels),[0,0,0,0,0,0])
  assert.deepEqual(restoreAll(muted),initialMixer)
})
test('notification device-step simulation saturates and stream unmute uses midpoint', () => {
  assert.equal(stepLevel('ring',0,-1),0)
  assert.equal(stepLevel('ring',100,1),100)
  assert.equal(stepLevel('ring',43,1),57)
  assert.equal(toggleStream('ring',43),0)
  assert.equal(toggleStream('ring',0),43)
})

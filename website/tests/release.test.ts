import test from 'node:test'
import assert from 'node:assert/strict'
import { fallback, parseRelease, releaseSize } from '../src/release.ts'
import { repo } from '../src/site.ts'
const file=(name:string)=>({name,size:123456,state:'uploaded',browser_download_url:repo + '/releases/download/v3.0/' + name})
const data=(assets: unknown[])=>({tag_name:'v3.0',draft:false,prerelease:false,assets})
test('fallback is the verified stable release asset',()=> {
  assert.match(fallback.url,/Volumix\/releases\/download\/v2\.0\/Volumix_V2\.0_Stable\.apk$/);assert.equal(releaseSize(fallback),'74.4 MB')
})
test('prefers universal over ordinary, rejects split/debug and other origin',()=> {
  assert.deepEqual(parseRelease(data([file('Volumix.apk'),file('Volumix-universal.apk')])),{tag:'v3.0',bytes:123456,url:file('Volumix-universal.apk').browser_download_url})
  assert.equal(parseRelease(data([file('Volumix-arm64-v8a.apk'),file('Volumix-debug.apk'),{...file('Volumix.apk'),browser_download_url:'https://example.org/a.apk'}])),null)
})
test('rejects drafts, prereleases and malformed tags',()=> {
  assert.equal(parseRelease({...data([file('Volumix.apk')]),draft:true}),null)
  assert.equal(parseRelease({...data([file('Volumix.apk')]),prerelease:true}),null)
  assert.equal(parseRelease({...data([file('Volumix.apk')]),tag_name:'../'}),null)
})

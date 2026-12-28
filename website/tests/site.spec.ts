import { expect,test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import jsQR from 'jsqr'
import { fallback } from '../src/release'

test.beforeEach(async ({page})=> {
  await page.route('https://api.github.com/repos/Anantraj24/Volumix/releases/latest', r=>r.fulfill({status:403,body:'rate limited'}))
})

test('verified fallback is consistent and QR decodes to the APK', async ({page})=>{
  await page.goto('/')
  for (const link of await page.getByRole('link',{name:'Download APK'}).all()) await expect(link).toHaveAttribute('href',fallback.url)
  const image=page.getByRole('img',{name:/QR code/})
  await image.scrollIntoViewIfNeeded()
  const pixels=await image.evaluate(async (img: HTMLImageElement)=>{
    await img.decode()
    const canvas=document.createElement('canvas');canvas.width=canvas.height=240
    const ctx=canvas.getContext('2d')!;ctx.drawImage(img,0,0,240,240)
    return Array.from(ctx.getImageData(0,0,240,240).data)
  })
  expect(jsQR(new Uint8ClampedArray(pixels),240,240)?.data).toBe(fallback.url)
})

test('new release updates all buttons and QR and survives reload cache',async({page})=>{
  await page.unroute('https://api.github.com/repos/Anantraj24/Volumix/releases/latest')
  let requests=0
  const url='https://github.com/Anantraj24/Volumix/releases/download/v3.0/Volumix-universal.apk'
  await page.route('https://api.github.com/repos/Anantraj24/Volumix/releases/latest',r=>{
    requests++
    return r.fulfill({json:{tag_name:'v3.0',draft:false,prerelease:false,assets:[{name:'Volumix-universal.apk',size:70000000,browser_download_url:url}]}})
  })
  await page.goto('/')
  for (const link of await page.getByRole('link',{name:'Download APK'}).all()) await expect(link).toHaveAttribute('href',url)
  await expect(page.getByRole('img',{name:/QR code/})).toHaveAttribute('src',/^data:image\/png/)
  await page.reload()
  await expect(page.getByRole('link',{name:'Download APK'}).first()).toHaveAttribute('href',url)
  expect(requests).toBeLessThanOrEqual(2)
})

test('six sliders, mute/restore, master, preset and reset are linked',async({page})=>{
  await page.goto('/')
  const mixer=page.locator('#try')
  for (const slider of await mixer.getByRole('slider').all()) {
    await slider.press('End');await expect(slider).toHaveValue('100');await slider.press('Home');await expect(slider).toHaveValue('0')
    await slider.press('ArrowRight');await expect(slider).toHaveValue('1')
  }
  const media=mixer.getByRole('slider',{name:'Media'})
  await mixer.getByRole('button',{name:'Mute Media',exact:true}).click()
  await expect(media).toHaveValue('0')
  await mixer.getByRole('button',{name:'Unmute Media',exact:true}).click()
  await expect(media).toHaveValue('47')
  await page.getByRole('slider',{name:'Master level'}).press('End')
  await expect(media).toHaveValue('100')
  await page.locator('#features').getByRole('button',{name:'Mute all'}).click()
  await expect(media).toHaveValue('0')
  await page.getByRole('button',{name:'Restore all',exact:true}).click()
  await expect(media).toHaveValue('100')
  for (const value of [25,50,75,100]) {
    const button=page.locator('#presets .preset-buttons button').filter({hasText:String(value)})
    await button.click()
    await expect(media).toHaveValue(String(value))
    await expect(button).toHaveAttribute('aria-pressed','true')
  }
  await page.getByRole('button',{name:'Save demo levels'}).click()
  await mixer.getByRole('button',{name:'Reset mixer'}).click()
  await expect(media).toHaveValue('75')
  await page.getByRole('button',{name:'Apply custom'}).click()
  await expect(media).toHaveValue('100')
})

test('notifications, keyboard gallery, FAQ and mobile menu',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/')
  await page.getByRole('button',{name:'Open menu'}).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button',{name:'Open menu'})).toBeFocused()
  await page.getByRole('button',{name:'Open menu'}).click()
  await page.getByRole('navigation',{name:'Mobile navigation'}).getByRole('link',{name:'Presets'}).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(page).toHaveURL(/#presets$/)
  const n=page.locator('#notification')
  await n.getByRole('checkbox',{name:'Alarm'}).uncheck()
  await expect(n.getByRole('button',{name:'Increase Alarm'})).toHaveCount(0)
  await n.getByRole('button',{name:'Decrease Media'}).click()
  await expect(page.locator('#level-media')).toHaveValue('67')
  await n.getByRole('button',{name:'Collapse preview'}).click()
  await expect(n.getByRole('button',{name:'Decrease Ring'})).toHaveCount(0)
  await n.getByRole('checkbox',{name:'Compact percentage'}).uncheck()
  await expect(n.getByText('67%')).toHaveCount(0)
  await n.getByRole('checkbox',{name:'Mute buttons'}).uncheck()
  await expect(n.getByRole('button',{name:/mute media/i})).toHaveCount(0)
  const gallery=page.locator('#screens')
  await gallery.getByRole('button',{name:'Next screen'}).click()
  await expect(gallery.getByText('Quick Controls',{exact:true})).toBeVisible()
  await gallery.getByRole('group').press('ArrowRight')
  await expect(gallery.getByText('Volume Presets')).toBeVisible()
  await page.locator('summary').filter({hasText:'Does Volumix work offline?'}).click()
  await expect(page.getByText(/controls use Android’s local audio/)).toBeVisible()
  expect(await page.locator('html').evaluate(el=>getComputedStyle(el).scrollBehavior)).toBe('auto')
})

test('15 widths without overflow, missing images or page errors',async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto('/')
  for(const width of [320,360,375,390,412,430,768,820,1024,1280,1366,1440,1536,1920,2560]){
    await page.setViewportSize({width,height:900})
    expect(await page.locator('html').evaluate(el=>el.scrollWidth),String(width)).toBeLessThanOrEqual(width)
  }
  for(const image of await page.locator('img:visible').all()){await image.scrollIntoViewIfNeeded();await expect.poll(()=>image.evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBeGreaterThan(0)}
  expect(errors).toEqual([])
})

test('axe at laptop and mobile',async({page})=>{
  await page.goto('/')
  for(const width of [390,1440]){
    await page.setViewportSize({width,height:900})
    const {violations}=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
    expect(violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([])
  }
})

test('capture rendered screenshots',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/')
  const folder=process.env.SHOT_DIR ?? '/tmp/volumix-shots'
  await page.locator(".qr img").evaluate(async (img: HTMLImageElement) => { img.loading = "eager"; await img.decode() })
  for (const [name,width,height] of [['desktop',1440,900],['laptop',1366,900],['mobile',390,844],['tablet',820,1000]] as const){
    await page.setViewportSize({width,height})
    await page.screenshot({path:folder+'/'+name+'-hero.png'})
    if(name==='mobile'||name==='desktop') await page.screenshot({path:folder+'/'+name+'-full.png',fullPage:true})
  }
  await page.setViewportSize({width:1440,height:900})
  for (const id of ['try','presets','notification','download']) await page.locator('#'+id).screenshot({path:folder+'/'+id+'.png'})
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>window.scrollTo(0,0));await page.getByRole('button',{name:'Open menu'}).click()
  await page.screenshot({path:folder+'/mobile-menu.png'})
})

test('touch slider and gallery swipe, landscape and zoom',async({browser})=>{
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,baseURL:'http://127.0.0.1:4191',reducedMotion:'reduce'})
  try {
    const page=await context.newPage()
    await page.route('https://api.github.com/repos/Anantraj24/Volumix/releases/latest',r=>r.abort())
    await page.goto('/')
    const media=page.locator('#level-media')
    await media.scrollIntoViewIfNeeded()
    const box=await media.boundingBox()
    if(!box) throw new Error('Missing slider')
    await page.touchscreen.tap(box.x+box.width*.28,box.y+box.height*.5)
    expect(Number(await media.inputValue())).toBeLessThan(50)
    const gallery=page.locator('.device-stage')
    await gallery.scrollIntoViewIfNeeded()
    const bounds=await gallery.boundingBox()
    if(!bounds) throw new Error('Missing gallery')
    const client=await context.newCDPSession(page)
    const cy=Math.round(bounds.y+bounds.height*.45), x=Math.round(bounds.x+bounds.width*.8)
    await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:cy}]})
    await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-95,y:cy}]})
    await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await expect(gallery.getByText('Quick Controls',{exact:true})).toBeVisible()
    await page.setViewportSize({width:844,height:390})
    expect(await page.locator('html').evaluate(el=>el.scrollWidth)).toBeLessThanOrEqual(844)
    // A 200% desktop zoom yields half the CSS viewport width.
    await page.setViewportSize({width:422,height:390})
    expect(await page.locator('html').evaluate(el=>el.scrollWidth)).toBeLessThanOrEqual(422)
    await client.send('Emulation.setPageScaleFactor',{pageScaleFactor:2})
    expect(await page.evaluate(()=>window.visualViewport?.scale)).toBe(2)
    expect(await page.locator('html').evaluate(el=>el.scrollWidth)).toBeLessThanOrEqual(422)
  } finally {await context.close()}
})

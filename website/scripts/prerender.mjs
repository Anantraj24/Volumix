import { readFile, rm, writeFile } from 'node:fs/promises'
import { markup } from '../.prerender/prerender.js'

const index = new URL('../dist/index.html', import.meta.url)
const template = await readFile(index, 'utf8')
const root = '<div id="root"></div>'
if (!template.includes(root)) throw new Error('Missing root in build output')
await writeFile(index, template.replace(root, () => '<div id="root">' + markup + '</div>'))
await rm(new URL('../.prerender/', import.meta.url), { recursive: true, force: true })

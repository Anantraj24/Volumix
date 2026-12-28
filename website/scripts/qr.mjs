import qr from 'qrcode'
import { fallback } from '../src/release.ts'

await qr.toFile(new URL('../public/assets/download-qr.svg', import.meta.url).pathname, fallback.url, {
  margin: 4, width: 216, errorCorrectionLevel: 'M',
})

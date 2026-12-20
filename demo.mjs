import { execFileSync } from 'node:child_process'
import { fitImage } from './index.mjs'
import { writeFileSync, mkdtempSync } from 'node:fs'
const source = execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'testsrc=size=240x160',
  '-frames:v', '1', '-threads', '1', '-c:v', 'png', '-f', 'image2pipe', '-'])
const path = mkdtempSync('demo-') + '/fit.png'
writeFileSync(path, fitImage({ source, width: 360, height: 640 }), { flag: 'wx' })
console.log('Padded PNG, 360 x 640:', path)

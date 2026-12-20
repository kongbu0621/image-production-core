import { execFileSync } from 'node:child_process'

const options = { timeout: 60_000, maxBuffer: 80 * 1024 * 1024 }
const validSize = n => Number.isSafeInteger(n) && n > 0 && n <= 4096

function checkPng(bytes, width, height) {
  if (!Buffer.isBuffer(bytes) || bytes.length < 33 ||
      bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
    throw new TypeError('expected PNG bytes')
  }
  const w = bytes.readUInt32BE(16)
  const h = bytes.readUInt32BE(20)
  if (!validSize(w) || !validSize(h) || (width && (width !== w || height !== h))) {
    throw new RangeError('unexpected PNG dimensions')
  }
  execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-f', 'png_pipe', '-i', 'pipe:0',
    '-frames:v', '1', '-f', 'null', '-'], { ...options, input: bytes })
}

// This local operation accepts a single still and pads the image to fit.
export function fitImage({ source, width, height }) {
  if (!validSize(width) || !validSize(height)) throw new RangeError('invalid canvas')
  checkPng(source)
  const filter = 'scale=' + width + ':' + height + ':force_original_aspect_ratio=decrease,' +
    'pad=' + width + ':' + height + ':(ow-iw)/2:(oh-ih)/2,setsar=1'
  const png = execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-f', 'png_pipe', '-i', 'pipe:0',
    '-vf', filter, '-frames:v', '1', '-threads', '1', '-c:v', 'png', '-f', 'image2pipe', '-'],
    { ...options, input: source })
  checkPng(png, width, height)
  return png
}

// A provider advertises its reference limit and returns the rendered PNG.
export async function generateImage({ prompt, width, height, references = [] }, provider) {
  if (typeof prompt !== 'string' || !prompt.trim()) throw new TypeError('missing prompt')
  if (!validSize(width) || !validSize(height)) throw new RangeError('invalid canvas')
  if (!Array.isArray(references) || !Number.isSafeInteger(provider?.maxReferences) ||
      references.length > provider.maxReferences || typeof provider.render !== 'function') {
    throw new RangeError('unsupported image request or reference count')
  }
  for (const ref of references) checkPng(ref)
  const png = await provider.render({ prompt, width, height, references: references.map(b => Buffer.from(b)) })
  checkPng(png, width, height)
  return png
}

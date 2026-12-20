import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { fitImage, generateImage } from './index.mjs'
const source = execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'color=red:s=40x20',
  '-frames:v', '1', '-threads', '1', '-c:v', 'png', '-f', 'image2pipe', '-'])
const request = { width: 40, height: 20, prompt: 'red', references: [source] }

test('fit keeps the centre and pads the top', () => {
  const png = fitImage({ source, width: 40, height: 40 })
  const rgb = execFileSync('ffmpeg', ['-v', 'error', '-i', '-', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], {input: png})
  assert.equal(rgb.length, 40 * 40 * 3)
  assert.equal(rgb[0], 0)
  assert.ok(rgb[20 * 40 * 3] > 220)
})
test('provider sees every reference and cannot mutate input via a copy', async () => {
  const out = await generateImage(request, { maxReferences: 1, render({ references }) {
    assert.deepEqual(references, [source])
    references[0].fill(0)
    return source
  } })
  assert.equal(out[0], 137)
})
test('cannot silently drop references, prompt, or dimensions', async () => {
  const provider = { maxReferences: 1, render: () => source }
  await assert.rejects(generateImage(request, { maxReferences: 0, render: assert.fail }), /unsupported/)
  await assert.rejects(generateImage({ ...request, prompt: ' ' }, provider), /prompt/)
  await assert.rejects(generateImage({ ...request, width: 10 }, provider), /dimensions/)
  await assert.rejects(generateImage(request, { ...provider, render: () => Buffer.from('wrong') }), /PNG/)
  assert.throws(() => fitImage({ source, width: -1, height: 10 }), /canvas/)
})

// Record an explainer as an animated GIF for the README, where JavaScript cannot run.
//
//   npm i --no-save playwright-core        (once, with a Chromium that playwright-core can launch)
//   node site/record.mjs brd-to-production
//   node site/record.mjs issue-triage --width 640 --fps 8 --speed 1.5
//
// Needs python3 with Pillow to assemble the GIF. Set CHROME_PATH to use a specific browser.
// Frames come from window.__explainer.setT, so the output is the same on every run.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { width: { type: 'string', default: '720' }, fps: { type: 'string', default: '8' }, speed: { type: 'string', default: '1.5' }, out: { type: 'string' } },
})
const [name] = positionals
if (!name || positionals.length !== 1 || !/^[a-z-]+$/.test(name)) throw Error('Usage: node site/record.mjs <explainer-name> [--width 720] [--fps 8] [--speed 1.5]')
const { chromium } = await import('playwright-core')
const fps = Number(values.fps), speed = Number(values.speed), width = Number(values.width)
const source = resolve('docs/explainer', name + '.html')
const output = resolve(values.out ?? join('docs/explainer', name + '.gif'))
const frames = mkdtempSync(join(tmpdir(), 'arnstack-frames-'))
try {
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {})
  const page = await browser.newPage({ viewport: { width: 900, height: 1100 }, colorScheme: 'light', reducedMotion: 'no-preference' })
  await page.goto('file://' + source)
  await page.waitForFunction(() => window.__explainer)
  const total = await page.evaluate(() => window.__explainer.TOTAL)
  const step = speed * 1000 / fps
  let count = 0
  for (let ms = 0; ms < total; ms += step, count++) {
    await page.evaluate(t => window.__explainer.setT(t), ms)
    const clip = await page.evaluate(() => {
      const a = document.querySelector('.stage').getBoundingClientRect()
      return { x: Math.floor(a.x), y: Math.floor(a.y), width: Math.ceil(a.width), height: Math.ceil(a.height) }
    })
    await page.screenshot({ path: join(frames, String(count).padStart(5, '0') + '.png'), clip })
  }
  await browser.close()
  mkdirSync(resolve(output, '..'), { recursive: true })
  execFileSync('python3', ['-c', `
import sys, glob
from PIL import Image
frames, out, width, ms = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
files = sorted(glob.glob(frames + '/*.png'))
imgs = []
for f in files:
    im = Image.open(f).convert('RGB')
    h = round(im.height * width / im.width)
    imgs.append(im.resize((width, h), Image.LANCZOS))
# One shared palette keeps colours stable between frames.
sample = Image.new('RGB', (width, imgs[0].height * min(len(imgs), 24)))
for i, im in enumerate(imgs[:: max(1, len(imgs) // 24)][:24]):
    sample.paste(im, (0, i * im.height))
pal = sample.quantize(colors=48, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
frames_p = [im.quantize(palette=pal, dither=Image.Dither.NONE) for im in imgs]
frames_p[0].save(out, save_all=True, append_images=frames_p[1:], duration=ms, loop=0, optimize=True, disposal=1)
`, frames, output, String(width), String(Math.round(1000 / fps))])
  console.log(`${output}: ${count} frames`)
} finally {
  rmSync(frames, { recursive: true, force: true })
}

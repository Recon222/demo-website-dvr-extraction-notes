// What the phone's camera "sees" during capture: a close view of a fictional recorder's monitor
// with its on-screen clock across the middle, where the app's clock-reading box sits. Chromium
// plays this still as the camera feed, so the app's real viewfinder and OCR run on it.
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'

/**
 * The recorder's clock. The script reaches the clock capture about 49 s after the wall clock in
 * fixtures/job.mjs starts, so this reads two minutes fast, give or take a second.
 */
export const DVR_CLOCK = '2026-03-26 14:38:49'

const CAMERA_HTML = `<!doctype html><meta charset="utf-8"><style>
  html,body{margin:0;background:#000}
  .frame{position:relative;width:720px;height:1280px;overflow:hidden;background:#07090b;font-family:"DejaVu Sans Mono","Liberation Mono",monospace}
  /* the monitor, held square-on so the clock band reads cleanly */
  .monitor{position:absolute;left:-70px;top:170px;width:860px;height:940px;background:#1b2126;border:26px solid #0d0f11;border-radius:14px;box-shadow:0 0 120px rgba(90,140,170,.18),inset 0 0 60px rgba(0,0,0,.6)}
  .view{position:absolute;inset:0;background:
    linear-gradient(180deg,rgba(0,0,0,.0) 0%,rgba(0,0,0,.35) 100%),
    linear-gradient(115deg,#59646b 0%,#3d474d 38%,#2a3237 62%,#3a4247 100%)}
  .floor{position:absolute;left:0;right:0;top:56%;bottom:0;background:linear-gradient(180deg,#4c555a,#272d31)}
  .shelf{position:absolute;background:linear-gradient(180deg,#232a2e,#171c1f);box-shadow:0 8px 20px rgba(0,0,0,.4)}
  .door{position:absolute;right:70px;top:70px;width:150px;height:330px;background:linear-gradient(180deg,#aebfc6,#74858d);opacity:.55;border:6px solid #20272b}
  .counter{position:absolute;left:120px;top:640px;width:460px;height:120px;background:linear-gradient(180deg,#6b5a45,#3d3327);transform:skewX(-12deg)}
  .scan{position:absolute;inset:0;background:repeating-linear-gradient(180deg,rgba(255,255,255,.035) 0 2px,rgba(0,0,0,.05) 2px 4px)}
  .osd{position:absolute;color:#f4f6f7;text-shadow:0 0 2px #000,2px 2px 0 #000,-1px -1px 0 #000;letter-spacing:1px}
  .bar{position:absolute;left:0;right:0;top:392px;height:104px;background:#0a0c0e}
  .clock{left:0;right:0;top:418px;line-height:52px;text-align:center;font-size:40px;font-weight:700;text-shadow:none;letter-spacing:2px}
  .cam{left:150px;top:36px;font-size:26px}.rec{right:130px;top:36px;font-size:26px;color:#ff5a4f}
  .brand{left:150px;bottom:32px;font-size:24px;opacity:.8}
  .glare{position:absolute;inset:0;background:radial-gradient(ellipse at 78% 12%,rgba(255,255,255,.10),transparent 42%)}
  .vignette{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(0,0,0,.55) 100%)}
</style>
<div class="frame"><div class="monitor"><div class="view">
  <div class="door"></div><div class="floor"></div>
  <div class="shelf" style="left:60px;top:300px;width:250px;height:380px"></div>
  <div class="shelf" style="left:360px;top:360px;width:200px;height:300px"></div>
  <div class="counter"></div><div class="scan"></div>
  <div class="osd cam">CAM 03  TILL</div><div class="osd rec">● REC</div>
  <div class="bar"></div><div class="osd clock">${DVR_CLOCK}</div>
  <div class="osd brand">HALDEN HN-808</div>
  <div class="glare"></div></div></div><div class="vignette"></div></div>`

/** Render the camera still and wrap it as the MJPEG file Chromium accepts as a fake camera. */
export async function buildCameraFeed(browser, workDir) {
  const page = await browser.newPage({ viewport: { width: 720, height: 1280 } })
  await page.setContent(CAMERA_HTML)
  const png = join(workDir, 'camera.png')
  await page.screenshot({ path: png })
  await page.close()
  const feed = join(workDir, 'camera.mjpeg')
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-loop', '1', '-i', png, '-frames:v', '30', '-r', '30', '-q:v', '2', '-pix_fmt', 'yuvj420p', '-f', 'mjpeg', feed])
  return feed
}

import { useEffect, useRef } from 'react'

// All points are measured on the 1672 × 941 photograph. The two planes
// meet at the rear quarter panel and recede towards the same vanishing point.
const silhouette = [
  [987,556],[996,550],[994,527],[1000,507],[1017,499],[1029,498],[1022,497],
  [1022,481],[1025,479],[1043,479],[1046,482],[1080,425],[1091,418],[1106,412],
  [1121,410],[1129,397],[1155,394],[1198,394],[1229,393],[1329,391],[1408,394],
  [1442,397],[1458,414],[1484,421],[1512,452],[1553,505],[1579,549],[1586,565],
  [1590,633],[1603,640],[1603,651],[1597,659],[1590,684],[1582,688],
  [1506,696],[1503,716],[1494,733],[1480,739],[1436,740],[1424,720],[1420,703],
  [1320,705],[1284,704],[1261,713],[1223,718],[1202,702],[1167,697],[1153,692],
  [1150,718],[1137,742],[1109,744],[1098,732],[1090,708],[1086,661],
  [1048,637],[1046,647],[1036,655],[1020,654],[1012,647],[1007,619],[1006,592],[998,581],[990,578],
]
const cutout = 'polygon(' + silhouette.map(([x,y]) => (x / 16.72) + '% ' + (y / 9.41) + '%').join(',') + ')'
const ramp = (n: number, a: number, b: number) => Math.max(0, Math.min(1,(n-a)/(b-a)))
function ease(n: number, a: number, b: number) {
  const p = ramp(n,a,b)
  return p*p*(3-2*p)
}

function reverse(distance: number, ratio: number, side: boolean) {
  const x = 841 * ratio, y = 441 * ratio
  const slope = .15
  const u = side ? distance / ((1152 + slope * 650) * ratio - x - slope*y) : 0
  const v = slope * u
  const w = side ? -(x*u + y*v) : distance
  // Perspective projection of each plane as it reverses towards the lens.
  const move = [
    1-x*u, -y*u, 0, -u,
    -x*v, 1-y*v, 0, -v,
    0,0,1,0,
    -x*w,-y*w,0,1-w,
  ]
  const turn = Math.pow(Math.max(0, distance - .22), 2)
  return 'translate(' + turn*2500*ratio + 'px,' + turn*390*ratio + 'px) matrix3d(' + move.join(',') + ')'
}

// One brief establishing shot. Any interaction gives the camera back to
// the scroll timeline immediately, including while the first frame loads.
export function openingShot(view: HTMLElement) {
  const prefersStill = matchMedia('(prefers-reduced-motion: reduce)')
  if (location.hash || window.scrollY > 0 || prefersStill.matches || !view.animate) return
  const shots: Animation[] = []
  const expose = (selector: string, frames: Keyframe[], duration: number, delay = 0) => {
    view.querySelectorAll<HTMLElement>(selector).forEach(layer => {
      shots.push(layer.animate(frames, { duration, delay, fill: 'backwards', easing: 'cubic-bezier(.18,.68,.26,1)' }))
    })
  }

  expose('.ns-night', [
    { transform: 'scale(1.055)', filter: 'brightness(.58) blur(3px)' },
    { transform: 'scale(1.018)', filter: 'brightness(.97) blur(0px)', offset: .52 },
    { transform: 'scale(1)', filter: 'brightness(1) blur(0px)' },
  ], 1850)
  expose('.ns-lamps', [{opacity: 0}, {opacity: 1, offset: .38}, {opacity: .38, offset: .51}, {opacity: .88}], 680)
  expose('.ns-tail', [{filter: 'brightness(.35)'}, {filter: 'brightness(3)', offset: .44}, {filter: 'brightness(1)'}], 1050, 340)
  const titles = ['.ns-intro .ns-kicker', '.ns-intro h1', '.ns-intro .ns-text', '.ns-voice', '.ns-foot']
  titles.forEach((selector, i) => {
    expose(selector, [
      { opacity: .04, transform: 'translateY(14px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], 670, 70 + i * 97)
  })

  const events = ['scroll', 'keydown', 'pointerdown', 'wheel', 'hashchange', 'touchstart']
  const stop = () => {
    shots.forEach(shot => shot.cancel())
    events.forEach(name => window.removeEventListener(name, stop))
    prefersStill.removeEventListener('change', stop)
  }
  events.forEach(name => window.addEventListener(name, stop, { passive: true }))
  prefersStill.addEventListener('change', stop)
  shots[0].onfinish = stop
  return stop
}

export function sceneController(view: HTMLDivElement) {
  const fore = view.querySelector<HTMLElement>('.ns-wagon-side')!
  const rear = view.querySelector<HTMLElement>('.ns-wagon-back')!
  const lot = view.querySelector<HTMLElement>('.ns-lot')!
  let past = false
  return (t: number, position: number) => {
    const css = view.style
    const feature = t === 1
    // Revisit the captured still at the rear lot and again in the report.
    const still = Math.max(ease(position,2.5,3.8) * (1-ease(position,4.2,5.5)),
      ease(position,5.6,6.1) * (1-ease(position,7.2,8.3)))
    css.setProperty('--ns-still', String(Math.max(still, 1-ease(t,0,.055))))
    css.setProperty('--ns-lens', String(Math.max(0,Math.sin((position-1)*1.5)) * .08))
    if (past && feature) return
    past = feature
    const time = view.querySelector('time')
    if (time) time.textContent = t < .045 ? '02:14:58' : t < .22 ? '02:14:59' : '02:15:00'
    const distance = .89 * Math.pow(ramp(t,.075,.43), 1.45)
    css.setProperty('--ns-depart', String(distance))
    css.setProperty('--ns-brake', String(ease(t,0,.07) * (1-ease(t,.11,.21))))
    css.setProperty('--ns-car', String(1 - ease(t,.4,.425)))
    css.setProperty('--ns-shutter', String(ease(t,.377,.41) * (1-ease(t,.41,.465))))
    css.setProperty('--ns-shrink', String(ease(t,.394,.52)))
    css.setProperty('--ns-photo', String(ease(t,.372,.402) * (1-ease(t,.54,.615))))
    css.setProperty('--ns-open', String(ease(t,.39,.53)))
    if (distance < .89) {
      const ratio = lot.offsetWidth / 1672
      fore.style.transform = reverse(distance,ratio,true)
      rear.style.transform = reverse(distance,ratio,false)
    }
  }
}

function Rain({ still }: {still: boolean}) {
  const layer = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = layer.current!
    const ctx = canvas.getContext('2d')
    if (still || !ctx) return
    const drops = Array.from({length: 370}, () => ({
      x: Math.random(), y: Math.random(), z: Math.random(), end: .6 + .4 * Math.random(),
    }))
    let width = 0, height = 0, frame = 0, then = 0
    function resize() {
      const box = canvas.getBoundingClientRect()
      const scale = Math.min(1.5, window.devicePixelRatio || 1, 1680 / box.width)
      width = canvas.width = box.width * scale
      height = canvas.height = box.height * scale
    }
    function rain(now: number) {
      frame = requestAnimationFrame(rain)
      if (now-then < 39 || !width || !height) return
      const dt = Math.min(70,now-then) / 1000
      then = now
      ctx!.clearRect(0,0,width,height)
      ctx!.strokeStyle = '#efefdf'
      const drift = .021 + Math.sin(now * .00065) * .032
      for (const p of drops) {
        const scale = .6 + 1.5 * p.z
        p.y += dt * scale * .62
        p.x += dt * scale * drift * .35
        if (p.y > p.end + .08) {
          p.y = -.04
          p.x = Math.random()
        }
        const x = p.x * width, y = p.y * height
        const length = height * .013 * scale
        ctx!.lineWidth = .32 + .52 * p.z
        ctx!.globalAlpha = (.045 + .14 * p.z) * (.5 + .5*p.x)
        ctx!.beginPath()
        if (p.y <= p.end) {
          ctx!.moveTo(x, y)
          ctx!.lineTo(x - drift * length, y - length)
        } else {
          const radius = height * (p.y - p.end) * .086
          ctx!.ellipse(x, p.end * height, radius, radius * .22, 0, 0, Math.PI * 2)
        }
        ctx!.stroke()
      }
    }
    const watch = new ResizeObserver(resize)
    watch.observe(canvas)
    resize()
    frame = requestAnimationFrame(rain)
    return () => { watch.disconnect(); cancelAnimationFrame(frame) }
  }, [still])
  return <canvas ref={layer} className="ns-rain" />
}

export function Night({still}: {still: boolean}) {
  return <div className="ns-night" aria-hidden>
    <div className="ns-lot">
      <img src="/showcase/empty.webp" alt=""/>
      <div className="ns-pool"/>
      <img src="/showcase/hero.webp" className="ns-parked" alt="" fetchPriority="high"/>
      <div className="ns-lamps"/>
      <div className="ns-wagon-side">
        <div className="ns-wagon" style={{clipPath:cutout}}/>
      </div>
      <div className="ns-wagon-back">
        <div className="ns-wagon" style={{clipPath:cutout}}/>
        <div className="ns-tail ns-tail-l"/>
        <div className="ns-tail ns-tail-r"/>
        <div className="ns-reverse"/>
      </div>
    </div>
    <Rain still={still}/>
    <div className="ns-shade" />
    <div className="ns-flash" />
  </div>
}

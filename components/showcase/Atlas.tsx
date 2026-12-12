import { memo, type CSSProperties } from 'react'

// Pairs of ridge endpoints in the printed map's own coordinate system.
// Nesting leaves lets every unopened fold move with its neighbour.
const creases = [
  [741, 449, 624, 892],
  [843, 430, 894, 747],
  [906, 334, 977, 636],
  [1002, 364, 1110, 679],
  [1067, 214, 1170, 503],
  [1155, 254, 1270, 551],
  [1221, 147, 1299, 410],
  [1309, 186, 1413, 452],
  [1357, 76, 1429, 298],
  [1474, 121, 1542, 359],
  [1503, 14, 1542, 359],
  [1642, 68, 1542, 359],
]

const pos = (x: number, y: number) => `${x / 16.72}% ${y / 9.41}%`

function Leaf({ n }: { n: number }) {
  const [x, y, a, b] = creases[n]
  const [u, v, c, d] = creases[n + 1]
  const corners = [pos(x-1, y), pos(u+1, v), pos(c+1, d)]
  if (!n) corners.push(pos(729, 823), pos(669, 936), pos(623, 904))
  if (n === 3) corners.push(pos(1194, 501))
  if (n === 5) corners.push(pos(1319, 407))
  corners.push(pos(a-1, b))
  return (
    <div className="fg-leaf" style={{
      transformOrigin: pos(x, y),
      '--fold': `rotate3d(${a-x}, ${b-y}, 0, ${n % 2 ? 99 : -91}deg)`,
      animationDelay: `${n * 93}ms`,
    } as CSSProperties}>
      <div className="fg-face" style={{clipPath: `polygon(${corners.join(',')})`}} />
      {n < creases.length - 2 && <Leaf n={n + 1} />}
    </div>
  )
}

const stops = [[656,801],[746,745],[820,643],[969,572],[1101,480],[1149,429],[1233,369],[1274,269],[1375,258],[1418,199],[1476,206],[1530,121],[1621,74]]
const stroke = 'M642 821 C659 777 699 762 746 745 S807 742 815 683 L820 643 Q848 625 916 591 Q943 577 969 572 C966 520 944 471 986 478 Q1048 488 1101 480 C1127 455 1130 418 1149 429 C1187 384 1164 402 1217 402 Q1229 400 1233 369 C1238 337 1232 307 1253 272 Q1268 267 1274 269 L1360 294 Q1375 275 1375 258 Q1381 213 1395 198 Q1444 206 1476 206 C1498 208 1508 145 1530 121 L1621 74'

export const Atlas = memo(function Atlas() {
  return (
    <div className="fg-atlas" aria-hidden="true">
      <div className="fg-accordion"><Leaf n={0} /></div>
      <svg className="fg-ink" viewBox="0 0 1672 941">
        <path d={stroke} pathLength={1} fill="none" stroke="currentColor" strokeWidth="10" strokeLinejoin="round" />
        {stops.map(([x, y], i) => (
          <circle key={x} cx={x} cy={y} r={11.5} fill="currentColor" style={{animationDelay: `${820 + i*83}ms`}} />
        ))}
      </svg>
      <img className="fg-print" alt="" src="/showcase/hero.webp" width="1672" height="941" fetchPriority="high" />
      <i className="fg-endpoint" />
    </div>
  )
})

// One continuous route, with three consecutive stops visible on each spread.
export function Route() {
  return (
    <svg className="fg-line" aria-hidden="true" viewBox="0 0 1440 810" preserveAspectRatio="none">
      <path d="M-60 699 H335 Q386 699 422 663 L625 460 Q661 424 717 424 H868 Q900 424 929 395 L1355 -31" fill="none" stroke="currentColor" strokeWidth="13" pathLength={1} />
    </svg>
  )
}

export function Asterisk() {
  return (
    <svg viewBox="0 0 40 40" width="1em" height="1em" aria-hidden="true" className="fg-star">
      <path d="M20 1V39M1 20H39M6.6 6.6L33.4 33.4M6.6 33.4L33.4 6.6" stroke="currentColor" strokeWidth="5"/>
    </svg>
  )
}

export function Arrow({ way = 'next' }: { way?: 'next' | 'prev' | 'down' | 'out' | 'up' }) {
  return (
    <svg aria-hidden="true" className={`fg-arrow fg-${way}`} viewBox="0 0 20 20" width="1em" height="1em">
      <path d="M2 10H18 M11 3L18 10L11 17" stroke="currentColor" strokeWidth="1.8" fill="none"/>
    </svg>
  )
}

function Report() {
  return (
    <div className="fg-report" aria-hidden="true">
      <header><Asterisk/> DVREN <small>Sample</small></header>
      <h3>DVR Extraction Notes</h3>
      <div>01 &nbsp; / &nbsp; Location</div>
      <b>Rear entrance</b>
      <div>02 &nbsp; / &nbsp; Time offset</div>
      <b>16:04:43 <small>DVR</small></b>
      <b>16:02:43 <small>Actual</small></b>
      <div>Difference &nbsp; +00:02:00</div>
      <div>03 &nbsp; / &nbsp; Media</div>
      <i/><i/><i/><i/>
    </div>
  )
}

// Printed inserts use the same measurements as the fold-out guide. The
// imagery stays supplemental so a visitor can read each spread without it.
function Stationery({slug}: {slug: string}) {
  switch (slug) {
    case 'cases-locations':
      return <div className="fg-files"><div>02</div><div>01</div></div>
    case 'import':
      return (
        <div className="fg-slip">
          <div><Asterisk/> Request</div>
          <strong>26-004417</strong>
          <div>Location</div>
          <strong>Main Street</strong>
          <div>Time range</div>
          <strong>02:00 – 02:30</strong>
        </div>
      )
    case 'notes':
      return <div className="fg-notepad"><i /></div>
    case 'evidence-capture':
      return <div className="fg-film"><i/><i/><i/></div>
    case 'secure-export':
      return <div className="fg-envelope"><span/><span/></div>
    case 'settings':
      return (
        <div className="fg-stencil">
          {['1', '2', '3', '4', '5'].map(n => <span key={n}>{n}</span>)}
        </div>
      )
    case 'on-device':
      return <div className="fg-back"><Asterisk /></div>
    default: return null
  }
}
export function Insert({ slug }: {slug: string}) {
  if (slug === 'reports') return <Report/>
  if (slug !== 'location' && slug !== 'time-calibration') {
    return <div className="fg-inserted" aria-hidden="true"><Stationery slug={slug} /></div>
  }
  const clock = slug === 'time-calibration'
  return (
    <svg viewBox="-250 -250 500 500" className="fg-insert" fill="none" stroke="currentColor" aria-hidden="true">
      {[182,215,224,228,236].map(n => <circle key={n} r={n}/>)}
      {Array.from({length:120}, (_,i) =>
        <path key={i} d={`M0 -214 V${i % 10 === 0 ? -184 : i % 2 ? -207 : -200}`} strokeWidth={i % 10 === 0 ? 3 : 1} transform={`rotate(${i*3})`}/>
      )}
      {clock ? <>
        {Array.from({length:12}, (_,i) => <text key={i} textAnchor="middle" fill="currentColor" stroke="none" fontSize={28} fontFamily="M" x={Math.sin(i*Math.PI/6)*154} y={-Math.cos(i*Math.PI/6)*154+10}>{i || 12}</text>)}
        <path d="M89 53L0 0L60 -162" strokeWidth="8"/>
        <path d="M0 0L95 -179" stroke="#ce2813" strokeWidth="5"/>
      </> : <>
        <path d="M-174 0H174 M0 174V-174 M-125 -125L125 125 M125 -125L-125 125"/>
        <path d="M0 -176 L22 -23 L174 0 L24 22 L0 176 L-25 22 L-174 0 L-24 -24Z" strokeWidth="2"/>
        <path d="M0 -176V0L22 -23Z" fill="currentColor"/>
        <path d="M174 0H0L24 22Z" fill="currentColor"/>
        <path d="M0 176V0L-25 22Z" fill="currentColor"/>
        <path d="M-174 0H0L-24 -24Z" fill="currentColor"/>
      </>}
    </svg>
  )
}

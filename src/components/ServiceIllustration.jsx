// Line-drawn technical illustrations for the services pages (replace photographs).
// Every scene uses a 320 x 180 canvas, the site palette and a short label naming the object shown.

const GRID = (() => {
  let d = ''
  for (let x = 20; x < 320; x += 20) d += `M${x} 0V180`
  for (let y = 20; y < 180; y += 20) d += `M0 ${y}H320`
  return d
})()

const range = (n, f) => Array.from({ length: n }, (_, i) => f(i))

function Ground({ y = 150, x1 = 14, x2 = 306 }) {
  let ticks = ''
  for (let x = x1 + 6; x < x2; x += 12) ticks += `M${x} ${y}l-5 6`
  return <g><path className="si-m" d={ticks} /><path className="si-s" d={`M${x1} ${y}H${x2}`} /></g>
}

function Turbine({ x, y = 150, h = 90, r = 30, duration }) {
  const top = y - h
  return <g>
    <path className="si-w" d={`M${x - 3} ${y}L${x - 1.4} ${top}H${x + 1.4}L${x + 3} ${y}Z`} />
    <rect className="si-w" x={x - 3} y={top - 3.5} width="10" height="5" rx="1.5" />
    <g transform={`translate(${x} ${top - 1})`}>
      <g className="si-spin" style={duration ? { animationDuration: duration } : undefined}>
        {[0, 120, 240].map(a => <path key={a} className="si-w" transform={`rotate(${a})`} d={`M0 0C2.6 ${-r * .25} 2 ${-r * .75} 0 ${-r}C-1 ${-r * .7} -1.4 ${-r * .3} 0 0Z`} />)}
      </g>
      <circle className="si-w" r="2.4" />
    </g>
  </g>
}

const Insulator = ({ x, y, n = 5, gap = 3.2, rx = 3.2 }) => <g>
  <path className="si-s thin" d={`M${x} ${y}V${y + (n - 1) * gap}`} />
  {range(n, i => <ellipse key={i} className="si-w thin" cx={x} cy={y + i * gap} rx={rx} ry="1.1" />)}
</g>

function Lattice({ x, top, bottom, w = 8 }) {
  const n = Math.max(1, Math.round((bottom - top) / w)), s = (bottom - top) / n
  let d = `M${x} ${top}V${bottom}M${x + w} ${top}V${bottom}`
  for (let i = 0; i < n; i++) { const a = top + i * s, b = a + s; d += `M${x} ${a}L${x + w} ${b}M${x + w} ${a}L${x} ${b}M${x} ${b}H${x + w}` }
  return <path className="si-s thin" d={d} />
}

function LatticeH({ x1, x2, y, h = 6 }) {
  const n = Math.max(1, Math.round((x2 - x1) / h)), s = (x2 - x1) / n
  let d = `M${x1} ${y}H${x2}M${x1} ${y + h}H${x2}`
  for (let i = 0; i < n; i++) { const a = x1 + i * s, b = a + s; d += `M${a} ${y}L${b} ${y + h}M${a} ${y + h}L${b} ${y}M${b} ${y}V${y + h}` }
  return <path className="si-s thin" d={d} />
}

// Transmission pylon; returns its drawing and the conductor attachment points.
function pylon(x, base, h) {
  const w = h * .17
  const lw = t => t <= .55 ? w + (w * .3 - w) * (t / .55) : w * .3 + (w * .2 - w * .3) * ((t - .55) / .45)
  const yAt = t => base - h * t
  let d = `M${x - w} ${base}`
  const levels = [0, .14, .28, .42, .55, .7, .85, 1]
  levels.forEach(t => { d += `L${x - lw(t)} ${yAt(t)}` })
  d += `H${x + lw(1)}`
  ;[...levels].reverse().forEach(t => { d += `L${x + lw(t)} ${yAt(t)}` })
  let brace = ''
  for (let i = 0; i < levels.length - 1; i++) {
    const a = levels[i], b = levels[i + 1]
    brace += `M${x - lw(a)} ${yAt(a)}L${x + lw(b)} ${yAt(b)}M${x + lw(a)} ${yAt(a)}L${x - lw(b)} ${yAt(b)}`
  }
  const arms = [[.85, 1.9], [.7, 2.4]]
  let armPath = ''
  const tips = []
  arms.forEach(([t, k]) => {
    const y = yAt(t), reach = w * k
    armPath += `M${x - lw(t)} ${y}H${x - reach}L${x - lw(t)} ${y - h * .05}M${x + lw(t)} ${y}H${x + reach}L${x + lw(t)} ${y - h * .05}`
    tips.push([x - reach, y], [x + reach, y])
  })
  const drop = Math.max(4, h * .07)
  const node = <g>
    <path className="si-s thin" d={brace} />
    <path className="si-s" d={d} />
    <path className="si-s" d={armPath} />
    {tips.map(([tx, ty], i) => <path key={i} className="si-s thin" d={`M${tx} ${ty}V${ty + drop}`} />)}
    <path className="si-s" d={`M${x - lw(1)} ${yAt(1)}L${x} ${yAt(1) - h * .06}L${x + lw(1)} ${yAt(1)}`} />
  </g>
  return { node, points: tips.map(([tx, ty]) => [tx, ty + drop]) }
}

const span = (a, b, sag = 10) => `M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2} ${Math.max(a[1], b[1]) + sag} ${b[0]} ${b[1]}`

function PanelRow({ x1, x2, y, dx = 8, dy = 22, n = 8, legs = 8 }) {
  const A = [x1, y], B = [x2, y], C = [x2 + dx, y - dy], D = [x1 + dx, y - dy]
  let cells = ''
  for (let i = 1; i < n; i++) {
    const t = i / n
    cells += `M${A[0] + (B[0] - A[0]) * t} ${y}L${D[0] + (C[0] - D[0]) * t} ${y - dy}`
  }
  cells += `M${x1 + dx / 2} ${y - dy / 2}H${x2 + dx / 2}`
  let leg = ''
  for (let i = 0; i <= 3; i++) {
    const px = x1 + 6 + (x2 - x1 - 12) * i / 3
    leg += `M${px} ${y}v${legs}M${px + dx * .8} ${y - dy * .8}V${y + legs}`
  }
  return <g>
    <path className="si-s thin" d={leg} />
    <path className="si-panel" d={`M${A}L${B}L${C}L${D}Z`} />
    <path className="si-cell" d={cells} />
  </g>
}

const Sun = ({ x, y, r = 10 }) => <g>
  <circle className="si-w" cx={x} cy={y} r={r} />
  <path className="si-s thin" d={range(8, i => {
    const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a)
    return `M${x + c * (r + 4)} ${y + s * (r + 4)}L${x + c * (r + 9)} ${y + s * (r + 9)}`
  }).join('')} />
</g>

function Transformer({ x, y, w = 60, h = 44 }) {
  let fins = ''
  for (let i = 1; i < 6; i++) fins += `M${x - 14 + i * 2.6} ${y + 6}V${y + h - 6}`
  const bushings = [x + w * .22, x + w * .5, x + w * .78]
  return <g>
    <rect className="si-w" x={x - 14} y={y + 6} width="14" height={h - 12} />
    <path className="si-s thin" d={fins} />
    <rect className="si-w" x={x} y={y} width={w} height={h} rx="2" />
    <rect className="si-l" x={x + w / 2 - 9} y={y + h / 2 - 3} width="18" height="12" />
    <rect className="si-w" x={x + w * .12} y={y - 22} width={w * .76} height="9" rx="4.5" />
    <path className="si-s thin" d={`M${x + w * .2} ${y - 13}V${y}M${x + w * .8} ${y - 13}V${y}`} />
    {bushings.map(bx => <Insulator key={bx} x={bx} y={y - 30} n={9} gap={3.3} rx={2.6} />)}
    {bushings.map(bx => <circle key={'t' + bx} className="si-k" cx={bx} cy={y - 32} r="1.6" />)}
  </g>
}

function HardHat({ x, y, s = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path className="si-w" d="M-24 0C-24-26 24-26 24 0Z" />
    <path className="si-s thin" d="M-4-21C-6-14-6-6-6 0M4-21C6-14 6-6 6 0" />
    <rect className="si-k" x="-32" y="-1" width="64" height="5" rx="2.5" />
  </g>
}

function Person({ x, y, s = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle className="si-w" cx="0" cy="-17" r="3.4" />
    <path className="si-s" d="M0-13V-5M0-5L-3.5 0M0-5L3.5 0M-4-10H4" />
  </g>
}

function Arrow({ x, y, angle = 0, className = 'si-acc-k' }) {
  return <path className={className} transform={`translate(${x} ${y}) rotate(${angle})`} d="M0 0L-6-3.2V3.2Z" />
}

function Node({ x, y, label, icon }) {
  const w = label.length * 5.4 + 30
  return <g transform={`translate(${x} ${y})`}>
    <rect className="si-w" x={-w / 2} y="-12" width={w} height="24" rx="12" />
    <g transform={`translate(${-w / 2 + 26} 0)`}>{icon}</g>
    <text className="si-text" x={-w / 2 + 22} y="3">{label}</text>
  </g>
}

const scenes = {
  'services-overview': () => <>
    <path className="si-hill" d="M14 150C60 118 104 112 150 124S250 108 306 116V150Z" />
    <Turbine x={46} h={96} r={30} />
    <Turbine x={98} h={80} r={25} duration="8s" />
    <Turbine x={140} h={66} r={20} duration="9s" />
    <PanelRow x1={160} x2={226} y={146} dx={7} dy={18} n={6} legs={4} />
    <PanelRow x1={170} x2={232} y={128} dx={6} dy={14} n={6} legs={4} />
    {(() => {
      const a = pylon(262, 150, 96)
      return <>{a.node}{a.points.map((p, i) => <path key={i} className="si-s thin" d={i % 2 ? span(p, [306, p[1] + 3], 3) : span([226, p[1] + 3], p, 3)} />)}</>
    })()}
    <Ground />
  </>,

  'electrical-substation': () => <>
    <Lattice x={30} top={60} bottom={150} w={8} />
    <Lattice x={112} top={60} bottom={150} w={8} />
    <LatticeH x1={30} x2={120} y={54} h={6} />
    {[56, 75, 94].map(x => <Insulator key={x} x={x} y={62} n={4} />)}
    {[[56, 194], [75, 214], [94, 234]].map(([a, b]) => <path key={a} className="si-s thin" d={`M${a} 72Q${(a + b) / 2} 96 ${b} 64`} />)}
    <Transformer x={182} y={104} w={64} h={46} />
    <Insulator x={278} y={70} n={12} gap={3.4} />
    <rect className="si-w" x="268" y="112" width="20" height="38" rx="1.5" />
    <path className="si-s thin" d="M272 120H284M272 126H284" />
    <path className="si-s thin" d="M246 116Q262 96 278 70" />
    <Ground />
  </>,

  'collection-grid': () => <>
    <rect className="si-soil" x="14" y="96" width="292" height="66" />
    <path className="si-dots" d={range(36, i => `M${22 + (i % 12) * 24 + (Math.floor(i / 12) % 2) * 12} ${108 + Math.floor(i / 12) * 18}h.1`).join('')} />
    <path className="si-trench" d="M128 96L140 156H200L212 96Z" />
    <path className="si-l" d="M136 136H204L200 156H140Z" />
    <path className="si-acc-d" d="M131 116H209" />
    {[[164, 148], [176, 148], [170, 138]].map(([x, y]) => <g key={x + '' + y}><circle className="si-w" cx={x} cy={y} r="5" /><circle className="si-k" cx={x} cy={y} r="2" /></g>)}
    <Turbine x={58} y={96} h={60} r={20} />
    <Turbine x={262} y={96} h={60} r={20} duration="8s" />
    <path className="si-acc-flow" d="M58 96V108H128" />
    <path className="si-acc-flow" d="M262 96V108H212" />
    <path className="si-s" d="M14 96H306" />
    <path className="si-m" d="M226 96V156M222 96H230M222 156H230" />
    <text className="si-text sm" x="234" y="130">1.2 m</text>
    <text className="si-text sm" x="142" y="112">Warning tape</text>
  </>,

  'overhead-lines': () => {
    const a = pylon(56, 150, 104), b = pylon(176, 140, 74), c = pylon(270, 132, 52)
    return <>
      <path className="si-hill" d="M14 150C70 140 120 142 176 140S250 128 306 130V150Z" />
      {a.node}{b.node}{c.node}
      {a.points.map((p, i) => <path key={'ab' + i} className="si-s thin" d={span(p, b.points[i], 12)} />)}
      {b.points.map((p, i) => <path key={'bc' + i} className="si-s thin" d={span(p, c.points[i], 8)} />)}
      
      <Ground />
    </>
  },

  'electrical-drawings': () => <>
    <rect className="si-w" x="54" y="32" width="200" height="128" rx="2" />
    <path className="si-m" d="M196 140H254M196 140V160M196 147H254M220 147V160" />
    <path className="si-s" d="M150 40V52" />
    <Arrow x={150} y={42} angle={-90} />
    <circle className="si-s" cx="150" cy="59" r="7" />
    <circle className="si-s" cx="150" cy="69" r="7" />
    <path className="si-s" d="M150 76V90" />
    <path className="si-bus" d="M88 92H212" />
    {[100, 150, 200].map(x => <g key={x}>
      <path className="si-s" d={`M${x} 92V102M${x} 110V122`} />
      <rect className="si-w" x={x - 4} y="102" width="8" height="8" />
      <circle className="si-w" cx={x} cy="129" r="7" />
      <path className="si-s thin" d={`M${x - 4} 129C${x - 2} 125 ${x + 2} 133 ${x + 4} 129`} />
    </g>)}
    <text className="si-text sm" x="160" y="49">Grid 132 kV</text>
    <text className="si-text sm" x="216" y="95">33 kV</text>
    <g transform="rotate(-35 268 118)">
      <rect className="si-w" x="232" y="114" width="70" height="7" rx="3.5" />
      <path className="si-k" d="M232 114.5L222 117.5L232 120.5Z" />
      <path className="si-s thin" d="M284 114V121" />
    </g>
  </>,

  'wind-measurement': () => <>
    <Turbine x={40} h={48} r={16} duration="9s" />
    <Turbine x={280} h={40} r={14} duration="10s" />
    <path className="si-m" d="M151 60L72 150M157 60L236 150M151 100L104 150M157 100L204 150" />
    <Lattice x={150} top={36} bottom={150} w={8} />
    {[48, 82, 116].map(y => <g key={y}>
      <path className="si-s" d={`M158 ${y}H190`} />
      <path className="si-s thin" d={`M190 ${y}V${y - 6}M184 ${y - 6}H196`} />
      <path className="si-k" d={`M184 ${y - 6}a2.2 2.2 0 1 0 0 .1ZM196 ${y - 6}a2.2 2.2 0 1 0 0 .1Z`} />
      <text className="si-text sm" x="200" y={y + 2}>{`${Math.round((150 - y) * .98)} m`}</text>
    </g>)}
    {[64, 98].map(y => <g key={y}>
      <path className="si-s" d={`M150 ${y}H122`} />
      <path className="si-s thin" d={`M122 ${y}V${y - 6}M110 ${y - 6}H130`} />
      <path className="si-k" d={`M110 ${y - 6}l4-2.5v5ZM130 ${y - 6}l4-3.5v7Z`} />
    </g>)}
    <Ground />
  </>,

  'wind-anemometer': () => <>
    {[50, 74, 136].map((y, i) => <path key={y} className="si-acc-flow" d={`M14 ${y}C40 ${y - 5} 70 ${y + 5} ${100 + i * 6} ${y}`} />)}
    {[50, 74, 136].map((y, i) => <Arrow key={'a' + y} x={102 + i * 6} y={y} />)}
    <rect className="si-w" x="146" y="40" width="9" height="130" />
    <path className="si-s thin" d="M146 60H155M146 120H155" />
    <rect className="si-w" x="155" y="86" width="84" height="5" rx="1" />
    <rect className="si-w" x="234" y="62" width="5" height="24" />
    <g transform="translate(236.5 58)">
      <g className="si-spin" style={{ animationDuration: '2.4s' }}>
        {[0, 120, 240].map(a => <g key={a} transform={`rotate(${a})`}>
          <path className="si-s" d="M0 0H22" />
          <path className="si-w" d="M22-6A6 6 0 0 1 22 6Z" />
        </g>)}
      </g>
      <circle className="si-k" r="3" />
    </g>
    <rect className="si-w" x="80" y="110" width="66" height="5" rx="1" />
    <rect className="si-w" x="85" y="92" width="4" height="18" />
    <path className="si-s" d="M66 92H110" />
    <path className="si-w" d="M60 92L68 88V96Z" />
    <path className="si-w" d="M104 92L114 84V100Z" />
    <circle className="si-k" cx="87" cy="92" r="2.4" />
    <text className="si-text sm" x="210" y="104">Anemometer</text>
    <text className="si-text sm" x="66" y="126">Wind vane</text>
  </>,

  'wind-layout': () => <>
    <g transform="rotate(-14 165 100)">
      {[[132, 58], [100, 44], [70, 31], [40, 18]].map(([rx, ry], i) => <ellipse key={i} className={i === 3 ? 'si-l' : 'si-contour'} cx="165" cy="100" rx={rx} ry={ry} />)}
    </g>
    {[[78, 118], [122, 106], [166, 96], [210, 86], [254, 76]].map(([x, y], i) => <g key={i}>
      <path className="si-wake" d={`M${x} ${y - 5}L${x + 42} ${y - 12}V${y + 12}L${x} ${y + 5}Z`} />
      <path className="si-s" d={`M${x} ${y - 6}V${y + 6}`} />
      <circle className="si-k" cx={x} cy={y} r="2.6" />
      <text className="si-text sm" x={x - 8} y={y - 10}>T0{i + 1}</text>
    </g>)}
    <path className="si-acc" d="M22 100H52" />
    <Arrow x={56} y={100} />
    <text className="si-text sm" x="18" y="92">Wind</text>
    <g transform="translate(290 44)">
      <path className="si-k" d="M0-12L5 4L0 1L-5 4Z" />
      <text className="si-text sm" x="-3" y="15">N</text>
    </g>
    <path className="si-s thin" d="M20 160H70M20 156V164M45 158V162M70 156V164" />
    <text className="si-text sm" x="76" y="163">500 m</text>
  </>,

  'solar-array': () => <>
    <path className="si-hill" d="M14 96C60 70 100 80 140 74S230 58 306 80V100H14Z" />
    <Sun x={270} y={40} r={10} />
    <PanelRow x1={96} x2={262} y={96} dx={6} dy={13} n={12} legs={4} />
    <PanelRow x1={64} x2={270} y={122} dx={8} dy={19} n={12} legs={5} />
    <PanelRow x1={26} x2={278} y={154} dx={10} dy={25} n={12} legs={6} />
  </>,

  'solar-measurement': () => <>
    <Sun x={40} y={44} r={10} />
    <path className="si-acc-flow" d="M54 52L88 60M54 58L88 70" />
    <PanelRow x1={188} x2={290} y={142} dx={14} dy={44} n={6} legs={8} />
    <path className="si-s" d="M120 54V150" />
    <path className="si-s" d="M90 68H150" />
    {[90, 150].map(x => <g key={x}>
      <ellipse className="si-w" cx={x} cy="66" rx="9" ry="2.6" />
      <path className="si-w" d={`M${x - 5} 64A5 5 0 0 1 ${x + 5} 64Z`} />
    </g>)}
    {range(5, i => <ellipse key={i} className="si-w thin" cx="120" cy={92 + i * 3.4} rx={7 - i * .4} ry="1.6" />)}
    <rect className="si-w" x="108" y="116" width="24" height="18" rx="1.5" />
    <rect className="si-l" x="112" y="120" width="16" height="6" />
    <text className="si-text sm" x="60" y="86">Pyranometer</text>
    <text className="si-text sm" x="132" y="99">Temp.</text>
    <text className="si-text sm" x="136" y="128">Logger</text>
    <Ground />
  </>,

  'solar-inverters': () => <>
    <PanelRow x1={16} x2={122} y={110} dx={10} dy={30} n={6} legs={8} />
    <path className="si-acc-flow" d="M70 118V132H150" />
    <text className="si-text sm" x="100" y="128">DC</text>
    <rect className="si-w" x="150" y="80" width="52" height="70" rx="2" />
    <rect className="si-l" x="158" y="88" width="36" height="16" />
    <text className="si-text" x="163" y="99">= / ~</text>
    <path className="si-s thin" d={range(6, i => `M160 ${114 + i * 5}H192`).join('')} />
    <path className="si-acc-flow" d="M202 132H232" />
    <text className="si-text sm" x="208" y="128">AC</text>
    <Transformer x={246} y={108} w={48} h={42} />
    <Ground />
  </>,

  'design-review': () => <>
    <rect className="si-w" x="36" y="34" width="216" height="124" rx="2" />
    <path className="si-m" d="M40 140H248" />
    <circle className="si-s" cx="110" cy="92" r="36" />
    <circle className="si-s" cx="110" cy="92" r="11" />
    <path className="si-m" d={range(8, i => { const a = i * Math.PI / 4; return `M${110 + Math.cos(a) * 11} ${92 + Math.sin(a) * 11}L${110 + Math.cos(a) * 36} ${92 + Math.sin(a) * 36}` }).join('')} />
    <path className="si-s thin" d="M74 48H146M74 44V52M146 44V52" />
    <text className="si-text sm" x="98" y="44">Ø 22 m</text>
    {range(5, i => <g key={i}>
      <path className="si-acc" d={`M168 ${60 + i * 14}l3 3 5-6`} />
      <path className="si-m" d={`M182 ${60 + i * 14}H${238 - (i % 2) * 14}`} />
    </g>)}
    <circle className="si-lens" cx="136" cy="118" r="22" />
    <path className="si-handle" d="M152 134L176 158" />
  </>,

  'project-documents': () => <>
    {[[34, 68], [58, 60], [82, 72], [106, 64]].map(([x, top], i) => <g key={x}>
      <rect className={i % 2 ? 'si-w' : 'si-binder'} x={x} y={top} width="22" height={150 - top} rx="2" />
      <rect className="si-w" x={x + 5} y={top + 12} width="12" height="20" />
      <circle className="si-w" cx={x + 11} cy={top + 120 - top + 2} r="3" />
    </g>)}
    <g transform="rotate(-4 200 100)">
      <rect className="si-w" x="150" y="44" width="96" height="110" rx="2" />
      <text className="si-text strong" x="172" y="62">CONTRACT</text>
      <path className="si-m" d={range(6, i => `M162 ${74 + i * 8}H${234 - (i % 3) * 10}`).join('')} />
      <path className="si-s thin" d="M162 138H210" />
      <path className="si-acc" d="M164 134C170 124 174 140 180 130S190 136 196 128" />
      <circle className="si-s thin" cx="226" cy="134" r="9" />
      <circle className="si-s thin" cx="226" cy="134" r="5" />
    </g>
    <Ground y={150} x1={24} x2={296} />
  </>,

  foundations: () => <>
    <rect className="si-soil" x="14" y="104" width="292" height="62" />
    <path className="si-backfill" d="M84 104H138V112L84 132ZM182 104H236V132L182 112Z" />
    <path className="si-concrete" d="M76 148H244V134L182 112V96H138V112L76 134Z" />
    <path className="si-dots k" d={range(19, i => `M${84 + i * 8.5} 142h.1`).join('')} />
    <path className="si-m dash" d="M86 132L140 112M180 112L234 132" />
    <path className="si-s thin dash" d="M148 98V138M172 98V138" />
    <path className="si-s" d="M144 96L148 24M176 96L172 24M140 96H180" />
    <path className="si-m" d="M14 104H76M244 104H306" />
    <path className="si-s thin" d="M76 158H244M76 154V162M244 154V162" />
    <text className="si-text sm" x="148" y="168">Ø 20 m</text>
    <text className="si-text sm" x="186" y="40">Tower</text>
    <text className="si-text sm" x="250" y="128">Reinforced</text>
    <text className="si-text sm" x="250" y="136">concrete</text>
  </>,

  'project-planning': () => <>
    <rect className="si-w" x="28" y="34" width="226" height="122" rx="3" />
    <path className="si-m" d="M28 50H254M92 34V156" />
    {['Q1', 'Q2', 'Q3', 'Q4'].map((q, i) => <text key={q} className="si-text sm" x={108 + i * 40} y="45">{q}</text>)}
    {[[96, 40], [124, 46], [150, 38], [170, 44], [196, 30], [214, 30]].map(([x, w], i) => <g key={i}>
      <path className="si-m" d={`M36 ${64 + i * 15}H${82 - (i % 3) * 8}`} />
      <rect className={i === 2 || i === 4 ? 'si-acc-fill' : 'si-k'} x={x} y={60 + i * 15} width={w} height="7" rx="2" />
    </g>)}
    <path className="si-k" d="M246 132l5 5-5 5-5-5Z" />
    <path className="si-acc-d" d="M164 52V154" />
    <HardHat x={270} y={150} s={.9} />
  </>,

  'site-engineer': () => <>
    <Turbine x={256} h={100} r={30} />
    <rect className="si-w" x="66" y="48" width="96" height="104" rx="4" />
    <rect className="si-k" x="96" y="42" width="36" height="12" rx="3" />
    {range(5, i => <g key={i}>
      <rect className="si-w thin" x="78" y={70 + i * 15} width="8" height="8" rx="1" />
      {i < 3 && <path className="si-acc" d={`M79 ${74 + i * 15}l2.5 2.5 4.5-5`} />}
      <path className="si-m" d={`M94 ${74 + i * 15}H${150 - (i % 2) * 14}`} />
    </g>)}
    <HardHat x={198} y={150} s={.95} />
    <Ground x1={170} />
  </>,

  grid: () => {
    const a = pylon(52, 150, 100)
    return <>
      {a.node}
      {a.points.filter((_, i) => i % 2).map((p, i) => <path key={i} className="si-s thin" d={span(p, [[162, 181, 200][i] || 200, 76], 8)} />)}
      <Transformer x={150} y={106} w={56} h={44} />
      <rect className="si-w" x="232" y="78" width="60" height="72" rx="3" />
      <path className="si-s" d="M244 112A18 18 0 0 1 280 112" />
      <path className="si-m" d="M244 112h4M280 112h-4M262 94v4" />
      <path className="si-s" d="M262 112L272 100" />
      <circle className="si-k" cx="262" cy="112" r="2" />
      <path className="si-acc" d="M252 130l5 5 9-10" />
      <Ground />
    </>
  },

  'technical-finance': () => <>
    <rect className="si-w" x="30" y="36" width="176" height="118" rx="3" />
    <path className="si-s" d="M46 48V138H194" />
    {[30, 44, 54, 70, 82].map((h, i) => <rect key={i} className="si-bar" x={60 + i * 26} y={138 - h} width="16" height={h} />)}
    <path className="si-acc" d="M68 112L94 98L120 92L146 74L172 60" />
    {[[68, 112], [94, 98], [120, 92], [146, 74], [172, 60]].map(([x, y]) => <circle key={x} className="si-acc-dot" cx={x} cy={y} r="2.4" />)}
    <path className="si-m dash" d="M46 84H194" />
    <text className="si-text sm" x="150" y="81">Target</text>
    <rect className="si-w" x="218" y="58" width="66" height="96" rx="5" />
    <rect className="si-l" x="226" y="66" width="50" height="18" />
    <text className="si-text" x="246" y="79">1.35</text>
    {range(12, i => <rect key={i} className={i === 11 ? 'si-k' : 'si-w thin'} x={227 + (i % 3) * 17} y={92 + Math.floor(i / 3) * 14} width="12" height="9" rx="1.5" />)}
  </>,

  dam: () => <>
    <rect className="si-water" x="14" y="68" width="110" height="82" />
    <path className="si-acc" d="M18 72c6-3 10 3 16 0s10 3 16 0 10 3 16 0 10 3 16 0 10 3 16 0 10 3 16 0" />
    <path className="si-concrete" d="M122 150V54H138L204 150Z" />
    <path className="si-pipe" d="M124 124L196 142H214" />
    <rect className="si-w" x="214" y="120" width="44" height="30" />
    <path className="si-s" d="M210 120L236 108L262 120" />
    <circle className="si-s" cx="236" cy="138" r="7" />
    <rect className="si-water" x="258" y="140" width="48" height="10" />
    <path className="si-k" d="M56 62h12l-6 6Z" />
    <text className="si-text sm" x="72" y="66">FSL</text>
    <text className="si-text sm" x="36" y="110">Reservoir</text>
    <text className="si-text sm" x="216" y="100">Powerhouse</text>
    <rect className="si-soil" x="14" y="150" width="292" height="16" />
    <path className="si-s" d="M14 150H306" />
  </>,

  spillway: () => {
    let steps = ''
    for (let i = 0; i < 9; i++) steps += `h12v9.4`
    return <>
      <rect className="si-water" x="14" y="60" width="90" height="90" />
      <path className="si-acc" d="M18 64c6-3 10 3 16 0s10 3 16 0 10 3 16 0 10 3 16 0 10 3 16 0" />
      <path className="si-concrete" d={`M100 150V60H112V64${steps}H224V150Z`} />
      {[0, 6, 12].map(o => <path key={o} className="si-acc-flow" d={`M${104 + o * .4} ${58 - o}L${236 + o * .8} ${140 - o * .9}`} />)}
      <rect className="si-water" x="224" y="140" width="82" height="10" />
      <path className="si-acc-flow" d="M234 136H296" />
      <Arrow x={300} y={136} />
      <text className="si-text sm" x="150" y="48">Stepped spillway</text>
      <rect className="si-soil" x="14" y="150" width="292" height="16" />
      <path className="si-s" d="M14 150H306" />
    </>
  },

  'hydro-machinery': () => <>
    <path className="si-m dash" d="M24 100H296" />
    <ellipse className="si-w" cx="160" cy="76" rx="52" ry="10" />
    <path className="si-w" d="M108 46V76A52 10 0 0 0 212 76V46" />
    <ellipse className="si-w" cx="160" cy="46" rx="52" ry="10" />
    <ellipse className="si-l" cx="160" cy="46" rx="20" ry="4" />
    <path className="si-m" d={range(7, i => `M${118 + i * 14} 55V${83 - Math.abs(3 - i)}`).join('')} />
    <rect className="si-w" x="155" y="86" width="10" height="28" />
    <path className="si-pipe" d="M206 128H304" />
    <ellipse className="si-w" cx="160" cy="128" rx="50" ry="17" />
    <path className="si-s thin" d="M126 120C140 112 182 112 200 124" />
    <ellipse className="si-k" cx="160" cy="128" rx="16" ry="5" />
    <path className="si-w" d="M148 140L136 166H184L172 140Z" />
    <path className="si-acc-flow" d="M300 128H214" />
    <text className="si-text sm" x="222" y="50">Generator</text>
    <text className="si-text sm" x="218" y="148">Spiral casing</text>
    <text className="si-text sm" x="190" y="164">Draft tube</text>
  </>,

  'urban-environment': () => <>
    <path className="si-shadow" d="M96 150L150 150L140 130L96 140Z" />
    {[[54, 48, 40], [102, 82, 26], [192, 62, 42], [242, 100, 26]].map(([x, top, w]) => <g key={x}>
      <rect className="si-w" x={x} y={top} width={w} height={150 - top} />
      <path className="si-m" d={range(Math.floor((150 - top - 10) / 10), i => `M${x + 5} ${top + 8 + i * 10}H${x + w - 5}`).join('')} />
    </g>)}
    {[[140, 140], [172, 142], [282, 140]].map(([x, y]) => <g key={x}><path className="si-s thin" d={`M${x} 150V${y + 4}`} /><circle className="si-w" cx={x} cy={y} r="5" /></g>)}
    <Person x={158} y={150} />
    <path className="si-acc-flow" d="M14 40C60 34 120 30 190 40S280 52 306 48" />
    <path className="si-acc-flow" d="M14 70C34 68 44 52 54 46" />
    <path className="si-acc-flow" d="M14 104C34 104 44 108 54 112M96 92C112 82 160 100 180 120S170 140 150 136" />
    <path className="si-acc-flow" d="M234 66C250 60 280 70 306 70" />
    <Arrow x={306} y={48} angle={-6} />
    <Sun x={290} y={24} r={7} />
    <Ground />
  </>,

  'indoor-environment': () => <>
    <path className="si-w" d="M56 150V48H140L160 36L180 48H264V150Z" />
    <path className="si-s" d="M56 82H140M180 82H264M56 116H140M180 116H264M140 48V150M180 48V150" />
    <path className="si-m" d="M140 48L160 36L180 48M150 42V48M160 36V48M170 42V48" />
    {[60, 94, 128].map(y => <g key={y}>
      <rect className="si-l" x="56" y={y - 6} width="4" height="12" />
      <rect className="si-l" x="260" y={y - 6} width="4" height="12" />
    </g>)}
    <path className="si-acc-flow" d="M62 136C90 136 110 132 136 128C152 122 156 90 158 58" />
    <path className="si-acc-flow" d="M258 102C230 102 210 98 184 94C166 86 164 70 162 58" />
    <Arrow x={160} y={32} angle={-90} />
    <path className="si-acc" d="M160 56V34" />
    <rect className="si-w" x="284" y="58" width="8" height="52" rx="4" />
    <rect className="si-k" x="286" y="80" width="4" height="32" />
    <circle className="si-k" cx="288" cy="116" r="7" />
    <path className="si-m" d="M294 66h4M294 74h4M294 82h4M294 90h4" />
    <Ground />
  </>,

  'building-model': () => {
    const box = (x, y, w, d, h) => <g key={x + '-' + y}>
      <path className="si-side" d={`M${x + w} ${y}L${x + w + d} ${y - d / 2}V${y - h - d / 2}L${x + w} ${y - h}Z`} />
      <path className="si-top" d={`M${x} ${y - h}H${x + w}L${x + w + d} ${y - h - d / 2}H${x + d}Z`} />
      <rect className="si-w" x={x} y={y - h} width={w} height={h} />
    </g>
    return <>
      <path className="si-m" d="M14 40H306M14 160H306" />
      <circle className="si-w" cx="44" cy="100" r="30" />
      <g transform="translate(44 100)"><g className="si-spin" style={{ animationDuration: '1.6s' }}>
        {[0, 72, 144, 216, 288].map(a => <path key={a} className="si-l" transform={`rotate(${a})`} d="M0 0C6-8 8-20 2-26C-4-20-4-8 0 0Z" />)}
      </g><circle className="si-k" r="4" /></g>
      <ellipse className="si-w" cx="196" cy="140" rx="80" ry="13" />
      {box(160, 140, 22, 14, 58)}
      {box(190, 136, 18, 12, 34)}
      {box(214, 144, 22, 12, 24)}
      {[60, 82, 112].map((y, i) => <path key={y} className="si-acc-flow" d={`M84 ${y}C130 ${y - 6} ${150 + i * 10} ${y - 14 + i * 6} 210 ${y - 10 + i * 4}S290 ${y - 2} 306 ${y}`} />)}
      <text className="si-text sm" x="150" y="160">Turntable</text>
    </>
  },

  'ground-investigation': () => <>
    <rect className="si-soil" x="14" y="88" width="292" height="24" />
    <path className="si-dots" d={range(24, i => `M${20 + i * 12} ${96 + (i % 2) * 8}h.1`).join('')} />
    <rect className="si-clay" x="14" y="112" width="292" height="26" />
    <path className="si-m" d={range(10, i => `M${22 + i * 28} ${118 + (i % 2) * 8}h16`).join('')} />
    <rect className="si-rock" x="14" y="138" width="292" height="28" />
    <path className="si-m" d={`M14 152H306${range(12, i => `M${24 + i * 24 + (i % 2) * 12} 138V152M${36 + i * 24} 152V166`).join('')}`} />
    <rect className="si-w" x="103" y="88" width="8" height="64" />
    <path className="si-s thin dash" d="M107 30V150" />
    <Lattice x={102} top={24} bottom={74} w={10} />
    <rect className="si-w" x="56" y="74" width="80" height="12" rx="1" />
    <path className="si-w" d="M136 86V68H150L156 76V86Z" />
    {[70, 94, 146].map(x => <circle key={x} className="si-k" cx={x} cy="88" r="5" />)}
    <rect className="si-w" x="196" y="30" width="96" height="42" rx="2" />
    {range(3, r => <g key={r}>
      <path className="si-m" d={`M196 ${44 + r * 14}H292`} />
      <rect className={r === 2 ? 'si-rock' : r === 1 ? 'si-clay' : 'si-soil'} x="202" y={34 + r * 14} width="84" height="6" rx="3" />
      <path className="si-s thin" d={`M${226 + r * 9} ${34 + r * 14}v6M${256 - r * 7} ${34 + r * 14}v6`} />
    </g>)}
    <text className="si-text sm" x="226" y="26">Core box</text>
    <path className="si-s" d="M14 88H306" />
    <text className="si-text sm" x="250" y="104">Topsoil</text>
    <text className="si-text sm" x="250" y="129">Clay</text>
    <text className="si-text" x="250" y="162">Rock</text>
  </>,

  'project-team': () => {
    const user = <g transform="translate(-14 0)"><circle className="si-k" cx="0" cy="-3" r="3" /><path className="si-k" d="M-5.5 6C-5 1 5 1 5.5 6Z" /></g>
    return <>
      {[[62, 62], [62, 134], [258, 62], [258, 134]].map(([x, y]) => <path key={x + '' + y} className="si-acc-flow" d={`M160 98L${x} ${y}`} />)}
      <rect className="si-w" x="138" y="64" width="44" height="64" rx="2" />
      <text className="si-text strong" x="143" y="78">CONTRACT</text>
      <path className="si-m" d="M146 88H174M146 95H174M146 102H168M146 109H174" />
      <path className="si-acc" d="M148 120C152 114 156 124 160 117S168 122 172 116" />
      <Node x={62} y={62} label="Owner" icon={user} />
      <Node x={62} y={134} label="Contractor" icon={user} />
      <Node x={258} y={62} label="Supplier" icon={user} />
      <Node x={258} y={134} label="Engineer" icon={user} />
    </>
  },
}

export const SERVICE_ILLUSTRATION_LABELS = {
  'services-overview': 'Wind · Solar · Grid',
  'project-team': 'Contract coordination',
  'electrical-substation': 'HV substation · transformer',
  'collection-grid': 'MV collection cable trench',
  'overhead-lines': 'Overhead transmission line',
  'electrical-drawings': 'Single-line diagram',
  'wind-measurement': 'Met mast · wind measurement',
  'wind-anemometer': 'Anemometer & wind vane',
  'wind-layout': 'Wind farm layout plan',
  'solar-array': 'Photovoltaic array',
  'solar-measurement': 'Solar irradiance station',
  'solar-inverters': 'Inverter station · DC to AC',
  'site-engineer': 'Site supervision checklist',
  'design-review': 'Technical design review',
  'technical-finance': 'Financial model review',
  'urban-environment': 'Urban wind comfort',
  'hydro-machinery': 'Turbine–generator unit',
  'ground-investigation': 'Borehole · soil profile',
  'building-model': 'Wind-tunnel model test',
  'project-planning': 'Project schedule',
  'indoor-environment': 'Natural ventilation · stack effect',
  'project-documents': 'Contracts & project documents',
  spillway: 'Spillway hydraulics',
  foundations: 'Turbine foundation · section',
  dam: 'Dam & powerhouse · section',
  grid: 'Grid connection · commissioning',
}

export default function ServiceIllustration({ image, label }) {
  const Scene = scenes[image] || scenes.grid
  const caption = SERVICE_ILLUSTRATION_LABELS[image] || SERVICE_ILLUSTRATION_LABELS.grid
  return <svg className="si" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid meet" role="img" aria-label={label || caption}>
    <path className="si-grid" d={GRID} />
    <Scene />
    <text className="si-label" x="16" y="20">{caption.toUpperCase()}</text>
  </svg>
}

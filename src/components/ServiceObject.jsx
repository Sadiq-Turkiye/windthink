import { useEffect, useId, useState } from 'react'

// A small, shared axonometric drawing system. All objects remain resolution-independent.
const P = (x, z, y = 0) => [300 + (x - z) * .866, 260 + (x + z) * .5 - y]
const points = vertices => vertices.map(vertex => vertex.join(',')).join(' ')
const sequence = (count, render) => Array.from({ length: count }, (_, index) => render(index))
const material = (id, name) => `url(#${id}-${name})`

function Materials({ id }) {
  return <defs>
    <linearGradient id={`${id}-porcelain`} x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#fff" /><stop offset=".55" stopColor="#e9eef4" /><stop offset="1" stopColor="#c3cdd9" /></linearGradient>
    <linearGradient id={`${id}-silver`}><stop stopColor="#8c9aad" /><stop offset=".3" stopColor="#f5f8fb" /><stop offset=".55" stopColor="#fff" /><stop offset="1" stopColor="#9aa9bd" /></linearGradient>
    <linearGradient id={`${id}-side`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#b4c0d0" /><stop offset="1" stopColor="#7d8ba1" /></linearGradient>
    <linearGradient id={`${id}-navy`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#667b98" /><stop offset=".5" stopColor="#344760" /><stop offset="1" stopColor="#202c47" /></linearGradient>
    <linearGradient id={`${id}-glass`} x1="0" y1="0" x2=".85" y2="1"><stop stopColor="#8da9c0" /><stop offset=".32" stopColor="#385572" /><stop offset=".51" stopColor="#7896b2" /><stop offset=".55" stopColor="#526b8e" /><stop offset="1" stopColor="#253b59" /></linearGradient>
    <linearGradient id={`${id}-water`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#b7d5dc" /><stop offset="1" stopColor="#6c9aaf" /></linearGradient>
    <radialGradient id={`${id}-shadow`}><stop stopColor="#273b59" stopOpacity=".2" /><stop offset="1" stopColor="#273b59" stopOpacity="0" /></radialGradient>
    <pattern id={`${id}-paper-grid`} width="13" height="13" patternUnits="userSpaceOnUse"><path d="M13 0H0V13" fill="none" stroke="#b8c6d6" strokeWidth=".45" /></pattern>
  </defs>
}

function Box({ id, x = 0, z = 0, y = 0, w = 60, d = 45, h = 40, top = 'porcelain', front = 'side', side = 'navy', className = '' }) {
  const a = P(x, z, y + h), b = P(x + w, z, y + h), c = P(x + w, z + d, y + h), e = P(x, z + d, y + h)
  return <g className={`so-solid ${className}`} stroke="#8495aa" strokeWidth=".7" strokeLinejoin="round">
    <polygon className="so-face so-face-side" points={points([b, P(x + w, z, y), P(x + w, z + d, y), c])} fill={material(id, side)} />
    <polygon className="so-face so-face-front" points={points([e, c, P(x + w, z + d, y), P(x, z + d, y)])} fill={material(id, front)} />
    <polygon className="so-face so-face-top" points={points([a, b, c, e])} fill={material(id, top)} />
    <path d={`M${e}L${a}L${b}`} fill="none" stroke="#fff" strokeOpacity=".9" />
  </g>
}

function Plinth({ id, terrain = false, children }) {
  return <>
    <ellipse className="so-ground-shadow" cx="300" cy="317" rx="225" ry="68" fill={material(id, 'shadow')} />
    <g className="so-foundation-layer">
      <Box id={id} x={-132} z={-87} w={264} d={174} y={-17} h={20} top="porcelain" front="porcelain" side="side" />
      <path className="so-etch" d={`M${P(-126, 88, -5)}L${P(132, 88, -5)}M${P(133, -85, -5)}L${P(133, 87, -5)}`} />
      {sequence(9, i => <path key={i} className="so-etch" d={`M${P(-112 + i * 26, 88, -9)}l0 5`} />)}
    </g>
    {terrain && <g className="so-terrain" fill="none" stroke="#afc0cc" strokeWidth=".8" opacity=".7">
      {sequence(5, i => <path key={i} d={`M${124 + i * 12} ${258 + i * 12}q50 -25 103 -7t105 10 109 -19`} />)}
    </g>}
    {children}
  </>
}

function Turbine({ id, x = 280, y = 139, height = 150, radius = 74, delay = '0s' }) {
  return <g>
    <ellipse className="so-contact-shadow" cx={x + 12} cy={y + height + 1} rx="24" ry="7" fill="#536b8c" opacity=".12" />
    <path className="so-face" d={`M${x - 3.5} ${y}H${x + 3.5}L${x + 8} ${y + height}Q${x} ${y + height + 5} ${x - 8} ${y + height}Z`} fill={material(id, 'silver')} stroke="#8c9db1" strokeWidth=".65" />
    {[.4, .75].map(fraction => <path key={fraction} className="so-etch" d={`M${x - 6} ${y + height * fraction}q6 2 12 0`} />)}
    <rect className="so-face" x={x - 12} y={y - 6} width="31" height="12" rx="4" fill={material(id, 'porcelain')} stroke="#8092a8" strokeWidth=".8" />
    <path className="so-etch" d={`M${x + 9} ${y - 8}v-5m-4 0h9`} />
    <g transform={`translate(${x} ${y})`}>
      <g className="so-rotor so-animated" style={{ animationDelay: delay }}>
        {[0, 120, 240].map(angle => <g key={angle} transform={`rotate(${angle})`}>
          <path className="so-face" d={`M-3 -4C-9 -20 -6 -${radius * .63} 1 -${radius}C6 -${radius * .99} 4 -${radius * .48} 3 -11L5 -4Z`} fill={material(id, 'porcelain')} stroke="#8496ae" strokeWidth=".7" />
          <path className="so-etch" d={`M1 -${radius - 5}L0 -12`} />
        </g>)}
      </g>
      <circle className="so-face" r="7" fill={material(id, 'silver')} stroke="#8393a7" strokeWidth=".8" />
      <circle r="2.4" fill="#61758e" />
    </g>
    <rect className="so-face" x={x - 2.5} y={y + height - 16} width="5" height="13" rx="2" fill="#9eafc2" stroke="#8192a7" strokeWidth=".5" />
  </g>
}

function SolarPanel({ id, x, z, w = 78, d = 38, y = 18 }) {
  const vertex = (u, v) => P(x + u * w, z + v * d, y + 18 * (1 - v))
  return <g>
    {[.1, .9].map(u => <path key={u} className="so-support" d={`M${vertex(u, .15)}L${P(x + u * w, z + d * .15, 4)}M${vertex(u, .86)}L${P(x + u * w, z + d * .86, 4)}`} />)}
    <polygon className="so-face" points={points([vertex(0, 1), vertex(1, 1), P(x + w, z + d, y - 3), P(x, z + d, y - 3)])} fill={material(id, 'silver')} stroke="#657e9c" strokeWidth="1" />
    <polygon className="so-face so-glass" points={points([vertex(0, 0), vertex(1, 0), vertex(1, 1), vertex(0, 1)])} fill={material(id, 'glass')} stroke="#d4e0ec" strokeWidth="2" />
    <g className="so-cell-lines" fill="none" stroke="#b9d2e4" strokeWidth=".55" opacity=".78">
      {sequence(9, i => <path key={i} d={`M${vertex((i + 1) / 10, 0)}L${vertex((i + 1) / 10, 1)}`} />)}
      {sequence(3, i => <path key={i} d={`M${vertex(0, (i + 1) / 4)}L${vertex(1, (i + 1) / 4)}`} />)}
    </g>
    <path d={`M${vertex(.04, .04)}L${vertex(.96, .04)}`} stroke="#fff" strokeWidth=".9" opacity=".7" />
  </g>
}

function Bushing({ id, x, y, height = 30 }) {
  return <g>
    <path d={`M${x} ${y}V${y - height}`} className="so-support" />
    {sequence(7, i => <ellipse key={i} className="so-face" cx={x} cy={y - 3 - i * 3.2} rx="5" ry="2" fill={material(id, 'porcelain')} stroke="#71869f" strokeWidth=".65" />)}
    <circle cx={x} cy={y - height} r="2.5" fill="#4e6785" />
  </g>
}

function Transformer({ id, x = -50, z = -25, y = 6, compact = false }) {
  const w = compact ? 56 : 88, d = compact ? 38 : 60, h = compact ? 40 : 63
  return <g>
    <Box id={id} x={x - 7} z={z - 6} y={3} w={w + 14} d={d + 12} h={6} />
    <Box id={id} x={x} z={z} y={y} w={w} d={d} h={h} top="porcelain" front="silver" side="side" />
    {sequence(10, i => <path key={i} className="so-fin" d={`M${P(x + 6 + i * (w - 12) / 10, z + d + 1, y + h - 7)}L${P(x + 6 + i * (w - 12) / 10, z + d + 1, y + 7)}`} />)}
    {[.17, .5, .83].map(u => {
      const [bx, by] = P(x + u * w, z + d * .4, y + h)
      return <Bushing id={id} key={u} x={bx} y={by} height={compact ? 25 : 33} />
    })}
    <polygon className="so-face" points={points([P(x + w + .5, z + d * .3, y + h * .68), P(x + w + .5, z + d * .65, y + h * .68), P(x + w + .5, z + d * .65, y + h * .35), P(x + w + .5, z + d * .3, y + h * .35)])} fill={material(id, 'navy')} />
  </g>
}

function Pylon({ x, y, height = 142 }) {
  return <g className="so-lattice" fill="none" stroke="#6b7e98" strokeWidth="1.2" strokeLinejoin="round">
    <path d={`M${x - 19} ${y}L${x - 3} ${y - height + 12}L${x} ${y - height}L${x + 3} ${y - height + 12}L${x + 19} ${y}ZM${x - 30} ${y - height + 38}H${x + 30}L${x} ${y - height + 24}ZM${x - 38} ${y - height + 65}H${x + 38}L${x} ${y - height + 49}Z`} />
    {sequence(6, i => {
      const y1 = y - i * 17, y2 = y1 - 17, r1 = 19 - i * 2.2, r2 = r1 - 2.2
      return <path key={i} d={`M${x - r1} ${y1}L${x + r2} ${y2}M${x + r1} ${y1}L${x - r2} ${y2}`} />
    })}
    {[-1, 1].map(side => <path key={side} d={`M${x + side * 29} ${y - height + 38}v12m-3 -8h6m-6 4h6M${x + side * 37} ${y - height + 65}v12m-3 -8h6m-6 4h6`} />)}
  </g>
}

function WindModel({ id }) {
  return <Plinth id={id} terrain>
    <path className="so-etch" d="M177 265q78 -30 166 6t67 26" strokeDasharray="3 5" />
    <Turbine id={id} x={357} y={153} height={118} radius={56} delay="-8s" />
    <Turbine id={id} x={244} y={101} height={186} radius={83} />
    <g className="so-air so-animated"><path d="M147 150q51 -30 95 -7t95 -3M147 162q51 -30 95 -7t95 -3" /></g>
  </Plinth>
}

function Sun({ cx, cy }) {
  return <g className="so-sun">
    <circle className="so-sun-glow" cx={cx} cy={cy} r="30" />
    <g className="so-sun-rays" style={{ transformOrigin: `${cx}px ${cy}px` }}>
      {sequence(12, i => <path key={i} transform={`rotate(${i * 30} ${cx} ${cy})`} d={`M${cx} ${cy - 21}v-7`} />)}
    </g>
    <circle className="so-sun-disc" cx={cx} cy={cy} r="13" />
  </g>
}

function SolarModel({ id }) {
  // The panels tilt toward +z (the lower left of the drawing), so the sun sits up on that side.
  const targets = [[-56, -44], [57, -44], [-56, 10], [57, 10], [-56, 64], [57, 64]]
  return <Plinth id={id}>
    <Sun cx={128} cy={52} />
    {[-64, -10, 44].map(z => [-107, 6].map(x => <SolarPanel key={`${x}-${z}`} id={id} x={x} z={z} w={101} d={40} />))}
    <g className="so-sunbeams">
      {targets.map(([x, z], i) => { const [tx, ty] = P(x, z, 28); return <path key={i} style={{ animationDelay: `${-i * .45}s` }} d={`M${128 + (tx - 128) * .16} ${52 + (ty - 52) * .16}L${tx} ${ty}`} /> })}
    </g>
    <path className="so-cable so-animated" d={`M${P(118, -63, 6)}L${P(118, 80, 6)}L${P(-100, 80, 6)}`} />
  </Plinth>
}

function ElectricalModel({ id }) {
  return <Plinth id={id}>
    <Pylon x={354} y={249} height={157} />
    <path className="so-etch" d="M317 171Q274 227 222 189M325 144Q283 209 249 207M391 171q20 60 53 84" />
    <path className="so-power" d="M444 255Q411 231 391 171M317 171Q274 227 222 189M325 144Q283 209 249 207" />
    <Transformer id={id} x={-84} z={-6} />
    <Box id={id} x={63} z={13} w={34} d={34} h={48} front="porcelain" />
    <Bushing id={id} x={P(80, 30)[0]} y={P(80, 30, 48)[1]} height={36} />
  </Plinth>
}

function CivilModel({ id }) {
  return <Plinth id={id}>
    <g className="so-block" style={{ animationName: 'so-asm-0' }}><Box id={id} x={-104} z={-66} w={208} d={132} h={21} y={4} top="side" front="side" side="navy" /></g>
    <g className="so-block" style={{ animationName: 'so-asm-1' }}><Box id={id} x={-104} z={-66} w={208} d={132} h={12} y={25} top="porcelain" front="porcelain" side="side" /></g>
    {[-56, 0, 56].map((x, i) => <g key={x} className="so-block" style={{ animationName: `so-asm-${2 + i}` }}><Box id={id} x={x - 5} z={37} y={-10} w={10} d={10} h={58} top="silver" front="silver" /></g>)}
    <g className="so-block" style={{ animationName: 'so-asm-5' }}><Box id={id} x={-74} z={-47} y={37} w={148} d={94} h={14} top="porcelain" front="porcelain" /></g>
    <g className="so-block" style={{ animationName: 'so-asm-6' }}>
      <Box id={id} x={-41} z={-30} y={55} w={82} d={60} h={29} front="porcelain" />
      <path className="so-face" d="M280 177L286 83H314L320 177Q301 188 280 177Z" fill={material(id, 'silver')} stroke="#8394a9" strokeWidth=".8" />
      <ellipse className="so-face" cx="300" cy="83" rx="14" ry="5" fill={material(id, 'side')} stroke="#8292a7" strokeWidth=".8" />
      {sequence(10, i => {
        const a = i * Math.PI / 5
        return <path key={i} className="so-support" d={`M${300 + Math.cos(a) * 31} ${190 + Math.sin(a) * 13}v-15`} />
      })}
    </g>
    <path className="so-dimension" d="M177 300v-26m0 13 104 60m0 -13v26" />
  </Plinth>
}

function Building({ id, x, z, w, d, h }) {
  return <g>
    <Box id={id} x={x} z={z} w={w} d={d} h={h} y={4} top="porcelain" front="glass" side="navy" />
    <g fill="none" stroke="#c5d5e4" strokeWidth=".8" opacity=".8">
      {sequence(Math.floor(h / 13), i => <path key={i} d={`M${P(x, z + d, 12 + i * 13)}L${P(x + w, z + d, 12 + i * 13)}L${P(x + w, z, 12 + i * 13)}`} />)}
      {sequence(4, i => <path key={i} d={`M${P(x + w * (i + 1) / 5, z + d, 5)}L${P(x + w * (i + 1) / 5, z + d, h + 4)}`} />)}
    </g>
    <Box id={id} x={x + w * .25} z={z + d * .25} w={w * .5} d={d * .5} h={6} y={h + 4} top="side" />
  </g>
}

function BuildingModel({ id }) {
  return <Plinth id={id}>
    <Building id={id} x={-70} z={-65} w={67} d={49} h={158} />
    <Building id={id} x={35} z={-35} w={57} d={54} h={108} />
    <Building id={id} x={-57} z={30} w={54} d={43} h={74} />
    <g className="so-air so-animated">
      {sequence(4, i => <path key={i} d={`M117 ${160 + i * 23}C194 ${123 + i * 25} 220 ${157 + i * 24} 282 ${172 + i * 24}S388 ${159 + i * 25} 473 ${196 + i * 20}`} />)}
    </g>
  </Plinth>
}

function HydroModel({ id }) {
  return <Plinth id={id}>
    <Box id={id} x={-113} z={-72} w={226} d={73} h={65} top="water" front="water" side="side" />
    <Box id={id} x={-113} z={2} w={226} d={76} h={7} top="water" front="water" side="side" />
    <polygon className="so-face" points={points([P(-110, -4, 82), P(110, -4, 82), P(110, 54, 8), P(-110, 54, 8)])} fill={material(id, 'porcelain')} stroke="#8c9eaf" />
    {[-94, -38, 18, 74].map(x => <g key={x}>
      <polygon className="so-face" points={points([P(x, -4, 83), P(x + 30, -4, 83), P(x + 30, 55, 9), P(x, 55, 9)])} fill={material(id, 'water')} />
      {[[.3, 0], [.55, -.6], [.8, -1.1]].map(([u, delay]) => <path key={u} className="so-water-flow so-animated" style={{ animationDelay: `${delay + x / 97}s` }} d={`M${P(x + 30 * u, -4, 83)}L${P(x + 30 * u, 55, 9)}L${P(x + 30 * u, 77, 8)}`} />)}
      {[0, 1, 2].map(i => <ellipse key={i} className="so-foam" style={{ animationDelay: `${-i * .7 + x / 60}s` }} cx={P(x + 8 + i * 7, 64, 8)[0]} cy={P(x + 8 + i * 7, 64, 8)[1]} rx="4" ry="1.6" />)}
    </g>)}
    <g className="so-ripples">
      {[[-80, -52, 0], [-10, -36, -1.6], [52, -58, -3.1], [-44, -24, -4.4]].map(([x, z, delay]) => <path key={x} style={{ animationDelay: `${delay}s` }} d={`M${P(x, z, 66)}q9 -3 18 0t18 0`} />)}
    </g>
    <Box id={id} x={-119} z={-13} y={83} w={238} d={11} h={8} top="porcelain" front="porcelain" />
    <path className="so-etch" d={`M${P(-110, -8, 101)}L${P(110, -8, 101)}`} />
    {sequence(12, i => <path key={i} className="so-etch" d={`M${P(-110 + i * 20, -8, 90)}v-11`} />)}
  </Plinth>
}

function Document({ id, x = 170, y = 80, kind = 'review' }) {
  return <g transform={`translate(${x} ${y}) skewY(-8)`}>
    <rect className="so-face" x="7" y="10" width="168" height="205" rx="3" fill={material(id, 'side')} />
    <rect className="so-face" x="3" y="5" width="168" height="205" rx="3" fill={material(id, 'porcelain')} stroke="#adbbcd" />
    <rect className="so-face" width="168" height="205" rx="3" fill={material(id, 'porcelain')} stroke="#8b9fb4" strokeWidth="1" />
    <path d="M0 3Q0 0 3 0H10V205H3Q0 205 0 202Z" fill={material(id, 'navy')} />
    <path className="so-ink" d="M28 27H124M28 35H90" strokeWidth="3" />
    <path className="so-etch" d="M28 158H143M28 170H143M28 182H103" />
    {kind === 'review' ? <g className="so-ink" fill="none" strokeWidth="1.1">
      <path d="M86 58V78M45 79H126M47 79V115M86 79V115M125 79V115M47 135V143M86 135V143M125 135V143" />
      {[47, 86, 125].map(cx => <g key={cx}><circle cx={cx} cy="125" r="9" /><path d={`M${cx - 5} 125q3 -6 5 0t5 0`} /><rect x={cx - 4} y="93" width="8" height="8" fill="#e3ebf3" /></g>)}
      <circle cx="86" cy="60" r="8" />
    </g> : <g>
      {[63, 88, 113, 138].map((cy, i) => <g key={cy}>
        <rect className="so-face" x="28" y={cy - 8} width="11" height="11" fill="#edf3f7" stroke="#8396ad" strokeWidth=".8" />
        <path className="so-ink so-tick" style={{ '--i': i }} pathLength="1" d={`M30 ${cy - 3}l3 3 6 -7`} />
        <path className="so-ink" d={`M49 ${cy - 5}H${i % 2 ? 119 : 142}`} />
      </g>)}
    </g>}
    <path d="M139 0H168V29Z" fill="#e0e8f1" stroke="#a1b0c2" strokeWidth=".6" />
  </g>
}

function ReviewModel({ id }) {
  return <>
    <ellipse className="so-ground-shadow" cx="300" cy="325" rx="185" ry="48" fill={material(id, 'shadow')} />
    <g className="so-model-float so-animated"><Document id={id} x={191} y={86} /></g>
    <g className="so-scan"><g transform="translate(366 226) rotate(-32)">
      <rect className="so-face" x="-7" y="32" width="15" height="83" rx="6" fill={material(id, 'navy')} stroke="#59718f" />
      <circle className="so-face" r="49" fill={material(id, 'silver')} stroke="#7d92ac" strokeWidth="1.4" />
      <circle className="so-lens" r="39" fill="#d1e3ed" fillOpacity=".6" stroke="#f4f9fc" strokeWidth="3" />
      <path d="M-25 -14A29 29 0 0 1 15 -26" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" />
      <path className="so-ink" d="m-15 3 10 10 22 -26" strokeWidth="2.5" fill="none" />
    </g></g>
  </>
}

function ContractModel({ id }) {
  return <>
    <ellipse className="so-ground-shadow" cx="300" cy="324" rx="184" ry="48" fill={material(id, 'shadow')} />
    <g transform="translate(154 100) skewY(-9)">
      <rect className="so-face" x="6" y="7" width="270" height="172" rx="6" fill={material(id, 'side')} />
      <rect className="so-face" width="270" height="172" rx="6" fill={material(id, 'porcelain')} stroke="#8f9fb4" />
      <path className="so-ink" d="M22 24H108" strokeWidth="3" />
      <g className="so-etch">{sequence(7, i => <path key={i} d={`M${88 + i * 24} 46V154`} />)}{sequence(4, i => <path key={i} d={`M20 ${57 + i * 26}H251`} />)}</g>
      {[0, 1, 2, 3].map(i => <g key={i}>
        <path className="so-etch" d={`M22 ${66 + i * 26}H65`} strokeWidth="3" />
        <rect className="so-face so-bar" style={{ '--i': i }} x={82 + i * 35} y={59 + i * 26} width={80 - i * 8} height="13" rx="3" fill={material(id, i % 2 ? 'side' : 'navy')} />
        <circle cx={162 + i * 27} cy={65 + i * 26} r="3" fill="#e6f3fa" stroke="#8399b1" />
      </g>)}
    </g>
    <g transform="translate(340 259) rotate(-20)">
      <rect className="so-face" width="96" height="60" rx="7" fill={material(id, 'navy')} stroke="#5f7692" />
      <path className="so-badge-tick" pathLength="1" d="m24 31 13 12 32 -28" fill="none" stroke="#e7eff6" strokeWidth="3" />
    </g>
  </>
}

function FinanceModel({ id }) {
  return <Plinth id={id}>
    {[-87, -34, 19, 72].map((x, i) => <g key={x} className="so-grow-bar" style={{ '--i': i }}><Box id={id} x={x} z={-15} w={30} d={41} y={4} h={42 + i * 35} top="porcelain" front={i === 3 ? 'navy' : 'side'} side="navy" /></g>)}
    <path className="so-ink so-trend" pathLength="1" d={`M${P(-72, -20, 65)}L${P(-19, -20, 98)}L${P(34, -20, 133)}L${P(87, -20, 170)}`} fill="none" strokeWidth="2" />
    {sequence(4, i => <circle key={i} style={{ '--i': i }} className="so-face so-trend-dot" cx={P(-72 + i * 53, -20)[0]} cy={P(-72 + i * 53, -20, 65 + i * 35)[1]} r="4" fill="#f5f8fb" stroke="#577390" strokeWidth="1.5" />)}
    <g transform="translate(211 275) rotate(27)">
      <rect className="so-face" x="3" y="4" width="87" height="58" rx="3" fill={material(id, 'side')} />
      <rect className="so-face" width="87" height="58" rx="3" fill={material(id, 'porcelain')} stroke="#9caec1" />
      <path className="so-etch" d="M12 13H71M12 24H52M12 35H71M12 46H40" />
    </g>
  </Plinth>
}

function OwnerModel({ id }) {
  return <>
    <ellipse className="so-ground-shadow" cx="300" cy="326" rx="193" ry="51" fill={material(id, 'shadow')} />
    <Document id={id} x={275} y={74} kind="checklist" />
    <rect className="so-face" x="329" y="56" width="66" height="22" rx="5" fill={material(id, 'navy')} stroke="#526983" />
    <g transform="translate(239 269)">
      <ellipse className="so-face" cy="16" rx="101" ry="29" fill={material(id, 'side')} stroke="#9daec2" />
      <path className="so-face" d="M-83 8C-82 -107 77 -108 82 8Q3 42 -83 8Z" fill={material(id, 'porcelain')} stroke="#93a5bb" />
      <path className="so-face" d="M-14 -74Q0 -82 13 -74L21 14Q0 19 -22 14Z" fill={material(id, 'silver')} stroke="#9cafc2" />
      <path className="so-etch" d="M-53 -48Q-68 -22 -64 7M50 -50Q67 -22 65 6" strokeWidth="2" />
      <path className="so-face" d="M-102 13Q-3 46 102 12L102 21Q4 58 -102 22Z" fill={material(id, 'porcelain')} stroke="#8da3bb" />
      {[-48, -37, 37, 48].map(x => <path key={x} className="so-etch" d={`M${x} -8v13`} strokeWidth="2" />)}
    </g>
  </>
}

function CampusModel({ id }) {
  // Assembles like a puzzle when it appears: the base, the solar panels, the transformer, the cable
  // linking them, then the turbines rising. Pieces are drawn back to front; CSS delays set the order.
  return <g className="so-campus">
    <g className="so-piece so-piece-base"><Plinth id={id} terrain /></g>
    <g className="so-equipment-layer">
      <g className="so-piece so-piece-turbine so-piece-turbine-big"><Turbine id={id} x={229} y={114} height={139} radius={72} /></g>
      <g className="so-piece so-piece-turbine so-piece-turbine-small"><Turbine id={id} x={311} y={139} height={89} radius={42} delay="-5s" /></g>
      <g className="so-piece so-piece-panel so-piece-panel-back"><SolarPanel id={id} x={12} z={-64} w={101} d={35} y={20} /></g>
      <g className="so-piece so-piece-panel so-piece-panel-front"><SolarPanel id={id} x={12} z={-17} w={101} d={35} y={20} /></g>
      <g className="so-piece so-piece-transformer"><Transformer id={id} x={-55} z={35} compact /></g>
      <g className="so-piece so-piece-cable"><path className="so-cable so-animated" d={`M${P(-83, -1, 5)}L${P(-83, 70, 5)}L${P(112, 70, 5)}L${P(112, 36, 5)}`} /></g>
    </g>
  </g>
}

// Reliability & asset integrity: wind-turbine models only (no grid equipment).
function Dashboard({ id, x, y, w = 150, h = 100 }) {
  return <g transform={`translate(${x} ${y}) skewY(-9)`}>
    <rect className="so-face" x="5" y="6" width={w} height={h} rx="6" fill={material(id, 'side')} />
    <rect className="so-face" width={w} height={h} rx="6" fill={material(id, 'navy')} stroke="#526983" />
    <rect x="8" y="8" width={w - 16} height={h - 16} rx="3" fill="#f4f7fa" stroke="#9fb0c3" strokeWidth=".6" />
    <path className="so-etch" d={`M18 ${h - 18}H${w * .62}M18 18V${h - 18}`} />
    {[22, 34, 26, 44, 38, 52].map((bar, i) => <rect key={i} x={24 + i * 11} y={h - 18 - bar} width="7" height={bar} fill={i === 3 ? '#344760' : '#b4c0d0'} />)}
    <path className="so-ink" d={`M24 ${h - 46}L46 ${h - 54}L68 ${h - 50}L90 ${h - 66}`} fill="none" strokeWidth="1.6" />
    <circle cx={w - 30} cy={h / 2 - 10} r="15" fill="none" stroke="#c9d4e0" strokeWidth="5" />
    <path d={`M${w - 30} ${h / 2 - 25}A15 15 0 1 1 ${w - 44.3} ${h / 2 - 14.6}`} fill="none" stroke="#344760" strokeWidth="5" />
    <path className="so-etch" d={`M${w - 44} ${h - 30}H${w - 16}M${w - 44} ${h - 22}H${w - 24}`} />
  </g>
}

function ReliabilityModel({ id }) {
  return <Plinth id={id} terrain>
    <Turbine id={id} x={216} y={104} height={176} radius={78} />
    <path className="so-etch so-data-link" d="M232 98Q280 82 316 134" strokeDasharray="3 5" />
    <g className="so-model-float so-animated"><Dashboard id={id} x={300} y={150} w={146} h={96} /></g>
  </Plinth>
}

function Gear({ cx, cy, r, teeth, id }) {
  const step = Math.PI * 2 / teeth
  const d = 'M' + sequence(teeth, i => {
    const a = i * step
    return [[r - 4, a], [r, a + step * .2], [r, a + step * .5], [r - 4, a + step * .7]].map(([rr, t]) => `${(Math.cos(t) * rr).toFixed(1)} ${(Math.sin(t) * rr).toFixed(1)}`).join('L')
  }).join('L') + 'Z'
  return <g transform={`translate(${cx} ${cy}) scale(1 .58)`}>
    <g className="so-gear"><path d={d} fill={material(id, 'silver')} stroke="#7d8fa6" strokeWidth=".8" vectorEffect="non-scaling-stroke" /></g>
    <circle r={r * .35} fill={material(id, 'navy')} />
  </g>
}

function IntegrityModel({ id }) {
  // A complete drivetrain on a test bed: hub, main bearing, main shaft, gearbox and generator in line.
  // The main bearing is lifted out above its housing for inspection, and the magnifier examines a
  // crack on the gearbox casing.
  const ring = (x, yc, r) => sequence(25, i => { const t = i * Math.PI / 12; return P(x, r * Math.cos(t), yc + r * Math.sin(t)) }).map((v, i) => `${i ? 'L' : 'M'}${v[0].toFixed(1)},${v[1].toFixed(1)}`).join('') + 'Z'
  const [lx, ly] = P(-6, 24, 40)
  return <Plinth id={id}>
    <Box id={id} x={-128} z={-26} w={236} d={52} y={4} h={8} top="side" front="navy" side="navy" />
    <Box id={id} x={-126} z={-18} w={16} d={36} y={12} h={38} top="porcelain" front="silver" side="side" />
    <Box id={id} x={-100} z={-16} w={22} d={32} y={12} h={30} top="porcelain" front="silver" side="side" />
    <Box id={id} x={-78} z={-5} w={44} d={10} y={26} h={10} top="silver" front="silver" side="side" />
    <Box id={id} x={-34} z={-24} w={56} d={48} y={12} h={52} top="porcelain" front="silver" side="side" />
    <Gear id={id} cx={P(-6, 0, 64)[0]} cy={P(-6, 0, 64)[1]} r={17} teeth={16} />
    <path className="so-crack" d={`M${P(-18, 24, 56)}L${P(-12, 24, 49)}L${P(-16, 24, 44)}L${P(-8, 24, 36)}L${P(-11, 24, 30)}`} />
    <Box id={id} x={22} z={-4} w={14} d={8} y={34} h={8} top="silver" front="navy" side="navy" />
    <Box id={id} x={36} z={-20} w={66} d={40} y={12} h={42} top="porcelain" front="porcelain" side="side" />
    {sequence(9, i => <path key={i} className="so-fin" d={`M${P(42 + i * 7, 20.5, 48)}L${P(42 + i * 7, 20.5, 18)}`} />)}
    <path className="so-etch" d={`M${P(-89, 0, 44)}L${P(-89, 0, 78)}`} strokeDasharray="3 4" />
    <g className="so-model-float so-animated">
      <path className="so-face" d={ring(-89, 98, 19)} fill={material(id, 'silver')} stroke="#7d8fa6" strokeWidth=".8" />
      <path className="so-face" d={ring(-89, 98, 11)} fill={material(id, 'navy')} stroke="#7d8fa6" strokeWidth=".6" />
      {sequence(8, i => { const t = i * Math.PI / 4, [cx, cy] = P(-89, 15 * Math.cos(t), 98 + 15 * Math.sin(t)); return <circle key={i} cx={cx} cy={cy} r="2.2" fill="#f5f8fb" stroke="#7d8fa6" strokeWidth=".5" /> })}
    </g>
    <g className="so-scan so-scan-small"><g transform={`translate(${lx} ${ly}) rotate(-32) scale(.5)`}>
      <rect className="so-face" x="-7" y="32" width="15" height="83" rx="6" fill={material(id, 'navy')} stroke="#59718f" />
      <circle className="so-face" r="49" fill={material(id, 'silver')} stroke="#7d92ac" strokeWidth="1.4" />
      <circle className="so-lens" r="39" fill="#d1e3ed" fillOpacity=".55" stroke="#f4f9fc" strokeWidth="3" />
      <path d="M-25 -14A29 29 0 0 1 15 -26" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" />
    </g></g>
  </Plinth>
}

function MaintenanceModel({ id }) {
  // A working turbine with the service van at its base. Along the front of the site a lifetime bar
  // fills in: years in operation (dark), remaining design life (mid) and the life extension (light).
  const tiles = sequence(9, i => ({ x: -112 + i * 24, top: i < 4 ? 'navy' : i < 7 ? 'side' : 'porcelain' }))
  return <Plinth id={id} terrain>
    <Turbine id={id} x={274} y={78} height={158} radius={70} delay="-3s" />
    <Box id={id} x={20} z={18} w={42} d={24} y={4} h={22} top="porcelain" front="silver" side="side" />
    <Box id={id} x={62} z={18} w={16} d={24} y={4} h={16} top="porcelain" front="porcelain" side="navy" />
    <polygon className="so-face" points={points([P(78.5, 22, 17), P(78.5, 38, 17), P(78.5, 38, 11), P(78.5, 22, 11)])} fill={material(id, 'glass')} />
    {[30, 68].map(x => <ellipse key={x} cx={P(x, 42.5, 4)[0]} cy={P(x, 42.5, 4)[1]} rx="5" ry="3.4" fill="#344760" />)}
    {tiles.map((t, i) => <g key={i} className="so-life-tile" style={{ '--i': i }}>
      <Box id={id} x={t.x} z={60} w={20} d={14} y={3} h={4} top={t.top} front="side" side="side" />
    </g>)}
  </Plinth>
}

const MODELS = {
  'wind-turbine-reliability-assessment': ReliabilityModel,
  'asset-integrity-failure-analysis': IntegrityModel,
  'maintenance-optimisation-lifetime-extension': MaintenanceModel,
  'wind-energy': WindModel, 'solar-energy': SolarModel, 'electrical-engineering': ElectricalModel,
  'civil-geotechnical': CivilModel, 'building-physics': BuildingModel, 'hydro-power': HydroModel,
  'due-diligence': ReviewModel, 'project-contract-management': ContractModel,
  'lenders-engineering': FinanceModel, 'owners-engineering': OwnerModel,
  campus: CampusModel,
}

// Home hero: a small engineering landscape that assembles like a puzzle, then comes to life.
// Layered ground (civil and geotechnical), a wind ridge with a measurement mast, a solar farm and a
// substation, linked by cables that carry energy pulses, with labels for each discipline.
const ring = (cx, cz, r, y = 0) => sequence(37, i => P(cx + r * Math.cos(i * Math.PI / 18), cz + r * Math.sin(i * Math.PI / 18), y)).map((point, i) => `${i ? 'L' : 'M'}${point.map(v => v.toFixed(1)).join(',')}`).join('') + 'Z'
const line = (...vertices) => vertices.map((vertex, i) => `${i ? 'L' : 'M'}${P(...vertex).map(v => v.toFixed(1)).join(',')}`).join('')

function MetMast({ x, z, height = 104 }) {
  const [bx, by] = P(x, z, 0), top = by - height
  return <g className="hs-mast" fill="none" stroke="#6b7e98" strokeWidth="1" strokeLinecap="round">
    <path d={`M${bx} ${by}V${top}`} strokeWidth="1.6" />
    {sequence(7, i => <path key={i} d={`M${bx - 4} ${by - i * 14}L${bx + 4} ${by - i * 14 - 14}`} strokeWidth=".6" opacity=".7" />)}
    {[0, 38].map(offset => <g key={offset}>
      <path d={`M${bx} ${top + offset}h16m-16 0h-12`} />
      <circle cx={bx + 16} cy={top + offset - 4} r="3" fill="#fff" />
      <path d={`M${bx + 16} ${top + offset}v-1`} />
    </g>)}
    <path d={`M${bx} ${top}l-18 ${height * .62}M${bx} ${top}l18 ${height * .66}`} strokeWidth=".5" opacity=".55" />
  </g>
}

export function HeroScene({ label }) {
  const id = `wt-scene-${useId().replace(/:/g, '')}`
  const [motion, setMotion] = useState(false)
  useEffect(() => { setMotion(!window.matchMedia('(prefers-reduced-motion: reduce)').matches) }, [])
  const turbines = [
    { x: -138, z: -84, height: 112, radius: 45, d: '2.35s', spin: '-2s' },
    { x: -30, z: -86, height: 142, radius: 55, d: '2.55s', spin: '-7s' },
    { x: 78, z: -88, height: 108, radius: 43, d: '2.75s', spin: '-4s' },
  ].map(t => { const [bx, by] = P(t.x, t.z, 0); return { ...t, bx, by } })
  const solarCable = line([18, 52, 1], [-40, 52, 1], [-40, 40, 1], [-62, 40, 1])
  const windCable = line([78, -88, 1], [78, -62, 1], [-138, -62, 1], [-138, -84, 1]) + line([-30, -86, 1], [-30, -62, 1]) + line([-90, -62, 1], [-90, 18, 1])
  const windRoute = line([78, -88, 1], [78, -62, 1], [-90, -62, 1], [-90, 18, 1])
  const solarRoute = line([18, 52, 1], [-40, 52, 1], [-40, 40, 1], [-62, 40, 1])
  return <svg className="service-object hs-scene" viewBox="56 -44 488 480" role="img" aria-label={label} focusable="false">
    <Materials id={id} />
    <defs>
      <radialGradient id={`${id}-sky`}><stop stopColor="#e6edf5" /><stop offset="1" stopColor="#e6edf5" stopOpacity="0" /></radialGradient>
    </defs>
    <circle className="hs-glow" cx="318" cy="118" r="190" fill={`url(#${id}-sky)`} />
    <ellipse className="hs-piece hs-rise" style={{ '--d': '0s' }} cx="300" cy="338" rx="262" ry="112" fill={material(id, 'shadow')} />

    <g className="hs-piece hs-rise" style={{ '--d': '0s' }}><Box id={id} x={-150} z={-100} w={300} d={200} y={-36} h={12} top="side" front="navy" side="navy" /></g>
    <g className="hs-piece hs-rise" style={{ '--d': '.16s' }}><Box id={id} x={-150} z={-100} w={300} d={200} y={-24} h={12} top="side" front="side" side="side" /></g>
    <g className="hs-piece hs-rise" style={{ '--d': '.32s' }}>
      <Box id={id} x={-150} z={-100} w={300} d={200} y={-12} h={12} top="porcelain" front="porcelain" side="side" />
      {sequence(11, i => <path key={i} className="so-etch" d={line([-138 + i * 27, 100, -14], [-138 + i * 27, 100, -10])} />)}
    </g>

    <g className="hs-draw" style={{ '--d': '.7s' }} fill="none" stroke="#b3c2d1" strokeWidth=".8">
      {[14, 28, 42, 56].map(r => <path key={r} d={ring(-30, -40, r * 1.2)} pathLength="1" />)}
    </g>
    <g className="hs-draw" style={{ '--d': '.9s' }} fill="none" stroke="#c4d0dc" strokeWidth=".7">
      {sequence(3, i => <path key={i} d={line([4, 8 + i * 30, 0], [146, 8 + i * 30, 0])} pathLength="1" />)}
    </g>

    {[{ z: 0, d: '1.05s' }, { z: 30, d: '1.25s' }, { z: 60, d: '1.45s' }].map(row => <g key={row.z} className="hs-piece hs-drop" style={{ '--d': row.d }}>
      <SolarPanel id={id} x={20} z={row.z + 4} w={118} d={20} y={12} />
    </g>)}

    <g className="hs-draw" style={{ '--d': '1.75s' }} fill="none" stroke="#8fa3bb" strokeWidth=".8" strokeDasharray="3 3">
      <path d={line([-142, 6, 0], [-52, 6, 0], [-52, 96, 0], [-142, 96, 0], [-142, 6, 0])} pathLength="1" />
    </g>
    <g className="hs-piece hs-drop" style={{ '--d': '1.85s' }}><Transformer id={id} x={-122} z={16} compact /></g>
    <g className="hs-piece hs-drop" style={{ '--d': '2.05s' }}><Box id={id} x={-132} z={66} w={44} d={22} h={24} top="porcelain" front="silver" side="side" /></g>

    <g className="hs-draw hs-cable" style={{ '--d': '2.15s' }} fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={windCable} pathLength="1" />
      <path d={solarCable} pathLength="1" />
    </g>

    {turbines.map(t => <g key={t.x} className="hs-piece hs-grow" style={{ '--d': t.d }}>
      <Turbine id={id} x={t.bx} y={t.by - t.height} height={t.height} radius={t.radius} delay={t.spin} />
    </g>)}
    <g className="hs-piece hs-grow" style={{ '--d': '2.95s' }}><MetMast x={140} z={-86} height={92} /></g>

    <g className="hs-wind" style={{ '--d': '3.1s' }} fill="none" stroke="#9db4ca" strokeWidth="1" strokeLinecap="round">
      <path d="M96 58C170 34 236 66 300 46S420 26 500 52" />
      <path d="M110 92C186 70 250 98 318 80S436 64 508 88" opacity=".7" />
      <path d="M140 22C206 4 262 30 326 14S430 0 488 18" opacity=".55" />
    </g>

    {motion && <g className="hs-pulses" style={{ '--d': '3.2s' }}>
      {[0, 1.2].map(begin => <circle key={'w' + begin} r="2.6" className="hs-pulse" style={{ animationDelay: `${3.2 + begin}s` }}><animateMotion dur="2.4s" begin={`${3.2 + begin}s`} repeatCount="indefinite" path={windRoute} /></circle>)}
      {[0, 1.1].map(begin => <circle key={'s' + begin} r="2.6" className="hs-pulse" style={{ animationDelay: `${3.4 + begin}s` }}><animateMotion dur="2.2s" begin={`${3.4 + begin}s`} repeatCount="indefinite" path={solarRoute} /></circle>)}
    </g>}

  </svg>
}

export default function ServiceObject({ type, label }) {
  const id = `wt-object-${useId().replace(/:/g, '')}`
  const Model = MODELS[type] || CampusModel
  return <svg className="service-object" viewBox="80 0 440 390" role="img" aria-label={label} focusable="false">
    <Materials id={id} />
    <g className="so-model"><Model id={id} /></g>
  </svg>
}

export function ServiceObjectHero() {
  return <div className="services-overview-hero-image service-object-hero">
    <HeroScene label="An engineering landscape: wind turbines and a measurement mast on a ridge, a solar farm and a substation, linked by cables on layered ground" />
  </div>
}

// One-stop shop: the six disciplines named in "Who we are", connected to one team.
const DISCIPLINES = ['Wind assessment', 'Electrical', 'Civil', 'Structural', 'Geotechnical', 'Financial']
const CX = 300, CY = 160

export default function WhoVisual() {
  const nodes = DISCIPLINES.map((label, index) => {
    const angle = (-90 + index * 60) * Math.PI / 180
    return { label, x: CX + 205 * Math.cos(angle), y: CY + 112 * Math.sin(angle) }
  })
  return <div className="who-visual" aria-hidden="true">
    <svg viewBox="70 22 460 276" fill="none">
      <ellipse className="who-orbit" cx={CX} cy={CY} rx="205" ry="112" />
      <ellipse className="who-orbit is-inner" cx={CX} cy={CY} rx="120" ry="66" />
      {nodes.map((node, index) => <path key={node.label} className="who-link" d={`M${CX},${CY} L${node.x.toFixed(1)},${node.y.toFixed(1)}`} style={{ animationDelay: `${index * -0.4}s` }} />)}
      <circle className="who-pulse" cx={CX} cy={CY} r="46" />
      <circle className="who-hub" cx={CX} cy={CY} r="46" />
      <text className="who-hub-text" x={CX} y={CY + 6} textAnchor="middle"><tspan className="a">WIND</tspan><tspan className="b">THINK</tspan></text>
      {nodes.map(node => {
        const width = node.label.length * 7.4 + 34
        return <g key={node.label} className="who-node" transform={`translate(${node.x.toFixed(1)} ${node.y.toFixed(1)})`}>
          <rect x={-width / 2} y="-16" width={width} height="32" rx="16" />
          <circle cx={-width / 2 + 15} cy="0" r="3.5" />
          <text x={-width / 2 + 25} y="4.5">{node.label}</text>
        </g>
      })}
    </svg>
  </div>
}

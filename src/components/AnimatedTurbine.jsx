export default function AnimatedTurbine() {
  return <svg className="info-blueprint animated-turbine" viewBox="0 0 440 500" fill="none" aria-hidden="true">
    <g stroke="white" strokeWidth="1" strokeOpacity=".3">
      <path d="M254 284 244 500H280L270 284" />
      <circle cx="262" cy="278" r="115" strokeOpacity=".16" />
      <circle cx="262" cy="278" r="88" strokeDasharray="3 7" strokeOpacity=".22" />
      <path d="M32 278H432M262 40V500" strokeOpacity=".12" />
      <g className="turbine-rotor">
        {[0, 120, 240].map(angle => <path key={angle} transform={`rotate(${angle} 262 278)`} d="M257 263C249 211 251 112 261 35C272 39 270 104 268 165L266 262Z" />)}
      </g>
      <circle cx="262" cy="278" r="17" />
      <circle cx="262" cy="278" r="12" />
      <circle cx="262" cy="278" r="5" fill="white" fillOpacity=".25" />
    </g>
  </svg>
}

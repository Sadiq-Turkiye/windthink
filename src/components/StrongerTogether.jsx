import { Settings, Globe, Users } from 'lucide-react'

export default function StrongerTogether() {
  return <>
  <section className="container section why">
    <div className="group-head">
      <h2>Stronger together.</h2>
    </div>
    <div className="benefits">{[[Settings, 'Deeper specialisation', 'The right expertise for each technical challenge.'], [Globe, 'Local + international', 'Market understanding aligned with global practice.'], [Users, 'One coordinated delivery', 'Clear communication across every workstream.']].map(([Icon, title, text]) =>
      <div key={title}><Icon size={47} strokeWidth={1} /><div><h3>{title}</h3><p>{text}</p></div></div>
    )}</div>
  </section>
  </>
}

export default function Experience() {
  return <>
  <section className="container experience about-experience" aria-labelledby="about-experience-heading">
    <div className="section-head"><h2 id="about-experience-heading">Experience that moves projects forward</h2></div>
    <dl className="stats experience-metrics">
      {[
        ['+5', 'GW', 'Project portfolio'],
        ['1,468', 'MW', 'Development support'],
        ['1,721', 'MW', 'Solar eBoP design'],
        ['72', 'km', 'Wind-farm access roads'],
        ['+80', '', 'Hardstands'],
        ['+1', 'GW', 'Technical due diligence'],
      ].map(([value, unit, label]) => <div className="experience-metric" key={label}>
        <dt>{label}</dt>
        <dd><span className="experience-value">{value}</span>{unit && <span className="experience-unit"> {unit}</span>}</dd>
      </div>)}
    </dl>
  </section>
  </>
}

export default function ReferenceDetails({ project: detail, headingLevel = 2 }) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2'
  return <article className="reference-description">
    {detail.logo && <div className="reference-client-logo"><img src={detail.logo} alt={detail.logoAlt} /></div>}
    <p className="reference-client">{detail.client}</p>
    <Heading id="reference-dialog-title">{detail.title}</Heading>
    {detail.summary && <p>{detail.summary}</p>}
    <dl className="reference-facts">
      {detail.capacity && <div><dt>Capacity</dt><dd>{detail.capacity}</dd></div>}
      <div><dt>Country</dt><dd>{detail.country}</dd></div>
    </dl>
    {detail.sections.map(section => <section key={section.title}>
      <h3>{section.title}</h3>
      {section.text && <p>{section.text}</p>}
      {section.items && <ul>{section.items.map(item => <li key={item}>{item}</li>)}</ul>}
      {section.paragraphs?.map(text => <p key={text}>{text}</p>)}
    </section>)}
  </article>
}

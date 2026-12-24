import { Fragment } from 'react'
import { LEGAL_PAGES, LEGAL_UPDATED, legalPath } from '../data/legal.js'
import '../styles/legal.css'

// Renders **bold** and [label](href) inside legal text.
function Rich({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g)
  return parts.map((part, index) => {
    const bold = part.match(/^\*\*([^*]+)\*\*$/)
    if (bold) return <strong key={index}>{bold[1]}</strong>
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (link) {
      const external = /^https?:/.test(link[2])
      return <a key={index} href={link[2]} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{link[1]}</a>
    }
    return <Fragment key={index}>{part}</Fragment>
  })
}

function Block({ block }) {
  if (typeof block === 'string') return <p><Rich text={block} /></p>
  if (block.list) return <ul>{block.list.map(item => <li key={item}><Rich text={item} /></li>)}</ul>
  if (block.table) return <div className="legal-table-wrap"><table className="legal-table">
    <thead><tr>{block.table.head.map(cell => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
    <tbody>{block.table.rows.map(row => <tr key={row[0]}>{row.map((cell, index) => <td key={index} data-label={block.table.head[index]}><Rich text={cell} /></td>)}</tr>)}</tbody>
  </table></div>
  return null
}

export default function LegalPage({ page }) {
  return <article className="legal-page">
    <header className="container legal-hero">
      <nav className="service-breadcrumb" aria-label="Breadcrumb">
        <ol><li><a href="/">Home</a></li><li aria-current="page">{page.title}</li></ol>
      </nav>
      <h1>{page.title}</h1>
      <p className="legal-summary">{page.summary}</p>
      <p className="legal-updated">Last updated: <time>{LEGAL_UPDATED}</time></p>
    </header>

    <div className="container legal-layout">
      <aside className="legal-aside">
        <nav aria-label="On this page">
          <p className="legal-aside-title">On this page</p>
          <ol>{page.sections.map(section => <li key={section.id}><a href={'#' + section.id}>{section.title}</a></li>)}</ol>
        </nav>
        <nav aria-label="Legal">
          <p className="legal-aside-title">Legal</p>
          <ul>{LEGAL_PAGES.map(item => <li key={item.id}>
            <a href={legalPath(item)} aria-current={item.id === page.id ? 'page' : undefined}>{item.title}</a>
          </li>)}</ul>
        </nav>
      </aside>

      <div className="legal-content">
        {page.sections.map((section, index) => <section key={section.id} id={section.id} aria-labelledby={section.id + '-title'}>
          <h2 id={section.id + '-title'}><span className="legal-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{section.title}</h2>
          {section.body.map((block, blockIndex) => <Block key={blockIndex} block={block} />)}
        </section>)}
      </div>
    </div>
  </article>
}

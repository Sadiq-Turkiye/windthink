import ProjectContent from './ProjectContent.jsx'
import ProjectCard from './ProjectCard.jsx'
import { PROJECTS } from '../data/projects.js'

export default function ReferenceStaticPage({ project }) {
  if (project) return <main className="reference-static">
    <nav aria-label="Breadcrumb"><a href="/references">All references</a></nav>
    <ProjectContent project={project} headingLevel={1} />
  </main>
  return <main className="container references section">
    <h1>Proven work. Measurable impact.</h1>
    <p className="intro">Selected wind-energy, engineering and due-diligence assignments delivered across markets and project stages.</p>
    <h2>Selected references</h2>
    <p>Photography is illustrative and does not depict the named project sites.</p>
    <div className="project-grid">{PROJECTS.map(item => <ProjectCard key={item.slug} project={item} />)}</div>
  </main>
}

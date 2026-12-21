import ProjectContent from './ProjectContent.jsx'
import ProjectCard from './ProjectCard.jsx'
import HeroActions from './HeroActions.jsx'
import { PROJECTS } from '../data/projects.js'

export default function ReferenceStaticPage({ project }) {
  if (project) return <main className="reference-static">
    <nav aria-label="Breadcrumb"><a href="/references">All references</a></nav>
    <ProjectContent project={project} headingLevel={1} />
  </main>
  return <main className="container references section">
    <h1>Proven work, measurable impact</h1>
    <p className="intro">Selected wind-energy, engineering and due-diligence assignments delivered across markets and project stages.</p>
    <HeroActions primary={{ label: 'Discuss your project', href: '/contact#contact' }} secondary={{ label: 'Explore projects', href: '#projects' }} />
    <div className="references-head"><h2 id="projects" tabIndex={-1}>Selected references</h2><p>Our experience spans over 5 GW of wind energy projects. Due to client confidentiality obligations, only selected references are presented below.</p></div>
    <div className="project-grid">{PROJECTS.map(item => <ProjectCard key={item.slug} project={item} />)}</div>
  </main>
}

import { ArrowRight } from 'lucide-react'
import { projectPath } from '../data/projects.js'

export default function ProjectCard({ project, filter = 'all', onOpen }) {
  const href = projectPath(project) + (filter === 'all' ? '' : '?service=' + encodeURIComponent(filter))
  return <a className="project-card" href={href} onClick={onOpen} aria-label={'View project: ' + project.name}>
    <div className="project-image">
      <img src={project.image.src} srcSet={project.image.srcSet} alt={project.image.alt} style={{ objectPosition: project.image.position }}
        sizes="(max-width: 580px) calc(100vw - 40px), (max-width: 1568px) calc((100vw - 153px) / 2), 707px"
        width="1280" height="720" loading="lazy" decoding="async" />
      <span className="country">{project.country}</span>
      {project.capacity && <span className="capacity">{project.capacity}</span>}
    </div>
    <div className="project-body has-client-logo">
      <span className="eyebrow">{project.client}</span>
      <h3>{project.name}</h3>
      <p className="project-scope">{project.scope}</p>
      <span className="project-link">View project <ArrowRight size={16} aria-hidden="true" /></span>
      <span className={'project-logo-slot logo-' + project.logoKind}>
        <img className="project-client-logo" src={project.logo} alt={project.logoAlt} loading="lazy" decoding="async" width="240" height="100" />
      </span>
    </div>
  </a>
}

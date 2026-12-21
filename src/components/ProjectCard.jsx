import { ArrowRight } from 'lucide-react'
import { projectPath } from '../data/projects.js'

export default function ProjectCard({ project, filter = 'all', onOpen }) {
  const href = projectPath(project) + (filter === 'all' ? '' : '?service=' + encodeURIComponent(filter))
  return <a className="project-card" href={href} onClick={onOpen} aria-label={'View project: ' + project.name}>
    <span className={'project-logo-slot logo-' + project.logoKind + ' logo-for-' + project.slug}>
      <img className="project-client-logo" src={project.logo} alt={project.logoAlt} loading="lazy" decoding="async" width="240" height="100" />
    </span>
    <div className="project-tags">
      <span className="project-tag">{project.country}</span>
      {project.capacity && <span className="project-tag is-capacity">{project.capacity}</span>}
    </div>
    <div className="project-body">
      <span className="eyebrow project-clients">{project.client.split(/\s+[–-]\s+/).map((name, index, all) => <span className="project-client-name" key={name}>{name}{index < all.length - 1 && <span className="project-client-sep" aria-hidden="true">·</span>}</span>)}</span>
      <h3>{project.name}</h3>
      <p className="project-scope">{project.scope}</p>
      <span className="project-link">View project <ArrowRight size={16} aria-hidden="true" /></span>
    </div>
  </a>
}

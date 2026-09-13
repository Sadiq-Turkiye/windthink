import { ArrowRight } from 'lucide-react'
import ReferenceDetails from './ReferenceDetails.jsx'
import { enquiryPath } from '../data/projects.js'

export default function ProjectContent({ project, headingLevel = 2 }) {
  return <>
    <figure className="project-detail-figure">
      <img src={project.image.src} srcSet={project.image.srcSet} alt={project.image.alt} style={{ objectPosition: project.image.position }} sizes="(max-width: 580px) 90vw, 680px" width="1280" height="720" />
      <figcaption>Illustrative image, not a photograph of this project.</figcaption>
    </figure>
    <ReferenceDetails project={project} headingLevel={headingLevel} />
    <a className="btn btn-solid" href={enquiryPath(project)}>Discuss a similar project <ArrowRight size={18} /></a>
  </>
}

import { ArrowRight } from 'lucide-react'
import ReferenceDetails from './ReferenceDetails.jsx'
import { enquiryPath } from '../data/projects.js'

export default function ProjectContent({ project, headingLevel = 2 }) {
  return <>
    <ReferenceDetails project={project} headingLevel={headingLevel} />
    <a className="btn btn-solid" href={enquiryPath(project)}>Discuss a similar project <ArrowRight size={18} /></a>
  </>
}

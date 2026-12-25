import { getServicePage, servicePath } from './servicePages.js'

export const SERVICE_CATEGORIES = [
  { id: 'expertise', label: 'All services' },
  { id: 'renewable-energy', label: 'Renewable energy' },
  { id: 'reliability', label: 'Reliability & asset integrity' },
  { id: 'engineering-design', label: 'Engineering' },
  { id: 'project-advisory', label: 'Project advisory' },
]

export const SERVICE_CATALOGUE = [
  { id: 'wind-energy', category: 'renewable-energy', image: 'wind-layout', summary: 'Resource assessment, energy yield and site suitability.' },
  { id: 'solar-energy', category: 'renewable-energy', image: 'solar-array', summary: 'Engineering and development support for solar projects.' },
  { id: 'electrical-engineering', category: 'engineering-design', image: 'electrical-substation', summary: 'Substations, collection grids and overhead lines.' },
  { id: 'civil-geotechnical', category: 'engineering-design', image: 'foundations', summary: 'Foundations, infrastructure and ground assessment.' },
  { id: 'building-physics', category: 'engineering-design', image: 'urban-environment', summary: 'Wind comfort, ventilation and environmental modelling.' },
  { id: 'hydro-power', category: 'renewable-energy', image: 'spillway', summary: 'Engineering and consultancy for hydropower projects.' },
  { id: 'due-diligence', category: 'project-advisory', image: 'electrical-drawings', summary: 'Project review to support informed investment decisions.' },
  { id: 'project-contract-management', category: 'project-advisory', image: 'project-team', summary: 'Coordinated support for project delivery and contracts.' },
  { id: 'lenders-engineering', category: 'project-advisory', image: 'technical-finance', summary: 'Technical insight for financiers across project stages.' },
  { id: 'owners-engineering', category: 'project-advisory', image: 'site-engineer', summary: 'Engineering support representing the project owner.' },
  { id: 'wind-turbine-reliability-assessment', category: 'reliability', image: 'turbine-scada', summary: 'Operational data, failure trends and availability analysis.' },
  { id: 'asset-integrity-failure-analysis', category: 'reliability', image: 'nacelle-cutaway', summary: 'Component condition, root causes and integrity risks.' },
  { id: 'maintenance-optimisation-lifetime-extension', category: 'reliability', image: 'turbine-maintenance', summary: 'Maintenance strategy, O&M costs and remaining asset life.' },
].map((item, index) => {
  const service = getServicePage(item.id)
  return { ...item, name: service.name, href: servicePath(service), number: String(index + 1).padStart(2, '0') }
})

export const OVERVIEW_STEPS = [
  { title: 'Assess', text: 'Understand the site, requirements and project risks.' },
  { title: 'Design', text: 'Develop coordinated engineering solutions.' },
  { title: 'Deliver', text: 'Support execution, review and project completion.' },
]

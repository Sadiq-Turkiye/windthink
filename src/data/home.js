import { getProject, projectPath } from './projects.js'
import { CORPORATE_STATS } from './corporate.js'
import { SERVICE_CATALOGUE } from './services.js'

export const HOME_SERVICE_COUNT = SERVICE_CATALOGUE.length
export const HOME_PORTFOLIO = CORPORATE_STATS[0]
export const HOME_CATEGORIES = [
  { id: 'renewable-energy', name: 'Renewable energy', title: 'Start with the resource.', description: 'Understand the potential of your site and shape a sound foundation for your energy project.', model: 'campus', modelLabel: 'Isometric model of wind turbines, solar panels and electrical infrastructure' },
  { id: 'reliability', name: 'Reliability', title: 'Reliability Engineering', description: 'Our Reliability Engineering service is coming soon. Contact the team to discuss your requirements.', model: 'electrical-engineering', modelLabel: 'Isometric electrical infrastructure model' },
  { id: 'engineering-design', name: 'Engineering', title: 'Bring every detail together.', description: 'Coordinated electrical, civil and geotechnical expertise for the systems your project depends on.', model: 'civil-geotechnical', modelLabel: 'Isometric foundation and structural engineering model' },
  { id: 'project-advisory', name: 'Project advisory', title: 'Move forward with clarity.', description: 'Technical review and practical project support for developers, owners and lenders.', model: 'due-diligence', modelLabel: 'Technical review document and magnifying glass model' },
].map(category => ({ ...category, href: `/services#${category.id}`, services: SERVICE_CATALOGUE.filter(service => service.category === category.id) }))
export const HOME_PROJECTS = [
  { slug: 'ivan-sedlo', name: 'Ivan Sedlo' },
  { slug: 'volovets', name: 'Volovets' },
].map(item => {
  const project = getProject(item.slug)
  return { ...item, href: projectPath(project), capacity: project.capacity.replace(',', '.'), country: project.country, scope: project.scope, image: project.image }
})

export function homeMetadata(origin = 'https://wind-think.com') {
  const url = new URL('/', origin).href
  return {
    title: 'WINDTHINK | Renewable Energy Engineering',
    description: 'Renewable energy. Engineered with clarity. Explore WINDTHINK\'s energy, engineering and consultancy services, project experience and multidisciplinary team.',
    url,
    image: new URL('/assets/home/turbine-hero-1600.webp', origin).href,
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebSite', '@id': `${url}#website`, name: 'WINDTHINK', url },
        { '@type': 'WebPage', '@id': `${url}#webpage`, name: 'WINDTHINK | Renewable Energy Engineering', url, isPartOf: { '@id': `${url}#website` } },
      ],
    },
  }
}

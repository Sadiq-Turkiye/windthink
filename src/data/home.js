import { CORPORATE_STATS } from './corporate.js'
import { SERVICE_CATALOGUE } from './services.js'

export const HOME_SERVICE_COUNT = SERVICE_CATALOGUE.length
export const HOME_PORTFOLIO = CORPORATE_STATS[0]
export const HOME_CATEGORIES = [
  { id: 'renewable-energy', name: 'Renewable energy', title: 'Start with the resource.', description: 'Understand the potential of your site and shape a sound foundation for your energy project.', model: 'campus', modelLabel: 'Isometric model of wind turbines, solar panels and electrical infrastructure' },
  { id: 'reliability', name: 'Reliability & asset integrity', title: 'Keep every turbine performing.', description: 'Identify reliability risks, protect critical components and extend the value of operating wind assets.', model: 'wind-turbine-reliability-assessment', modelLabel: 'Isometric model of a wind turbine linked to a reliability dashboard' },
  { id: 'engineering-design', name: 'Engineering', title: 'Bring every detail together.', description: 'Coordinated electrical, civil and geotechnical expertise for the systems your project depends on.', model: 'civil-geotechnical', modelLabel: 'Isometric foundation and structural engineering model' },
  { id: 'project-advisory', name: 'Project advisory', title: 'Move forward with clarity.', description: 'Technical review and practical project support for developers, owners and lenders.', model: 'due-diligence', modelLabel: 'Technical review document and magnifying glass model' },
].map(category => ({ ...category, href: `/services#${category.id}`, services: SERVICE_CATALOGUE.filter(service => service.category === category.id) }))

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
        { '@type': 'Organization', '@id': `${url}#organization`, name: 'WINDTHINK', url, email: 'info@wind-think.com', telephone: '+90 212 497 09 82',
          description: 'Multidisciplinary engineering and consultancy for renewable energy projects.',
          address: { '@type': 'PostalAddress', streetAddress: 'Anadolu Mah. Yıldırım Beyazıt Cad. Karaduman Sk. No:1 D:3', addressLocality: 'Arnavutköy', addressRegion: 'İstanbul', addressCountry: 'TR' },
          sameAs: ['https://www.linkedin.com/company/windthink/', 'https://www.instagram.com/wind_think/'] },
        { '@type': 'WebPage', '@id': `${url}#webpage`, name: 'WINDTHINK | Renewable Energy Engineering', url, isPartOf: { '@id': `${url}#website` }, about: { '@id': `${url}#organization` } },
      ],
    },
  }
}

import { getProject, projectPath } from './projects.js'
import { CORPORATE_STATS } from './corporate.js'
import { SERVICE_CATALOGUE } from './services.js'

export const HOME_SERVICE_COUNT = SERVICE_CATALOGUE.length
export const HOME_PORTFOLIO = CORPORATE_STATS[0]
export const HOME_CATEGORIES = [
  { name: 'Energy', href: '/services#renewable-energy' },
  { name: 'Engineering', href: '/services#engineering-design' },
  { name: 'Consultancy', href: '/services#project-advisory' },
]
export const HOME_PROJECTS = [
  { slug: 'ivan-sedlo', name: 'Ivan Sedlo' },
  { slug: 'volovets', name: 'Volovets' },
].map(item => {
  const project = getProject(item.slug)
  return { ...item, href: projectPath(project), capacity: project.capacity.replace(',', '.'), country: project.country }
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

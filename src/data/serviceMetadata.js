import { servicePath, serviceImagePath } from './servicePages.js'
import { SERVICE_CATALOGUE } from './services.js'

export function serviceMetadata(service, origin = 'https://wind-think.com') {
  if (!service) return servicesOverviewMetadata(origin)
  const url = new URL(servicePath(service), origin).href
  return {
    title: 'WINDTHINK | ' + service.name,
    description: service.subtitle + ' ' + service.description,
    url,
    image: new URL(serviceImagePath(service.hero), origin).href,
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'Service', name: service.name, description: service.description, url, provider: { '@type': 'Organization', name: 'WINDTHINK', url: new URL('/about', origin).href } },
        { '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: new URL('/', origin).href },
          { '@type': 'ListItem', position: 2, name: 'Services', item: new URL('/services', origin).href },
          { '@type': 'ListItem', position: 3, name: service.name, item: url },
        ] },
      ],
    },
  }
}

function servicesOverviewMetadata(origin) {
  const url = new URL('/services', origin).href
  const description = `Renewable energy, engineering design and project consultancy from one multidisciplinary team. Explore all ${SERVICE_CATALOGUE.length} WINDTHINK services.`
  return {
    title: 'WINDTHINK | Services',
    description,
    url,
    image: new URL(serviceImagePath('services-overview'), origin).href,
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'CollectionPage', name: 'Our services', description, url },
        { '@type': 'ItemList', numberOfItems: SERVICE_CATALOGUE.length, itemListElement: SERVICE_CATALOGUE.map((service, index) => ({ '@type': 'ListItem', position: index + 1, name: service.name, url: new URL(service.href, origin).href })) },
        { '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: new URL('/', origin).href },
          { '@type': 'ListItem', position: 2, name: 'Services', item: url },
        ] },
      ],
    },
  }
}

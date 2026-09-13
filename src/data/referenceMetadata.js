import { projectPath } from './projects.js'

export const REFERENCE_DESCRIPTION = 'Wind-energy engineering references covering resource assessment, due diligence, contract advisory and owner engineering.'
export function referenceMetadata(project, origin) {
  const path = project ? projectPath(project) : '/references'
  const url = new URL(path, origin).href
  return {
    title: project ? project.name + ' | WINDTHINK References' : 'References | WINDTHINK',
    description: project ? [project.scope, project.client, project.country, project.capacity].filter(Boolean).join('. ') + '.' : REFERENCE_DESCRIPTION,
    url,
    image: new URL(project ? project.image.src : '/assets/reference-hero-1280.webp', origin).href,
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: project ? project.name : 'WINDTHINK References',
      url,
      description: project ? project.title : REFERENCE_DESCRIPTION,
      breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'References', item: new URL('/references', origin).href },
          ...(project ? [{ '@type': 'ListItem', position: 2, name: project.name, item: url }] : []),
        ],
      },
    },
  }
}

export const CORPORATE_MEDIA = {
  hero: { path: '/assets/corporate/turbine-hero', alt: 'Close view of a wind turbine rotor and nacelle overlooking a mountain wind farm' },
  about: { path: '/assets/services/design-review', alt: 'Engineering drawings being reviewed at a project office desk' },
  references: { path: '/assets/services/wind-layout', alt: 'Wind turbines and access roads along a mountain ridge' },
  partners: { path: '/assets/corporate/partners', alt: 'Engineering professionals collaborating around a table of technical drawings' },
  company: { path: '/assets/corporate/company', alt: 'Engineering drawings, a tablet and a hard hat in an office overlooking a substation' },
}

export const CORPORATE_DESTINATIONS = [
  { id: 'about', title: 'About Us', href: '/about', text: 'Learn about our multidisciplinary expertise and how we support energy projects.', action: 'About our company' },
  { id: 'references', title: 'References', href: '/references', text: 'Explore selected assignments and the engineering services we have delivered.', action: 'View our references' },
  { id: 'partners', title: 'Partners', href: '/about#partners', text: 'Discover the specialist companies we collaborate with.', action: 'Meet our partners' },
]

export const CORPORATE_APPROACH = [
  { title: 'Multidisciplinary team', text: 'Renewable energy, electrical, civil and geotechnical expertise.' },
  { title: 'Project-wide support', text: 'Engineering input from early development through project execution.' },
  { title: 'International experience', text: 'Local understanding supported by experience across different markets.' },
]

// Portfolio figures supplied by WINDTHINK (updated 2026-12-25); the plus sign always leads the number.
export const CORPORATE_STATS = [
  { value: '+5 GW', label: 'Project portfolio' },
  { value: '1,400 MW', label: 'Development support' },
  { value: '1,700 MW', label: 'Solar eBoP concept design' },
  { value: '+1 GW', label: 'Due diligence portfolio' },
]

export function corporateMetadata(origin = 'https://wind-think.com') {
  const url = new URL('/corporate', origin).href
  const description = 'Discover WINDTHINK, explore our project experience and meet the specialist partners we work with. Multidisciplinary engineering consultancy for energy projects.'
  return {
    title: 'Corporate | WINDTHINK',
    description,
    url,
    image: new URL(CORPORATE_MEDIA.hero.path + '-1280.webp', origin).href,
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'CollectionPage', name: 'Corporate', description, url, about: { '@type': 'Organization', name: 'WINDTHINK', url: new URL('/about', origin).href } },
        { '@type': 'ItemList', itemListElement: CORPORATE_DESTINATIONS.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.title, url: new URL(item.href, origin).href })) },
        { '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: new URL('/', origin).href },
          { '@type': 'ListItem', position: 2, name: 'Corporate', item: url },
        ] },
      ],
    },
  }
}

// Only pages from the main menu: Partners, Our Approach and Project footprint are not pages of their own.
export const CORPORATE_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services' },
  { label: 'About Us', href: '/about' },
  { label: 'References', href: '/references' },
  { label: 'Contact Us', href: '/contact' }
]

export const SERVICE_LINKS = [
  { label: 'Wind Energy', href: '/services/wind-energy' },
  { label: 'Solar Energy', href: '/services/solar-energy' },
  { label: 'Hydro Power', href: '/services#hydro-power' },
  { label: 'Engineering & Design', href: '/services#engineering-design' },
  { label: 'Project Advisory & Delivery', href: '/services#project-advisory' }
]

export const SOCIALS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/windthink/' },
  { label: 'Instagram', href: 'https://www.instagram.com/wind_think/' }
]

// The office address as Google Maps finds it; the map on the Contact page and the directions links both use it.
const MAP_QUERY = 'Karaduman Sk. No:1, Anadolu, 34275 Arnavutköy/İstanbul, Türkiye'

export const CONTACT = {
  office: 'Istanbul Headquarters',
  address: ['Anadolu Mah. Yıldırım Beyazıt Cad.', 'Karaduman Sk. No:1 D:3, Arnavutköy', 'Istanbul, Türkiye'],
  city: 'Istanbul, Türkiye',
  phone: '+90 212 497 09 82',
  phoneHref: 'tel:+902124970982',
  whatsappHref: '',
  email: 'info@wind-think.com',
  emailHref: 'mailto:info@wind-think.com',
  mapQuery: MAP_QUERY,
  directions: 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(MAP_QUERY) + '&travelmode=driving'
}

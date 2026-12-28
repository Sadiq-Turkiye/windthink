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

export const CONTACT = {
  office: 'Istanbul Headquarters',
  address: ['Anadolu Mah. Yıldırım Beyazıt Cad.', 'Karaduman Sk. No:1 D:3, Arnavutköy', 'Istanbul, Türkiye'],
  city: 'Istanbul, Türkiye',
  phone: '+90 212 497 09 82',
  phoneHref: 'tel:+902124970982',
  whatsappHref: '',
  email: 'info@wind-think.com',
  emailHref: 'mailto:info@wind-think.com',
  // Route to the same point as the map pin on the Contact page.
  directions: 'https://www.google.com/maps/dir/?api=1&destination=41.187002%2C28.741667&travelmode=driving'
}

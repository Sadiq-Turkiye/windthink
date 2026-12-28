import { useEffect } from 'react'
import { referenceMetadata } from '../data/referenceMetadata.js'

export default function ReferenceMetadata({ project, invalid }) {
  useEffect(() => {
    const origin = import.meta.env.VITE_SITE_URL || window.location.origin
    const metadata = referenceMetadata(project, origin)
    const previousTitle = document.title
    document.title = invalid ? 'WINDTHINK | Project not found' : metadata.title
    const undo = []
    function set(selector, tag, attrs) {
      const existing = document.head.querySelector(selector)
      const element = existing || document.createElement(tag)
      const previous = element.outerHTML
      Object.entries(attrs).forEach(([key, value]) => element.setAttribute(key, value))
      if (!existing) document.head.append(element)
      undo.push(() => { if (existing) element.outerHTML = previous; else element.remove() })
    }
    set('meta[name="description"]', 'meta', { name: 'description', content: metadata.description })
    set('meta[name="robots"]', 'meta', { name: 'robots', content: invalid ? 'noindex, follow' : 'index, follow' })
    set('link[rel="canonical"]', 'link', { rel: 'canonical', href: metadata.url })
    for (const [key, value] of Object.entries({ title: metadata.title, description: metadata.description, url: metadata.url, image: metadata.image, type: 'website' })) {
      set('meta[property="og:' + key + '"]', 'meta', { property: 'og:' + key, content: value })
    }
    set('meta[name="twitter:card"]', 'meta', { name: 'twitter:card', content: 'summary_large_image' })
    const previousSchema = document.getElementById('reference-schema')
    previousSchema?.remove()
    const schema = document.createElement('script')
    schema.id = 'reference-schema'
    schema.type = 'application/ld+json'
    schema.textContent = JSON.stringify(metadata.structuredData)
    document.head.append(schema)
    return () => {
      document.title = previousTitle
      undo.reverse().forEach(restore => restore())
      schema.remove()
      if (previousSchema) document.head.append(previousSchema)
    }
  }, [project, invalid])
  return null
}

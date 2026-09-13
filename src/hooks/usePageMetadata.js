import { useEffect } from 'react'

export default function usePageMetadata(metadata, schemaId = 'page-schema') {
  useEffect(() => {
    if (!metadata) return
    document.title = metadata.title
    const restore = []
    const update = (selector, tag, attributes, text) => {
      let node = document.head.querySelector(selector)
      const existed = Boolean(node)
      const previous = node?.cloneNode(true)
      if (!node) { node = document.createElement(tag); document.head.append(node) }
      Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value))
      if (text) node.textContent = text
      restore.push(() => existed ? node.replaceWith(previous) : node.remove())
    }
    update('meta[name="description"]', 'meta', { name: 'description', content: metadata.description })
    update('link[rel="canonical"]', 'link', { rel: 'canonical', href: metadata.url })
    for (const [property, content] of Object.entries({ 'og:type': 'website', 'og:title': metadata.title, 'og:description': metadata.description, 'og:url': metadata.url, 'og:image': metadata.image })) {
      update(`meta[property="${property}"]`, 'meta', { property, content })
    }
    update('#' + schemaId, 'script', { id: schemaId, type: 'application/ld+json' }, JSON.stringify(metadata.structuredData))
    return () => restore.forEach(reset => reset())
  }, [metadata, schemaId])
}

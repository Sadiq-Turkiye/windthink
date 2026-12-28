import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer, loadEnv } from 'vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { PROJECTS, projectPath } from '../src/data/projects.js'
import { referenceMetadata } from '../src/data/referenceMetadata.js'
import { SERVICE_PAGES, SERVICE_REDIRECTS, servicePath } from '../src/data/servicePages.js'
import { serviceMetadata } from '../src/data/serviceMetadata.js'
import { homeMetadata } from '../src/data/home.js'
import { LEGAL_PAGES, legalPath } from '../src/data/legal.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const env = loadEnv('production', root, '')
const origin = process.env.VITE_SITE_URL || env.VITE_SITE_URL || 'https://wind-think.com'
if (!/^https?:$/.test(new URL(origin).protocol)) throw new Error('VITE_SITE_URL must be an HTTP(S) URL')
const manifest = JSON.parse(await readFile(path.join(root, 'dist/.vite/manifest.json'), 'utf8'))
const entry = manifest['index.html']
const appShell = await readFile(path.join(root, 'dist/index.html'), 'utf8')
// Tab icons come from index.html, so every generated page shows the same ones.
const icons = (appShell.match(/<link rel="(?:icon|apple-touch-icon)"[^>]*>/g) || []).join('\n')
if (!icons) throw new Error('No tab icon links found in index.html')
const server = await createServer({
  root,
  server: { middlewareMode: true },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [], entries: [] },
})
const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]))

try {
  const { default: StaticPage } = await server.ssrLoadModule('/src/components/ReferenceStaticPage.jsx')
  for (const project of [undefined, ...PROJECTS]) {
    const metadata = referenceMetadata(project, origin)
    const content = renderToStaticMarkup(createElement(StaticPage, { project }))
    const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(metadata.title)}</title>
<meta name="description" content="${escape(metadata.description)}">
<link rel="canonical" href="${escape(metadata.url)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${escape(metadata.title)}">
<meta property="og:description" content="${escape(metadata.description)}">
<meta property="og:url" content="${escape(metadata.url)}">
<meta property="og:image" content="${escape(metadata.image)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#202344">
${icons}
<script id="reference-schema" type="application/ld+json">${JSON.stringify(metadata.structuredData).replace(/</g, '\\u003c')}</script>
${(entry.css || []).map(css => '<link rel="stylesheet" href="/' + escape(css) + '">').join('\n')}
<script type="module" crossorigin src="/${escape(entry.file)}"></script>
</head><body><div id="root">${content}</div></body></html>`
    const route = project ? projectPath(project) : '/references'
    const directory = path.join(root, 'dist', route)
    await mkdir(directory, { recursive: true })
    await writeFile(path.join(directory, 'index.html'), html)
    // Support static hosts that resolve clean URLs via .html as well as directory indexes.
    await writeFile(path.join(root, 'dist', route + '.html'), html)
  }
  const { default: ServiceDetail } = await server.ssrLoadModule('/src/components/ServiceDetail.jsx')
  const { default: Services } = await server.ssrLoadModule('/src/components/Services.jsx')
  const { default: Home } = await server.ssrLoadModule('/src/components/Home.jsx')
  const contentPages = [
    { component: Home, route: '/', metadata: homeMetadata(origin), schemaId: 'home-schema' },
    { component: Services, route: '/services', metadata: serviceMetadata(undefined, origin) },
    ...SERVICE_PAGES.map(service => ({ component: ServiceDetail, props: { service }, route: servicePath(service), metadata: serviceMetadata(service, origin) })),
  ]
  for (const page of contentPages) {
    const { metadata, route } = page
    const content = renderToStaticMarkup(createElement(page.component, page.props))
    const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(metadata.title)}</title>
<meta name="description" content="${escape(metadata.description)}">
<link rel="canonical" href="${escape(metadata.url)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${escape(metadata.title)}">
<meta property="og:description" content="${escape(metadata.description)}">
<meta property="og:url" content="${escape(metadata.url)}">
<meta property="og:image" content="${escape(metadata.image)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#202344">
${icons}
<script id="${page.schemaId || 'service-schema'}" type="application/ld+json">${JSON.stringify(metadata.structuredData).replace(/</g, '\\u003c')}</script>
${(entry.css || []).map(css => '<link rel="stylesheet" href="/' + escape(css) + '">').join('\n')}
<script type="module" crossorigin src="/${escape(entry.file)}"></script>
</head><body><div id="root"><main>${content}</main></div></body></html>`
    const directory = path.join(root, 'dist', route)
    await mkdir(directory, { recursive: true })
    await writeFile(path.join(directory, 'index.html'), html)
    if (route !== '/') await writeFile(path.join(root, 'dist', route + '.html'), html)
  }
  // Give the remaining public routes real entry files on static hosts.
  // Each gets its own title, description, canonical link and sharing preview, so search engines and
  // LinkedIn see the right page without running JavaScript.
  const shareImage = new URL('/assets/home/turbine-hero-1600.webp', origin).href
  const shellPages = [
    { route: 'about', title: 'WINDTHINK | About Us', description: 'WINDTHINK is a multidisciplinary engineering and consultancy team for energy projects, combining wind resource, electrical, civil, structural, geotechnical and financial expertise from greenfield to ready-to-build.' },
    { route: 'contact', title: 'WINDTHINK | Contact Us', description: 'Talk to WINDTHINK about your renewable energy project. Visit our Istanbul office, call +90 212 497 09 82 or email info@wind-think.com.' },
    ...LEGAL_PAGES.map(page => ({ route: page.id, title: 'WINDTHINK | ' + page.title, description: page.title + ' for the WINDTHINK website: how we handle your information and the terms for using this site.' })),
  ]
  for (const page of shellPages) {
    const url = new URL('/' + page.route, origin).href
    const head = `<title>${escape(page.title)}</title>
<meta name="description" content="${escape(page.description)}">
<link rel="canonical" href="${escape(url)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${escape(page.title)}">
<meta property="og:description" content="${escape(page.description)}">
<meta property="og:url" content="${escape(url)}">
<meta property="og:image" content="${escape(shareImage)}">
<meta name="twitter:card" content="summary_large_image">`
    const html = appShell.replace(/<title>[\s\S]*?<\/title>/, () => head)
    const directory = path.join(root, 'dist', page.route)
    await mkdir(directory, { recursive: true })
    await writeFile(path.join(directory, 'index.html'), html)
    await writeFile(path.join(root, 'dist', page.route + '.html'), html)
  }
  // The Corporate page was removed: its old address forwards to About Us.
  {
    const target = new URL('/about', origin).href
    const html = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Redirecting</title><link rel="canonical" href="' + escape(target) + '"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=' + escape(target) + '"><script>location.replace(' + JSON.stringify(target) + ' + location.hash)</script></head><body><a href="' + escape(target) + '">About Us</a></body></html>'
    await mkdir(path.join(root, 'dist', 'corporate'), { recursive: true })
    await writeFile(path.join(root, 'dist', 'corporate', 'index.html'), html)
    await writeFile(path.join(root, 'dist', 'corporate.html'), html)
  }
  // Retired service URLs: a static page that forwards to the replacement service.
  for (const [from, to] of Object.entries(SERVICE_REDIRECTS)) {
    const target = '/services/' + to
    const html = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Redirecting</title><link rel="canonical" href="' + escape(new URL(target, origin).href) + '"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=' + target + '"><script>location.replace(' + JSON.stringify(target) + ' + location.hash)</script></head><body><p><a href="' + target + '">Continue to the service page</a></p></body></html>'
    const directory = path.join(root, 'dist', 'services', from)
    await mkdir(directory, { recursive: true })
    await writeFile(path.join(directory, 'index.html'), html)
    await writeFile(path.join(root, 'dist', 'services', from + '.html'), html)
  }
  const urls = ['/', '/about', '/services', '/references', '/contact', ...LEGAL_PAGES.map(legalPath), ...PROJECTS.map(projectPath), ...SERVICE_PAGES.map(servicePath)]
  await writeFile(path.join(root, 'dist/robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + new URL('/sitemap.xml', origin).href + '\n')
  await writeFile(path.join(root, 'dist/sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls.map(url => '<url><loc>' + escape(new URL(url, origin).href) + '</loc></url>').join('') + '</urlset>')
  console.log('Pre-rendered References and ' + PROJECTS.length + ' project pages, with metadata and sitemap.')
  console.log('Pre-rendered the Services overview and ' + SERVICE_PAGES.length + ' service detail pages.')
  console.log('Pre-rendered the Home page.')
  // The Partners page now lives on About Us: old links redirect there.
  console.log('Created static entry files for About, Contact and the ' + LEGAL_PAGES.length + ' legal pages, and a redirect from Partners.')
} finally {
  await server.close()
}

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer, loadEnv } from 'vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { PROJECTS, projectPath } from '../src/data/projects.js'
import { referenceMetadata } from '../src/data/referenceMetadata.js'
import { SERVICE_PAGES, servicePath } from '../src/data/servicePages.js'
import { serviceMetadata } from '../src/data/serviceMetadata.js'
import { corporateMetadata } from '../src/data/corporate.js'
import { homeMetadata } from '../src/data/home.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const env = loadEnv('production', root, '')
const origin = process.env.VITE_SITE_URL || env.VITE_SITE_URL || 'https://wind-think.com'
if (!/^https?:$/.test(new URL(origin).protocol)) throw new Error('VITE_SITE_URL must be an HTTP(S) URL')
const manifest = JSON.parse(await readFile(path.join(root, 'dist/.vite/manifest.json'), 'utf8'))
const entry = manifest['index.html']
const appShell = await readFile(path.join(root, 'dist/index.html'), 'utf8')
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
<meta name="theme-color" content="#26254f">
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
  const { default: Corporate } = await server.ssrLoadModule('/src/components/Corporate.jsx')
  const { default: Home } = await server.ssrLoadModule('/src/components/Home.jsx')
  const contentPages = [
    { component: Home, route: '/', metadata: homeMetadata(origin), schemaId: 'home-schema' },
    { component: Services, route: '/services', metadata: serviceMetadata(undefined, origin) },
    ...SERVICE_PAGES.map(service => ({ component: ServiceDetail, props: { service }, route: servicePath(service), metadata: serviceMetadata(service, origin) })),
    { component: Corporate, route: '/corporate', metadata: corporateMetadata(origin), schemaId: 'corporate-schema' },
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
<meta name="theme-color" content="#26254f">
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
  for (const route of ['about', 'contact']) {
    const directory = path.join(root, 'dist', route)
    await mkdir(directory, { recursive: true })
    await writeFile(path.join(directory, 'index.html'), appShell)
    await writeFile(path.join(root, 'dist', route + '.html'), appShell)
  }
  const urls = ['/', '/about', '/corporate', '/services', '/references', '/contact', ...PROJECTS.map(projectPath), ...SERVICE_PAGES.map(servicePath)]
  await writeFile(path.join(root, 'dist/sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls.map(url => '<url><loc>' + escape(new URL(url, origin).href) + '</loc></url>').join('') + '</urlset>')
  console.log('Pre-rendered References and ' + PROJECTS.length + ' project pages, with metadata and sitemap.')
  console.log('Pre-rendered the Services overview and ' + SERVICE_PAGES.length + ' service detail pages.')
  console.log('Pre-rendered the Corporate overview.')
  console.log('Pre-rendered the Home page.')
  // The Partners page now lives on About Us: old links redirect there.
  const partnersRedirect = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Partners | WINDTHINK</title><link rel="canonical" href="' + escape(new URL('/about#partners', origin).href) + '"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=/about#partners"><script>location.replace("/about#partners")</script></head><body><a href="/about#partners">Our partners are now on the About Us page.</a></body></html>'
  await mkdir(path.join(root, 'dist', 'partners'), { recursive: true })
  await writeFile(path.join(root, 'dist', 'partners', 'index.html'), partnersRedirect)
  await writeFile(path.join(root, 'dist', 'partners.html'), partnersRedirect)
  console.log('Created static entry files for About and Contact, and a redirect from Partners.')
} finally {
  await server.close()
}

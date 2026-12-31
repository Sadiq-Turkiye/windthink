import { useEffect, useState } from 'react'
import { Navigation } from 'lucide-react'
import { CONTACT } from '../data/site.js'

/* Keyless Google Maps embed that searches the written office address, so the pin and its label match the
   address on the page. (The old embed pointed at a nearby Google place labelled "İslambey, Yıldırım Beyazıt Cd. 19-1".) */
const EMBED = 'https://maps.google.com/maps?q=' + encodeURIComponent(CONTACT.mapQuery) + '&hl=en&z=17&output=embed'

export default function MapSection() {
  const [loaded, setLoaded] = useState(false)

  /* The embed usually fires onLoad; clear the placeholder regardless so it can never stick. */
  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 8000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <section className="section map-section" id="office" tabIndex={-1} aria-label="Office location">
      <div className="container">
        <div className="section-head">
          <h2>Visit us in Istanbul</h2>
          <a className="btn btn-solid map-directions" href={CONTACT.directions} target="_blank" rel="noopener noreferrer" aria-label="Get directions to the WINDTHINK office in Google Maps (opens in a new tab)">
            <Navigation aria-hidden="true" />
            Get directions
          </a>
        </div>

        <div className={loaded ? 'map is-loaded' : 'map'}>
          <span className="map-loading">Loading map…</span>
          <iframe
            className="live-map"
            title="Map showing the WINDTHINK office in Arnavutköy, Istanbul"
            src={EMBED}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            onLoad={() => setLoaded(true)}
          />
        </div>
      </div>
    </section>
  )
}


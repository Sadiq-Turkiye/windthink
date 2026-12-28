import { useEffect, useState } from 'react'
import { Navigation } from 'lucide-react'
import { CONTACT } from '../data/site.js'

/* Google Maps "Share -> Embed a map" iframe for the office address: keyless, drops a pin on the place. */
const EMBED = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3002.594904941553!2d28.741667!3d41.187002!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14caabc0380a72ff%3A0xfa9302fc01ecdd24!2zxLBzbGFtYmV5LCBZxLFsZMSxcsSxbSBCZXlhesSxdCBDZC4gMTktMSBEOjMsIDM0Mjc1IEFybmF2dXRrw7Z5L8Swc3RhbmJ1bCwgVMO8cmtpeWU!5e0!3m2!1sen!2str!4v1789242254847!5m2!1sen!2str'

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


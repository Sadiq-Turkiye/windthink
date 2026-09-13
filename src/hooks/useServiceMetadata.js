import { useMemo } from 'react'
import { serviceMetadata } from '../data/serviceMetadata.js'
import usePageMetadata from './usePageMetadata.js'

export default function useServiceMetadata(service, overview = false) {
  const metadata = useMemo(() => service || overview ? serviceMetadata(service, import.meta.env.VITE_SITE_URL || 'https://wind-think.com') : null, [service, overview])
  usePageMetadata(metadata, 'service-schema')
}

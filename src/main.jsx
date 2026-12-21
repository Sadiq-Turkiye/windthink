import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles/global.css'
import './styles/refinements.css'
import './styles/contact.css'
import './styles/enquiry.css'
import './styles/services.css'
import './styles/navigation.css'
import './styles/image-sizes.css'
import './styles/partners.css'
import './styles/references.css'
import './styles/quick-contact.css'
import './styles/service-detail.css'
import './styles/hero-layout.css'
import './styles/hero-unify.css'
import './styles/about.css'
import './styles/polish.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

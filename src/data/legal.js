import { CONTACT } from './site.js'

// Legal pages. Text supports [label](href) links; a block is a paragraph string or { list: [...] }.
const address = CONTACT.address.join(', ')
const contactBlock = [
  `WINDTHINK, ${address}`,
  { list: [`Email: [${CONTACT.email}](${CONTACT.emailHref})`, `Phone: [${CONTACT.phone}](${CONTACT.phoneHref})`] },
]

export const LEGAL_PAGES = [
  {
    id: 'privacy-policy',
    title: 'Privacy Policy',
    sections: [
      { id: 'who-we-are', title: 'Who we are', body: [
        `This website is operated by WINDTHINK, an engineering and consultancy company for renewable energy projects based in Istanbul, Türkiye. WINDTHINK is the data controller for the personal data described in this policy.`,
        ...contactBlock,
      ] },
      { id: 'what-we-collect', title: 'What we collect', body: [
        'We keep the personal data we collect to a minimum.',
        { list: [
          '**Enquiries.** When you submit the contact form, your name, email address, company, country, the services you are interested in and your project description are sent to Web3Forms, our form provider, which forwards them to us by email. Web3Forms also receives technical information such as your IP address. See the [Web3Forms Privacy Policy](https://web3forms.com/privacy) for details.',
          '**Direct contact.** If you email or call us, we receive your contact details and the content of your message.',
          '**Technical data.** This website runs on a server operated by our web hosting provider and is delivered through Cloudflare, a content delivery and security service. As with any website, both receive technical information such as your IP address, browser type and the pages requested, so that they can deliver the site and keep it secure.',
          '**Website statistics.** We use Cloudflare Web Analytics to understand how the website is used and how well it performs. A small script on each page sends Cloudflare technical information about your visit, such as the page viewed, the page that referred you, your browser and device type, and page loading times. It does not set cookies or store information in your browser. We do not use advertising tools or track you across other websites. See the [Cloudflare Privacy Policy](https://www.cloudflare.com/privacypolicy/) for details.',
          '**Embedded map.** The Contact page shows our office location using an embedded Google Map. When the map loads, Google receives technical information such as your IP address. See our [Cookie Policy](/cookie-policy) for details.',
        ] },
      ] },
      { id: 'how-we-use-it', title: 'How we use it', body: [
        'We use personal data only to:',
        { list: [
          'respond to your enquiry and discuss your project;',
          'deliver, secure and improve this website;',
          'prepare proposals and manage our business relationship with you or your organisation;',
          'meet our legal, accounting and regulatory obligations.',
        ] },
        'We do not sell personal data, and we do not use it for marketing without your consent.',
      ] },
      { id: 'legal-basis', title: 'Legal basis', body: [
        'We process personal data in line with the Turkish Personal Data Protection Law No. 6698 (KVKK) and, where it applies, the EU General Data Protection Regulation (GDPR). Depending on the situation, we rely on:',
        { list: [
          'your explicit consent, which you give through the contact form and can withdraw at any time;',
          'the need to take steps at your request before entering into a contract, or to perform a contract;',
          'our legitimate interest in responding to business enquiries, running our company, and keeping this website secure and working well;',
          'compliance with a legal obligation.',
        ] },
      ] },
      { id: 'sharing', title: 'Sharing your data', body: [
        'We share personal data only where necessary:',
        { list: [
          'with service providers that support our operations, such as web hosting, website delivery and statistics (Cloudflare), contact form delivery (Web3Forms), email and IT providers, under appropriate confidentiality obligations;',
          'with partners or subcontractors working on your project, and only with your agreement;',
          'with authorities, courts or professional advisers when the law requires it.',
        ] },
      ] },
      { id: 'international-transfers', title: 'International transfers', body: [
        'Some of our service providers may process data outside Türkiye or the European Economic Area. Where this happens, we make sure the transfer meets the requirements of the applicable data protection law.',
      ] },
      { id: 'retention', title: 'How long we keep it', body: [
        'We keep enquiry and business correspondence for as long as needed to respond to you and manage our relationship, and afterwards for the periods required by law. We then delete or anonymise it.',
      ] },
      { id: 'your-rights', title: 'Your rights', body: [
        'Under KVKK (Article 11) and, where it applies, the GDPR, you have the right to:',
        { list: [
          'learn whether we process your personal data and request information about it;',
          'ask us to correct, delete or restrict the use of your data;',
          'object to processing and, where applicable, receive your data in a portable format;',
          'withdraw your consent at any time, without affecting processing carried out before;',
          'claim compensation for damage caused by unlawful processing.',
        ] },
        `To exercise these rights, email us at [${CONTACT.email}](${CONTACT.emailHref}). We will respond within the time limits set by law. You may also complain to the Turkish Personal Data Protection Authority (KVKK) or, if you are in the EU, to your local data protection authority.`,
      ] },
      { id: 'security', title: 'Security', body: [
        'We use appropriate technical and organisational measures to protect personal data against loss, misuse and unauthorised access. No method of transmission over the internet is completely secure, so please avoid sending sensitive information by email.',
      ] },
      { id: 'changes', title: 'Changes to this policy', body: [
        'We may update this policy from time to time. The version published on this page is the one that applies.',
      ] },
      { id: 'contact', title: 'Contact', body: contactBlock },
    ],
  },
  {
    id: 'cookie-policy',
    title: 'Cookie Policy',
    sections: [
      { id: 'what-are-cookies', title: 'What cookies are', body: [
        'Cookies are small text files that a website stores on your device. Similar technologies, such as local storage, work in a comparable way. They can be used to make a site work, remember preferences or track visitors.',
      ] },
      { id: 'our-cookies', title: 'Cookies we set', body: [
        'The WINDTHINK website does not set its own cookies. We do not use analytics, advertising or social media tracking cookies, and we do not store tracking information in your browser. The website statistics described in our [Privacy Policy](/privacy-policy) work without cookies.',
      ] },
      { id: 'third-party', title: 'Third-party services', body: [
        'This website uses the following services from other providers. Google Maps may set its own cookies or use similar technologies:',
        { table: {
          head: ['Provider', 'Where', 'Purpose', 'More information'],
          rows: [[
            'Google Maps',
            '[Contact page](/contact#office)',
            'Shows our office location on an embedded map. Google may set cookies and receives technical data such as your IP address when the map loads.',
            '[Google Privacy Policy](https://policies.google.com/privacy)',
          ], [
            'Cloudflare',
            'All pages',
            'Delivers and protects the website, and measures visits and page speed with Cloudflare Web Analytics. The statistics script does not set cookies. Cloudflare receives technical data such as your IP address.',
            '[Cloudflare Privacy Policy](https://www.cloudflare.com/privacypolicy/)',
          ]],
        } },
        'Links to LinkedIn, Instagram and partner websites take you to those sites, where their own cookie policies apply.',
      ] },
      { id: 'managing-cookies', title: 'Managing cookies', body: [
        'You can block or delete cookies in your browser settings. If you block third-party cookies, the embedded map may not load. You can still find our office with the **Get directions** link on the Contact page.',
      ] },
      { id: 'changes', title: 'Changes to this policy', body: [
        'If we add services that use cookies, we will update this policy and, where required, ask for your consent first.',
      ] },
      { id: 'contact', title: 'Contact', body: contactBlock },
    ],
  },
  {
    id: 'terms-and-conditions',
    title: 'Terms and Conditions',
    sections: [
      { id: 'about', title: 'About these terms', body: [
        'These terms apply to your use of this website, which is operated by WINDTHINK. By using the website, you accept these terms. If you do not agree with them, please do not use the website.',
      ] },
      { id: 'use', title: 'Using the website', body: [
        'You may use this website for lawful purposes only. You must not:',
        { list: [
          'try to gain unauthorised access to the website or the systems that host it;',
          'interfere with the website’s operation or security, or introduce malicious code;',
          'copy or reuse the website’s content for commercial purposes without our written permission.',
        ] },
      ] },
      { id: 'information', title: 'Information on the website', body: [
        'The content of this website is general information about WINDTHINK and its services. It is not professional, engineering, financial or legal advice, and you should not rely on it for project decisions.',
        'Project references, capacities and figures describe past work and may be simplified. Our services are provided only under a separate written agreement, which takes precedence over anything on this website.',
      ] },
      { id: 'enquiries', title: 'Enquiries', body: [
        'Sending us an enquiry does not create a contract or oblige either party to work together. How we handle the details you send is described in our [Privacy Policy](/privacy-policy).',
      ] },
      { id: 'intellectual-property', title: 'Intellectual property', body: [
        'The text, illustrations, graphics, design and the WINDTHINK name and logo on this website belong to WINDTHINK or its licensors and are protected by intellectual property law. Partner and client names and logos belong to their respective owners and are shown with reference to our work with them.',
      ] },
      { id: 'links', title: 'Links to other websites', body: [
        'This website links to websites run by others, such as partners and social networks. We are not responsible for their content or their privacy practices.',
      ] },
      { id: 'liability', title: 'Limitation of liability', body: [
        'We take care to keep this website accurate and available, but we do not guarantee that it is complete, current or free of errors or interruptions. To the extent permitted by law, WINDTHINK is not liable for any loss arising from the use of, or inability to use, this website or the information on it.',
      ] },
      { id: 'privacy', title: 'Privacy and cookies', body: [
        'Our [Privacy Policy](/privacy-policy) and [Cookie Policy](/cookie-policy) explain how we handle personal data and cookies.',
      ] },
      { id: 'changes', title: 'Changes to these terms', body: [
        'We may update these terms at any time. The version published on this page is the one that applies. Continuing to use the website after a change means you accept the updated terms.',
      ] },
      { id: 'law', title: 'Governing law', body: [
        'These terms are governed by the laws of the Republic of Türkiye. The courts and enforcement offices of Istanbul have jurisdiction over any dispute arising from them.',
      ] },
      { id: 'contact', title: 'Contact', body: contactBlock },
    ],
  },
]

export const legalPath = page => '/' + page.id
export const getLegalPage = id => LEGAL_PAGES.find(page => page.id === id)

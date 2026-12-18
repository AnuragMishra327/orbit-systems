
import { Routes, Route, useLocation } from 'react-router-dom'
import { useEffect, lazy, Suspense } from 'react'

const Home = lazy(() => import('./pages/Home/Home'))
const Services = lazy(() => import('./pages/Services/Services'))
const Pricing = lazy(() => import('./pages/Pricing/Pricing'))
const Work = lazy(() => import('./pages/Work/Work'))
const Process = lazy(() => import('./pages/Process/Process'))
const About = lazy(() => import('./pages/About/About'))
const Contact = lazy(() => import('./pages/Contact/Contact'))

const seoData: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'ORBIT SYSTEMS | Website Design & Development',
    description: 'ORBIT SYSTEMS builds modern, responsive and high-performance websites for businesses in India and worldwide.',
  },
  '/services': {
    title: 'Web Design & Development Services | ORBIT SYSTEMS',
    description: 'Explore ORBIT SYSTEMS services, including website design, web development and custom digital experiences for businesses.',
  },
  '/pricing': {
    title: 'Website Development Pricing | ORBIT SYSTEMS',
    description: 'Explore affordable website design and development packages from ORBIT SYSTEMS for startups, professionals and businesses.',
  },
  '/work': {
    title: 'Our Projects & Portfolio | ORBIT SYSTEMS',
    description: 'Explore selected web development, AI and software projects created by ORBIT SYSTEMS.',
  },
  '/process': {
    title: 'Our Development Process | ORBIT SYSTEMS',
    description: 'Discover how ORBIT SYSTEMS plans, designs, develops and delivers modern websites and digital experiences.',
  },
  '/about': {
    title: 'About ORBIT SYSTEMS | Digital Solutions',
    description: 'Learn about ORBIT SYSTEMS, our approach to creative web design, modern development and digital solutions.',
  },
  '/contact': {
    title: 'Contact ORBIT SYSTEMS | Start a Project',
    description: 'Get in touch with ORBIT SYSTEMS to discuss your website design, development or digital project.',
  },
}

function PageSEO() {
  const { pathname } = useLocation()

  useEffect(() => {
    const page = seoData[pathname] || seoData['/']

    document.title = page.title

    const setMeta = (name: string, content: string, attribute = 'name') => {
      let element = document.querySelector<HTMLMetaElement>(
        `meta[${attribute}="${name}"]`
      )

      if (!element) {
        element = document.createElement('meta')
        element.setAttribute(attribute, name)
        document.head.appendChild(element)
      }

      element.content = content
    }

    setMeta('description', page.description)
    setMeta('og:title', page.title, 'property')
    setMeta('og:description', page.description, 'property')
    setMeta('twitter:card', 'summary_large_image')
    setMeta('twitter:title', page.title)
    setMeta('twitter:description', page.description)
  }, [pathname])

  return null
}

export default function App() {
  return (
    <>
      <PageSEO />

      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/work" element={<Work />} />
          <Route path="/process" element={<Process />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </Suspense>
    </>
  )
}

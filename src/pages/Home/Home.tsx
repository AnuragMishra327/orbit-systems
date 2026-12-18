
import { useRef } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

import OrbitalScene from '../../components/OrbitalScene/OrbitalScene'
import Navigation from '../../components/Navigation/Navigation'
import Spacecraft from '../../components/Spacecraft/Spacecraft'

export default function Home() {
  const brandRef = useRef<HTMLButtonElement>(null)
  const navigate = useNavigate()

  return (
    <main className="orbit-home">
      <OrbitalScene />

      <Spacecraft targetRef={brandRef} />

      <header className="topbar">
        <button
          ref={brandRef}
          className="brand"
          onClick={() => navigate('/')}
          aria-label="Return to homepage"
        >
          <img
  src="/orbit-symbol.png"
  alt="ORBIT SYSTEMS logo"
  className="brand-symbol-image"
/>
          <span>
            ORBIT<span className="brand-light"> SYSTEMS</span>
          </span>
        </button>

        <span className="top-index">EST. 2026</span>
      </header>

      <section className="hero-content">
        <motion.p
          className="eyebrow"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          ENGINEERING THE DIGITAL FUTURE
        </motion.p>

        <motion.div
          className="hero-copy"
          initial={{
            opacity: 0,
            y: 25,
            filter: 'blur(8px)',
          }}
          animate={{
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
          }}
          transition={{ duration: 0.65 }}
        >
          <h1>
            EXPLORE
            <br />
            <span>BEYOND.</span>
          </h1>

          <p>
            We transform ambitious ideas into extraordinary digital experiences.
          </p>
        </motion.div>
      </section>

      <Navigation
        onNavigate={(page) => navigate(`/${page}`)}
      />

      <footer className="bottom-bar">
        <span className="bottom-line" />
        <span>© ORBIT SYSTEMS 2026</span>
      </footer>

      <div className="ambient-glow" />
      <div className="grain-overlay" />
    </main>
  )
}

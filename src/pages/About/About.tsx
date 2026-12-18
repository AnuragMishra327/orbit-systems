
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

export default function About() {
  const navigate = useNavigate()

  return (
    <main className="inner-page">
      <header className="inner-header">
        <button className="brand" onClick={() => navigate('/')}>
          <img
  src="/orbit-symbol.png"
  alt="ORBIT SYSTEMS logo"
  className="brand-symbol-image"
/>
          <span>
            ORBIT<span className="brand-light"> SYSTEMS</span>
          </span>
        </button>

        <button className="back-button" onClick={() => navigate('/')}>
          ← BACK TO HOME
        </button>
      </header>

      <section className="inner-content">
        <motion.p
          className="eyebrow"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
        >
          WHO WE ARE / 04
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          BEYOND
          <br />
          <span>BOUNDARIES.</span>
        </motion.h1>

        <motion.p
          className="inner-description"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          ORBIT SYSTEMS is a technology-driven company focused on
          engineering digital experiences, intelligent software
          and meaningful solutions for a changing world.
          We believe ambitious ideas deserve thoughtful engineering.
        </motion.p>

        {/* Founder and CEO */}
        <motion.div
          className="founder-section"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.7 }}
        >
          <div className="founder-heading">
            <span className="eyebrow">THE PERSON BEHIND ORBIT</span>
            <span className="founder-index">FOUNDER / 01</span>
          </div>

          <div className="founder-content">
            <div className="founder-photo">
              <img
  src="/founder.webp"
  alt="Anurag Mishra, Founder and CEO of ORBIT SYSTEMS"
  loading="lazy"
  decoding="async"
/>
            </div>

            <div className="founder-info">
              <span className="founder-role">FOUNDER & CEO</span>

              <h2>Anurag Mishra</h2>

              <p className="founder-education">
                B.Tech Computer Science & Engineering
                <br />
                Pranveer Singh Institute of Technology (PSIT), Kanpur
                <br />
                Third-Year Student
              </p>

              <p className="founder-bio">
                Anurag Mishra is the Founder and CEO of ORBIT SYSTEMS.
                A third-year Computer Science and Engineering student
                at PSIT Kanpur, he is passionate about technology,
                software development and building intelligent digital
                solutions. Through ORBIT SYSTEMS, he aims to turn
                ambitious ideas into practical, impactful products
                through creativity, engineering and continuous innovation.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Vision and mission */}
        <div className="about-statement">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
          >
            <span className="eyebrow">OUR VISION</span>
            <h2>Make technology move possibilities forward.</h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <span className="eyebrow">OUR MISSION</span>
            <h2>Turn ambitious ideas into purposeful digital products.</h2>
          </motion.div>
        </div>
      </section>

      <footer className="inner-footer">
        © ORBIT SYSTEMS 2026
      </footer>
    </main>
  )
}

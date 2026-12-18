
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

const services = [
  {
    number: '01',
    title: 'Digital Experiences',
    description:
      'We design and develop immersive digital experiences that make brands stand out.',
  },
  {
    number: '02',
    title: 'Software Engineering',
    description:
      'We build scalable, reliable software solutions tailored to real-world challenges.',
  },
  {
    number: '03',
    title: 'Artificial Intelligence',
    description:
      'We create intelligent applications and AI-powered systems that simplify complex work.',
  },
  {
    number: '04',
    title: 'Web Development',
    description:
      'We develop high-performance websites and applications with precision and purpose.',
  },
]

export default function Services() {
  const navigate = useNavigate()

  return (
    <main className="inner-page">
      <header className="inner-header">
        <button className="brand" onClick={() => navigate('/')}>
          <img src="/orbit-symbol.png" alt="ORBIT SYSTEMS logo" className="brand-symbol-image" />
          <span>ORBIT<span className="brand-light"> SYSTEMS</span></span>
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
          WHAT WE DO / 01
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          ENGINEERED
          <br />
          <span>FOR WHAT'S NEXT.</span>
        </motion.h1>

        <p className="inner-description">
          We combine technology, creativity and engineering
          to transform ambitious ideas into meaningful digital products.
        </p>

        <div className="service-list">
          {services.map((service, index) => (
            <motion.article
              className="service-item"
              key={service.number}
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.12 }}
            >
              <span className="service-number">{service.number}</span>

              <div>
                <h2>{service.title}</h2>
                <p>{service.description}</p>
              </div>

              <span className="service-arrow">↗</span>
            </motion.article>
          ))}
        </div>
      </section>

      <footer className="inner-footer">
        © ORBIT SYSTEMS 2026
      </footer>
    </main>
  )
}

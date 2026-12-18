
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

const steps = [
  {
    number: '01',
    title: 'DISCOVER',
    description:
      'We understand your vision, identify the real challenge and explore the opportunities.',
  },
  {
    number: '02',
    title: 'STRATEGIZE',
    description:
      'We define the direction, establish priorities and create a clear roadmap.',
  },
  {
    number: '03',
    title: 'DESIGN',
    description:
      'We shape intuitive experiences with thoughtful design and purposeful interactions.',
  },
  {
    number: '04',
    title: 'ENGINEER',
    description:
      'We transform the concept into a reliable, high-performance digital product.',
  },
  {
    number: '05',
    title: 'EVOLVE',
    description:
      'We refine, improve and scale the product as new possibilities emerge.',
  },
]

export default function Process() {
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
          HOW WE WORK / 03
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          BUILT WITH
          <br />
          <span>INTENTION.</span>
        </motion.h1>

        <p className="inner-description">
          Great outcomes don't happen by accident.
          They emerge from a process built on clarity, creativity and precision.
        </p>

        <div className="process-list">
          {steps.map((step, index) => (
            <motion.article
              className="process-item"
              key={step.number}
              initial={{ opacity: 0, x: -25 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.12 }}
            >
              <span className="service-number">{step.number}</span>

              <h2>{step.title}</h2>

              <p>{step.description}</p>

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


import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'


const projects = [
  {
    number: '01',
    name: 'SENTINEL',
    category: 'INTELLIGENT MONITORING',
    description:
      'An intelligent monitoring platform designed to track changes across websites, APIs and important information sources.',
    github: 'https://github.com/AnuragMishra327/Sentinel',
    live: 'https://sentinel-live.netlify.app/',
  },
  {
    number: '02',
    name: 'OMNIVORE',
    category: 'AUTONOMOUS AI AGENTS',
    description:
      'A cognitive operating system for autonomous AI agents, built to transform complex tasks into intelligent AI-powered workflows.',
    github: 'https://github.com/AnuragMishra327/omnivore-ai',
    live: 'https://omnivore-app.onrender.com/',
  },
  {
    number: '03',
    name: 'NOTESNEST',
    category: 'EDUCATION TECHNOLOGY',
    description:
      'A digital learning platform where students can discover, access and share academic notes and study materials.',
    github: 'https://github.com/AnuragMishra327/stuffing-minds-notesnest',
    live: 'https://stuffing-minds-notesnest.netlify.app/',
  },
  {
    number: '04',
    name: 'COURT DIARY',
    category: 'LEGAL TECHNOLOGY',
    description:
      'A digital court diary designed to help advocates organize case records, manage daily hearings and keep track of upcoming dates.',
    github: 'https://github.com/AnuragMishra327/court-diary',
    live: 'https://court-diary.netlify.app/',
  },
  {
    number: '05',
    name: 'INFINITY RUN',
    category: 'BROWSER GAME',
    description:
      'A fast-paced endless runner built with HTML, CSS and JavaScript. Jump over obstacles, survive longer and beat your highest score.',
    github: 'https://github.com/AnuragMishra327/Infinity-run-game',
    live: 'https://infinity-runn.netlify.app/',
  },
]


export default function Work() {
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
          SELECTED PROJECTS / 05
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          IDEAS INTO
          <br />
          <span>REALITY.</span>
        </motion.h1>

        <p className="inner-description">
          A selection of digital products and experiments
          shaped by curiosity, creativity and engineering.
        </p>

        <div className="work-list">
          {projects.map((project, index) => (
            <motion.article
              className="work-item"
              key={project.number}
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.12 }}
            >
              <span className="service-number">{project.number}</span>

              <div className="work-details">
                <span className="work-category">{project.category}</span>
                <h2>{project.name}</h2>
                <p>{project.description}</p>

                <div className="work-links">
                  {project.live && (
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-link"
                    >
                      VIEW LIVE
                    </a>
                  )}

                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-link"
                  >
                    SOURCE CODE
                  </a>
                </div>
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

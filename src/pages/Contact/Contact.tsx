
import { useState } from 'react'
import type { FormEvent } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

export default function Contact() {
  const navigate = useNavigate()

  const [isSending, setIsSending] = useState(false)
  const [status, setStatus] = useState<'success' | 'error' | ''>('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const form = event.currentTarget
    setIsSending(true)
    setStatus('')

    try {
      const response = await fetch('https://formspree.io/f/mqpbljva', {
        method: 'POST',
        body: new FormData(form),
        headers: {
          Accept: 'application/json',
        },
      })

      if (response.ok) {
        setStatus('success')
        form.reset()
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <main className="inner-page contact-page">
      <header className="inner-header">
        <button className="brand" onClick={() => navigate('/')}>
          <img src="/orbit-symbol.png" alt="ORBIT SYSTEMS logo" className="brand-symbol-image" />
          <span>
            ORBIT<span className="brand-light"> SYSTEMS</span>
          </span>
        </button>

        <button className="back-button" onClick={() => navigate('/')}>
          ← BACK TO HOME
        </button>
      </header>

      <section className="inner-content contact-content">
        <motion.p
          className="eyebrow"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
        >
          LET'S CONNECT / 05
        </motion.p>

        <motion.div
          className="contact-heading"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <h1>
            HAVE A PROJECT
            <br />
            <span>IN MIND?</span>
          </h1>

          <p>
            Great things begin with a conversation.
            Tell us what you're imagining, and let's explore
            what we can build together.
          </p>
        </motion.div>

        <div className="contact-layout">
          <motion.div
            className="contact-information"
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25, duration: 0.7 }}
          >
            <span className="eyebrow">GET IN TOUCH</span>

            <h2>
              Let's turn your
              <br />
              idea into reality.
            </h2>

            <div className="contact-info-item">
              <span className="contact-info-label">EMAIL US</span>
              <a
                href="mailto:2k24.cs1e.2414327@gmail.com"
                aria-label="Send an email to ORBIT SYSTEMS"
                title="Send us an email"
              >
                2k24.cs1e.2414327@gmail.com ↗
              </a>
            </div>

            <div className="contact-info-item">
              <span className="contact-info-label">CALL US</span>
              <a
                href="tel:+917307429029"
                aria-label="Call ORBIT SYSTEMS"
                title="Call us"
              >
                +91 7307429029 ↗
              </a>
            </div>

            <div className="contact-note">
              <span className="contact-status-dot" />
              OPEN TO NEW PROJECTS & COLLABORATIONS
            </div>
          </motion.div>

          <motion.form
            className="contact-form"
            onSubmit={handleSubmit}
            initial={{ opacity: 0, x: 25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35, duration: 0.7 }}
          >
            <div className="form-heading">
              <span className="eyebrow">START A CONVERSATION</span>
              <span className="form-index">01 — 04</span>
            </div>

            <label htmlFor="contact-name">YOUR NAME</label>
            <input
              id="contact-name"
              name="name"
              type="text"
              placeholder="Enter your name"
              required
            />

            <label htmlFor="contact-email">EMAIL ADDRESS</label>
            <input
              id="contact-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              required
            />

            <label htmlFor="contact-subject">SUBJECT</label>
            <input
              id="contact-subject"
              name="subject"
              type="text"
              placeholder="What would you like to discuss?"
              required
            />

            <label htmlFor="contact-message">TELL US ABOUT YOUR PROJECT</label>
            <textarea
              id="contact-message"
              name="message"
              rows={4}
              placeholder="Share your idea, requirements or questions..."
              required
            />

            <button
              className="contact-submit"
              type="submit"
              disabled={isSending}
            >
              {isSending ? 'SENDING...' : 'SEND YOUR MESSAGE'}
              <span>{isSending ? '...' : '↗'}</span>
            </button>

            {status === 'success' && (
              <p className="form-status form-success" role="status">
                Message sent successfully! Thank you for contacting ORBIT SYSTEMS.
              </p>
            )}

            {status === 'error' && (
              <p className="form-status form-error" role="alert">
                Something went wrong. Please try again or email us directly.
              </p>
            )}

            <p className="form-disclaimer">
              Your details will only be used to respond to your inquiry.
            </p>
          </motion.form>
        </div>
      </section>

      <footer className="inner-footer">
        <span>© ORBIT SYSTEMS 2026</span>
      </footer>
    </main>
  )
}

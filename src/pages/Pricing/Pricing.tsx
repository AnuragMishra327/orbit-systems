
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import './Pricing.css'

const plans = [
  {
    number: '01',
    name: 'STARTER',
    price: '₹4,999',
    description: 'Everything you need to establish your digital presence.',
    features: [
      'Single-page website',
      'Custom UI/UX design',
      'Responsive layouts',
      'Contact form integration',
      'Basic SEO setup',
      'Custom domain for 1 year',
      'Hosting for 1 year',
      'SSL certificate',
    ],
  },
  {
    number: '02',
    name: 'BUSINESS',
    price: '₹9,999',
    description: 'A complete digital experience for growing businesses.',
    popular: true,
    features: [
      'Up to 5 custom pages',
      'Premium UI/UX design',
      'Responsive layouts',
      'Smooth animations & interactions',
      'Contact and enquiry forms',
      'Basic SEO optimization',
      'Custom domain for 1 year',
      'Hosting for 1 year',
      'SSL certificate',
    ],
  },
  {
    number: '03',
    name: 'PREMIUM',
    price: '₹14,999',
    description: 'Advanced experiences built to make your brand stand apart.',
    features: [
      'Up to 8 custom pages',
      'Bespoke UI/UX design',
      'Advanced animations',
      'Interactive experiences',
      'Advanced enquiry forms',
      'SEO optimization',
      'Performance optimization',
      'Custom domain for 1 year',
      'Hosting for 1 year',
      'SSL certificate',
    ],
  },
]

export default function Pricing() {
  const navigate = useNavigate()

  return (
    <main className="inner-page pricing-page">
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

      <section className="inner-content pricing-content">
        <motion.p
          className="eyebrow"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
        >
          INVESTMENT / 02
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          TRANSPARENT
          <br />
          <span>BY DESIGN.</span>
        </motion.h1>

        <motion.p
          className="inner-description"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          Thoughtfully crafted digital experiences, with pricing
          designed to bring ambitious ideas within reach.
        </motion.p>

        <div className="pricing-grid">
          {plans.map((plan, index) => (
            <motion.article
              className={`pricing-card ${plan.popular ? 'pricing-popular' : ''}`}
              key={plan.number}
              initial={{ opacity: 0, y: 35 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.15, duration: 0.6 }}
            >
              {plan.popular && (
                <span className="pricing-popular-label">
                  MOST POPULAR
                </span>
              )}

              <span className="pricing-number">{plan.number}</span>
              <h2>{plan.name}</h2>
              <p className="pricing-description">{plan.description}</p>

              <div className="pricing-price">{plan.price}</div>
              <span className="pricing-period">ONE-TIME PROJECT PRICE</span>

              <div className="pricing-divider" />

              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <span>+</span>
                    {feature}
                  </li>
                ))}
              </ul>

              <button
                className="pricing-cta"
                onClick={() =>
                  navigate(`/contact?plan=${encodeURIComponent(plan.name)}`)
                }
              >
                GET STARTED
                <span>↗</span>
              </button>
            </motion.article>
          ))}

          <motion.article
            className="pricing-card pricing-custom"
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.6 }}
          >
            <span className="pricing-number">04</span>
            <h2>CUSTOM</h2>
            <p className="pricing-description">
              Unique requirements deserve a solution built from the ground up.
            </p>

            <div className="pricing-price pricing-custom-price">
              LET'S DISCUSS
            </div>
            <span className="pricing-period">TAILORED PROJECT PRICING</span>

            <div className="pricing-divider" />

            <ul>
              <li><span>+</span>E-commerce websites</li>
              <li><span>+</span>Custom web applications</li>
              <li><span>+</span>Admin dashboards</li>
              <li><span>+</span>Database integration</li>
              <li><span>+</span>AI-powered solutions</li>
              <li><span>+</span>Advanced integrations</li>
              <li><span>+</span>Tailored functionality</li>
            </ul>

            <button
              className="pricing-cta"
              onClick={() => navigate('/contact?plan=CUSTOM')}
            >
              DISCUSS YOUR PROJECT
              <span>↗</span>
            </button>
          </motion.article>
        </div>

        <motion.p
          className="pricing-note"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          All standard packages include a custom domain, hosting and SSL
          for the first year. Domain renewal and any applicable future
          hosting charges are separate.
        </motion.p>
      </section>

      <footer className="inner-footer">
        © ORBIT SYSTEMS 2026
      </footer>
    </main>
  )
}

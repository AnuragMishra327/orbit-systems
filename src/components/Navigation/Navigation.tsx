
import { motion } from 'framer-motion'

const links = [
  { name: 'SERVICES', position: 'services' },
  { name: 'PRICING', position: 'pricing' },
  { name: 'WORK', position: 'work' },
  { name: 'PROCESS', position: 'process' },
  { name: 'ABOUT', position: 'about' },
  { name: 'CONTACT', position: 'contact' },
]

type NavigationProps = {
  onNavigate: (page: string) => void
}

export default function Navigation({ onNavigate }: NavigationProps) {
  return (
    <nav className="orbit-navigation" aria-label="Main navigation">
      {links.map((link, index) => (
        <motion.button
          key={link.position}
          type="button"
          className={`nav-node nav-node-${link.position}`}
          onClick={() => onNavigate(link.position)}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            delay: 1.2 + index * 0.12,
            duration: 0.5,
            ease: 'easeOut',
          }}
          whileHover={{
            scale: 1.06,
            color: '#ff3157',
          }}
          whileTap={{ scale: 0.97 }}
        >
          <span className="nav-label">{link.name}</span>
        </motion.button>
      ))}
    </nav>
  )
}

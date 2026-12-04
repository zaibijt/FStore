import { motion } from 'framer-motion'
export default function Reveal({ children, delay = 0, style, className }) {
  return (
    <motion.div className={className} style={style}
      initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.9, delay, ease: [0.2, 0.7, 0.2, 1] }}>
      {children}
    </motion.div>
  )
}

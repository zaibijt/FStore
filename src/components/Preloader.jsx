import { motion, AnimatePresence } from 'framer-motion'
export default function Preloader({ show }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div id="pre" exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
          <img src={`${import.meta.env.BASE_URL}images/preloader-logo.png`} alt="F." />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

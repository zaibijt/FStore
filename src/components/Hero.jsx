import { motion, useScroll, useTransform } from 'framer-motion'
export default function Hero() {
  const { scrollY } = useScroll()
  const y1 = useTransform(scrollY, [0, 800], [0, 120])
  const y2 = useTransform(scrollY, [0, 800], [0, -60])
  return (
    <>
      <header className="hero">
        <div>
          <motion.div className="tag" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.2 }}>
            100% Organic · Herbal Formula
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4, duration: 0.9 }}>
            Repair. <span className="gold">Restore.</span><br />Reborn.
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }}>
            Rebounding aur keratin se damaged hair, hair fall — sab ka natural herbal hal. Amla, Brahmi, Bhringraj aur 14 jadi-bootiyon se bana.
          </motion.p>
          <motion.a href="#shop" className="btn" whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.96 }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}>Shop Now</motion.a>
        </div>
        <div className="bottles">
          <motion.div style={{ y: y1 }}>
            <motion.img className="b1" src={`${import.meta.env.BASE_URL}images/oil.jpg`} alt="Hair Repairing Oil"
              initial={{ opacity: 0, x: -80 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.5, duration: 1 }} />
          </motion.div>
          <motion.div style={{ y: y2 }}>
            <motion.img className="b2" src={`${import.meta.env.BASE_URL}images/shampoo.jpg`} alt="Hair Repairing Shampoo"
              initial={{ opacity: 0, x: 80 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.7, duration: 1 }} />
          </motion.div>
        </div>
      </header>
    </>
  )
}

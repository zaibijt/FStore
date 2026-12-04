import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import Reveal from './Reveal'
export default function ProductCard({ p, onAdd }) {
  const mx = useMotionValue(0), my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), { stiffness: 200, damping: 20 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 200, damping: 20 })
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const leave = () => { mx.set(0); my.set(0) }
  return (
    <Reveal>
      <motion.div className="card" style={{ rotateX: rx, rotateY: ry, transformPerspective: 800 }} onMouseMove={move} onMouseLeave={leave}>
        <img src={p.image} alt={p.name} />
        <h3>{p.name}</h3>
        <small>{p.size} · 100% Organic</small>
        <div className="row">
          <span className="price">Rs. {p.price.toLocaleString()}</span>
          <motion.button className="btn" whileTap={{ scale: 0.92 }} onClick={() => onAdd(p)}>Add to Cart</motion.button>
        </div>
      </motion.div>
    </Reveal>
  )
}

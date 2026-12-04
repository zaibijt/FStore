import { useEffect, useRef, useState } from 'react'
import { animate, useInView } from 'framer-motion'
function Counter({ to }) {
  const ref = useRef(null), inView = useInView(ref, { once: true })
  const [v, setV] = useState(0)
  useEffect(() => { if (inView) animate(0, to, { duration: 2, onUpdate: (x) => setV(Math.floor(x)) }) }, [inView, to])
  return <b ref={ref} className="gold">{v}</b>
}
export default function Stats() {
  return (
    <section>
      <div className="stats">
        <div><Counter to={100} /><span>% Organic</span></div>
        <div><Counter to={14} /><span>Herbs</span></div>
        <div><Counter to={5000} /><span>Happy Customers</span></div>
      </div>
    </section>
  )
}

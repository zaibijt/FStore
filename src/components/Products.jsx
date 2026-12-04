import { products } from '../data'
import ProductCard from './ProductCard'
import Reveal from './Reveal'
export default function Products({ onAdd }) {
  return (
    <section id="shop">
      <Reveal><div className="tag center">Our Collection</div></Reveal>
      <Reveal><h2>Signature <span className="gold">Products</span></h2></Reveal>
      <div className="grid">{products.map((p) => <ProductCard key={p.id} p={p} onAdd={onAdd} />)}</div>
    </section>
  )
}

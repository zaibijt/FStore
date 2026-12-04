import Reveal from './Reveal'
export default function Ingredients() {
  return (
    <section id="ingredients">
      <div className="ing">
        <Reveal><img src={`${import.meta.env.BASE_URL}images/ingredients.jpg`} alt="Ingredients" /></Reveal>
        <Reveal delay={0.2}>
          <div className="tag">Inside Every Bottle</div>
          <h2 style={{ textAlign: 'left', margin: '10px 0 20px', fontSize: 44 }}>14 Powerful <span className="gold">Herbs</span></h2>
          <p style={{ color: 'var(--mut)', lineHeight: 1.8 }}>
            Amla, Brahmi, Bhringraj, Reetha, Shikakai, Aloe Vera, Coconut, Neem, Methi, Jatamansi, Hibiscus, Ashwagandha, Liquorice aur Tulsi — koi harmful chemical nahi.
          </p>
        </Reveal>
      </div>
    </section>
  )
}

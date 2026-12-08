// Products yahan se edit karein (price, naam, image)
export const products = [
  { id: 'oil', name: 'Hair Repairing Oil', size: '200 ml', price: 1499, image: `${import.meta.env.BASE_URL}images/oil.jpg` },
  { id: 'shampoo', name: 'Hair Repairing Shampoo', size: '300 ml', price: 1299, image: `${import.meta.env.BASE_URL}images/shampoo.jpg` },
]
export const marquee = ['100% Organic', '14 Herbs', 'Keratin Repair', 'Hair Fall Solution', 'Cash on Delivery']

// cart / orders mein purana image path ho to bhi sahi image dikhaye
export const imgOf = (item) =>
  products.find((p) => p.id === item.id)?.image || item.image || item.img
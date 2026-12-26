const products = [
  { name: 'Digital keyboard', type: 'Keyboards & pianos', icon: '🎹' },
  { name: 'Acoustic guitar', type: 'Guitars', icon: '🎸' },
  { name: 'Student violin', type: 'Violins & strings', icon: '🎻' },
  { name: 'Practice percussion', type: 'Drums & accessories', icon: '🥁' },
];
export default function ProductGrid() {
  return <div className="products">{products.map((product) => <article className="product" key={product.name}>
    <div className="product-pic">{product.icon}</div><div className="product-name">{product.name}</div><div className="product-type">{product.type}</div>
    <div className="product-foot"><strong>Enquire for price</strong><a className="cart-btn" href={`https://wa.me/2349075756566?text=${encodeURIComponent(`Hello, please tell me about the ${product.name}.`)}`} aria-label={`Enquire about ${product.name}`}>+</a></div>
  </article>)}</div>;
}

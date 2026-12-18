'use client';
import { useId, useState } from 'react';
import Link from 'next/link';
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { TiltCard } from '../../components/shared/MotionUI';
import { useCartStore } from '../../store/useCartStore';
import type { Design, ShirtColor, Size } from '../../types';

type Product = { name: string; category: string; color: ShirtColor; image: string };
const products: Product[] = [
  { name: 'Forged in the Dark', category: 'Bodybuilding', color: 'Forest Green', image: '/products/tee-01.png' },
  { name: 'Bet on Yourself', category: 'Bodybuilding', color: 'White', image: '/products/tee-02.png' },
  { name: 'Champion Mindset', category: 'Bodybuilding', color: 'Black', image: '/products/tee-03.png' },
  { name: 'Stay Hungry', category: 'Bodybuilding', color: 'Red', image: '/products/tee-04.png' },
  { name: 'Stronger Than Yesterday', category: 'Motivational', color: 'Forest Green', image: '/products/tee-05.png' },
  { name: 'Fight for Greatness', category: 'Anime', color: 'White', image: '/products/tee-06.png' },
  { name: 'Rise Above the Noise', category: 'Motivational', color: 'Black', image: '/products/tee-07.png' },
  { name: 'Own Your Destiny', category: 'Anime', color: 'Red', image: '/products/tee-08.png' },
  { name: 'Never Surrender', category: 'Anime', color: 'Forest Green', image: '/products/tee-09.png' },
  { name: 'Be Unstoppable', category: 'Anime', color: 'White', image: '/products/tee-10.png' },
  { name: 'Master Your Fate', category: 'Anime', color: 'Black', image: '/products/tee-11.png' },
  { name: 'Make History', category: 'Anime', color: 'Red', image: '/products/tee-12.png' },
  { name: 'Lift Heavy', category: 'Bodybuilding', color: 'Forest Green', image: '/products/tee-13.png' },
  { name: 'But to Do It', category: 'Bodybuilding', color: 'White', image: '/products/tee-14.png' },
  { name: 'Lightweight Baby', category: 'Bodybuilding', color: 'Black', image: '/products/tee-15.png' },
  { name: 'King of Bodybuilding', category: 'Bodybuilding', color: 'Red', image: '/products/tee-16.png' },
];
const categories = ['All', 'Bodybuilding', 'Anime', 'Motivational'];
const sizes: Size[] = ['S', 'M', 'L', 'XL', 'XXL'];
function ProductCard({ product }: { product: Product }) {
  const [size, setSize] = useState<Size>('M');
  const add = useCartStore(s => s.add);
  const reduced = useReducedMotion();
  function addToCart() {
    const design: Design = { id: crypto.randomUUID(), name: product.name, shirtColor: product.color, size, side: 'front', customText: product.name, font: 'Arial', textColor: '#ffffff', printStyle: 'Classic Clean', uploadedImageUrl: '', previewSnapshotUrl: product.image, position: { x: 0, y: 0, scale: 1, rotation: 0 } };
    add(design);
  }
  return <TiltCard><article className="shop-card"><div className="shop-image"><img src={product.image} alt={`${product.name} printed ${product.color} T-shirt`} loading="lazy" /></div><div className="shop-details"><div className="shop-meta"><span>{product.category}</span><span>{product.color}</span></div><h2>{product.name}</h2><p className="shop-price">Rs. 2,499</p><label htmlFor={`size-${product.image}`}>SIZE</label><div className="shop-buy"><select id={`size-${product.image}`} value={size} onChange={e => setSize(e.target.value as Size)} aria-label={`Size for ${product.name}`}>{sizes.map(s => <option key={s}>{s}</option>)}</select><motion.button className="button primary glow-button" whileHover={reduced ? undefined : { scale: 1.02 }} whileTap={reduced ? undefined : { scale: .96 }} onClick={addToCart}>Add to cart</motion.button></div></div></article></TiltCard>;
}
export default function StorePage() {
  const [category, setCategory] = useState('All');
  const filterId = useId();
  const reduced = useReducedMotion();
  const filtered = products.filter(p => category === 'All' || p.category === category);
  return <main className="store-page"><section className="store-hero"><div><div className="eyebrow">THE THREAD COLLECTION</div><h1>WEAR YOUR<br/><span>STORY.</span></h1><p>Bold graphics. Everyday comfort. Find a tee that speaks for you.</p><a className="button primary glow-button" href="#collection">Shop the collection</a></div><div className="store-hero-image"><img src="/products/tee-03.png" alt="Champion Mindset graphic T-shirt"/><a className="store-hero-tag" href="#collection" aria-label="Shop the collection"><i className="store-hero-tag-thread" aria-hidden="true"/><span>MADE TO STAND OUT</span></a></div></section><section id="collection" className="store-collection"><div className="row store-title"><div><div className="eyebrow">PICK YOUR NEXT FAVORITE</div><h2>THE COLLECTION<span>.</span></h2><p className="muted">Graphic tees for whatever moves you.</p></div><span className="muted">{filtered.length} designs</span></div><LayoutGroup id={filterId}><div className="store-filters" aria-label="Filter products by category">{categories.map(c => <button key={c} className={category===c?'active':''} onClick={()=>setCategory(c)} aria-pressed={category===c}>{category===c && <motion.span layoutId="store-filter-pill" className="filter-pill" transition={reduced?{duration:0}:{type:'spring',stiffness:360,damping:30}}/>}{c}</button>)}</div></LayoutGroup><div className="shop-grid">{filtered.map(product=><ProductCard key={product.image} product={product}/>)}</div></section><section className="store-bottom"><div><div className="eyebrow">GOT YOUR OWN IDEA?</div><h2>MAKE IT PERSONAL.</h2><p>Start with a blank tee and bring your own design to life.</p></div><Link href="/studio" className="button outline">Visit the studio</Link></section></main>;
}

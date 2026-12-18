'use client';
import Link from 'next/link';
import { TiltCard } from '../../components/shared/MotionUI';
import { useSavedStore } from '../../store/useSavedStore';
import { useRouter } from 'next/navigation';
import { useCartStore } from '../../store/useCartStore';
export default function Saved(){const router=useRouter();const {designs,remove}=useSavedStore();const add=useCartStore(s=>s.add),setOpen=useCartStore(s=>s.setOpen);return <main className="content-section page"><div className="eyebrow">KEEP THE IDEAS COMING</div><h1>YOUR SAVED DESIGNS.</h1><p className="muted">Saved on this browser, ready whenever you are.</p>{!designs.length?<p className="empty">Nothing saved yet. <Link className="text-link" href="/studio">Start designing</Link></p>:<div className="cards">{designs.map(d=><TiltCard key={d.id}><article className="template-card card-body"><h3>{d.name||d.customText||'Custom tee'}</h3><p className="muted">{d.shirtColor} · {d.size} · {d.side}<br/>{d.printStyle}</p><div className="card-actions"><Link className="text-link" href={`/studio?saved=${d.id}`}>Edit in studio</Link><button className="text-link" onClick={()=>{add(d);setOpen(false);router.push('/checkout')}}>Buy now</button><button className="text-link" onClick={()=>remove(d.id)}>Delete</button></div></article></TiltCard>)}</div>}</main>}

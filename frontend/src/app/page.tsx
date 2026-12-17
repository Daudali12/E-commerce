'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import AnimatedHero from '../components/shared/AnimatedHero';
import { api } from '../lib/api';
import { fallbackTemplates } from '../lib/fallbackTemplates';
import { printStyles } from '../lib/printStyles';
import type { Template } from '../types';
import TemplateCard, { TemplateSkeleton } from '../components/shared/TemplateCard';
export default function Home() { const [templates,setTemplates]=useState<Template[]>([]),[loading,setLoading]=useState(true); useEffect(()=>{api<Template[]>('/templates?featured=true').then(data=>setTemplates(data.length?data:fallbackTemplates.filter(t=>t.isFeatured))).catch(()=>setTemplates(fallbackTemplates.filter(t=>t.isFeatured))).finally(()=>setLoading(false))},[]); return <main><AnimatedHero/><section className="ticker">NO RULES. JUST GOOD TEES. &nbsp; · &nbsp; CREATE SOMETHING ORIGINAL.</section><section id="how" className="how"><div className="eyebrow">THE PROCESS</div><h2>FROM IDEA TO <span>EVERYDAY.</span></h2><div className="steps">{[['01','Add your idea','Enter text or upload your artwork.'],['02','Pick your style','Choose a shirt and a print style.'],['03','See it printed','Preview your design on the tee.'],['04','Your call','Save it or buy it if you love it.']].map(([n,title,body])=><article key={n}><small>{n}</small><h3>{title}</h3><p>{body}</p></article>)}</div></section><section className="content-section"><div className="eyebrow">MAKE IT YOURS</div><h2>Find your style.</h2><div className="style-showcase">{printStyles.map(s=><div key={s}>{s}</div>)}</div></section><section className="content-section"><div className="row"><div><div className="eyebrow">NEED A STARTING POINT?</div><h2>Get inspired.</h2></div><Link className="text-link" href="/templates">View all</Link></div>{loading?<TemplateSkeleton count={4}/>:<div className="cards">{templates.slice(0,4).map(t=><TemplateCard key={t._id} template={t}/>)}</div>}</section></main>; }

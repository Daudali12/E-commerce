'use client';
import { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import html2canvas from 'html2canvas';
import { flushSync } from 'react-dom';
import type { Design, PrintStyle, ShirtColor, SideArtwork, Template } from '../../types';
import { api } from '../../lib/api';
import { fallbackTemplates } from '../../lib/fallbackTemplates';
import { printStyles as styleList } from '../../lib/printStyles';
import { useCartStore } from '../../store/useCartStore';
import { useSavedStore } from '../../store/useSavedStore';
import TShirtCanvas from '../../components/studio/TShirtCanvas';
import ShirtControls from '../../components/studio/ShirtControls';
import ContentControls from '../../components/studio/ContentControls';
import StyleSelector from '../../components/studio/StyleSelector';
import StudioActions from '../../components/studio/StudioActions';
const blank = ():Design => ({id:crypto.randomUUID(),shirtColor:'Black',size:'M',side:'front',customText:'YOUR IDEA',font:'Arial',textColor:'#ffffff',printStyle:'Classic Clean',uploadedImageUrl:'',previewSnapshotUrl:'',position:{x:0,y:0,scale:1,rotation:0}});
function Studio(){const router=useRouter(),params=useSearchParams(),canvasRef=useRef<HTMLDivElement>(null);const [design,setDesign]=useState<Design|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState('');const [printVersion,setPrintVersion]=useState(0),[exporting,setExporting]=useState(false);const add=useCartStore(s=>s.add),setOpen=useCartStore(s=>s.setOpen),save=useSavedStore(s=>s.save);
 useEffect(()=>{const id=params.get('saved'),slug=params.get('template'),qColor=params.get('color') as ShirtColor|null,qText=params.get('text'),qStyle=params.get('style') as PrintStyle|null; if(id){const found=useSavedStore.getState().designs.find(d=>d.id===id); if(found){setDesign(found);return}} if(slug){const applyTemplate=(t:Pick<Template,'defaultColor'|'defaultText'|'printStyle'> & {name?:string})=>setDesign({...blank(),name:t.name||'',shirtColor:t.defaultColor,customText:t.defaultText,printStyle:t.printStyle,textColor:t.defaultColor==='White'?'#141414':'#ffffff'}); api<Template>(`/templates/${encodeURIComponent(slug)}`).then(applyTemplate).catch(()=>{const local=fallbackTemplates.find(t=>t.slug===slug); if(local){applyTemplate(local)}else if(qColor&&qStyle){applyTemplate({defaultColor:qColor,defaultText:qText||'',printStyle:qStyle})}else{setDesign(blank());setMessage('Template could not be loaded.')}});return}const base=blank();const shades:ShirtColor[]=['Black','White','Forest Green','Red'];if(qColor&&shades.includes(qColor))base.shirtColor=qColor;if(qText)base.customText=qText.slice(0,25);if(qStyle&&styleList.includes(qStyle))base.printStyle=qStyle;base.textColor=base.shirtColor==='White'?'#141414':'#ffffff';setDesign(base)},[params]);
 async function capture() {
   if (!canvasRef.current) throw new Error('Preview is not ready');
   flushSync(() => setExporting(true));
   try {
     await document.fonts.ready;
     await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
     const canvas = await html2canvas(canvasRef.current!, {
       useCORS: true, backgroundColor: '#1c1c1c', scale: 2,
       onclone: async doc => {
         doc.querySelectorAll('.print-guide, .print-sweep').forEach(el => el.remove());
         const capture = doc.querySelector('.capture');
         if (!capture) return;
         // Embed external artwork so serialized SVG exports retain uploaded images.
         await Promise.all(Array.from(capture.querySelectorAll('image')).map(async image => {
           const href = image.getAttribute('href');
           if (!href || href.startsWith('data:')) return;
           const response = await fetch(href);
           if (!response.ok) throw new Error('Artwork could not be loaded for export');
           const blob = await response.blob();
           const dataUrl = await new Promise<string>((resolve, reject) => {
             const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error('Artwork export failed')); reader.readAsDataURL(blob);
           });
           image.setAttribute('href', dataUrl);
         }));
       }
     });
     return await new Promise<Blob>((resolve,reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not create preview')), 'image/png'));
   } finally { setExporting(false); }
 }
 async function action(kind:'add'|'buy'|'save'|'download'){if(!design)return;setBusy(true);setMessage('');try{const blob=await capture();if(kind==='download'){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='my-tee-preview.png';a.click();URL.revokeObjectURL(url);return}if(kind==='save'){save(design);setMessage('Design saved in this browser.');return}const form=new FormData();form.append('image',blob,'preview.png');const result=await api<{url:string}>('/upload',{method:'POST',body:form});add({...design,previewSnapshotUrl:result.url});if(kind==='buy'){setOpen(false);router.push('/checkout')}else setMessage('Added to your cart.')}catch(e){setMessage(e instanceof Error?e.message:'Could not prepare preview.')}finally{setBusy(false)}}
 if(!design)return <main className="content-section">Loading studio...</main>;
 function changeDesign(next:Design){if(!design || next.side===design.side){setDesign(next);return}const current:SideArtwork={customText:design.customText,font:design.font,textColor:design.textColor,printStyle:design.printStyle,uploadedImageUrl:design.uploadedImageUrl,position:design.position};const previous=design.sides?.[next.side] || {customText:'',font:'Arial',textColor:'#ffffff',printStyle:'Classic Clean' as const,uploadedImageUrl:'',position:{x:0,y:0,scale:1,rotation:0}};setDesign({...next,...previous,sides:{...design.sides,[design.side]:current}})}
 return <main className="studio"><div className="studio-heading"><div><div className="eyebrow">THE PRINT STUDIO</div><h1>MAKE IT <span>YOURS.</span></h1><p>Your blank canvas is ready. Make something good.</p></div><span className="free-tag">FREE TO CREATE</span></div><div className="studio-grid"><TShirtCanvas design={design} onChange={changeDesign} canvasRef={canvasRef} printVersion={printVersion} exporting={exporting}/><section className="controls"><ShirtControls design={design} onChange={changeDesign}/><div className="divider"/><ContentControls design={design} onChange={changeDesign}/><div className="divider"/><StyleSelector design={design} onChange={changeDesign}/><StudioActions busy={busy} onPrint={()=>{setPrintVersion(v=>v+1);setMessage('Your design is printed. Drag it to reposition.');}} onAdd={()=>void action('add')} onBuy={()=>void action('buy')} onSave={()=>void action('save')} onDownload={()=>void action('download')} onReset={()=>{setDesign(blank());setMessage('Design reset.')}}/>{message&&<p role="status" className="notice">{message}</p>}</section></div></main>}
export default function StudioPage(){return <Suspense fallback={<main className="content-section">Loading studio...</main>}><Studio/></Suspense>}

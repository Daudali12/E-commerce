'use client';

import { useEffect, useId, useRef } from 'react';
import { LayoutGroup, motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import type { Design, ShirtColor, Side } from '../../types';
import { colors } from '../../lib/printStyles';
import { assetUrl } from '../../lib/api';
import AmbientGlow from '../shared/AmbientGlow';

const silhouette = 'M122 42 77 57 25 120 80 161 99 139 97 393 Q200 416 303 393 L301 139 320 161 375 120 323 57 278 42 Q262 72 200 72 Q138 72 122 42Z';
type Props = { design: Design; onChange: (design: Design) => void; canvasRef: React.RefObject<HTMLDivElement | null>; printVersion: number; exporting: boolean };

function TeeFace({ design, onChange, printVersion, exporting }: Omit<Props, 'canvasRef'>) {
  const reduced = useReducedMotion();
  const patternId = useId().replace(/:/g, '');
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const p = design.position;
  return <svg viewBox="0 0 400 440" role="img" aria-label={`${design.shirtColor} tee ${design.side} preview`}
    onPointerMove={event => {
      if (!drag.current || exporting) return;
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(event.currentTarget.getScreenCTM()?.inverse());
      onChange({ ...design, position: { ...p, x: Math.round(drag.current.px + point.x - drag.current.x), y: Math.round(drag.current.py + point.y - drag.current.y) } });
    }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
    <defs><pattern id={patternId} width="5" height="7" patternUnits="userSpaceOnUse"><rect width="5" height="7" fill="white"/><rect x="1" y="2" width="1" height="3" fill="black"/></pattern><mask id={`${patternId}-mask`}><rect x="-100" y="-100" width="200" height="200" fill={`url(#${patternId})`}/></mask></defs>
    <path d={silhouette} fill={colors[design.shirtColor]} stroke="#777" strokeWidth="2"/>
    {!exporting && (Object.keys(colors) as ShirtColor[]).map(color => <motion.path key={color} d={silhouette} fill={colors[color]} stroke="#777" strokeWidth="2" initial={false} animate={{ opacity: design.shirtColor === color ? 1 : 0 }} transition={{ duration: reduced ? 0 : .5 }}/>) }
    <path d={design.side === 'front' ? 'M150 45 Q160 94 200 94 Q240 94 250 45' : 'M150 45 Q200 65 250 45'} fill="none" stroke={design.shirtColor === 'White' ? '#d3d2cc' : '#111'} strokeWidth="9"/>
    {!exporting && <rect data-html2canvas-ignore="true" className="print-guide" x="125" y="110" width="150" height="185" fill="none" stroke="#aaa" strokeDasharray="4 5" opacity=".45"/>}
    <g transform={`translate(${200 + p.x} ${200 + p.y}) rotate(${p.rotation}) scale(${p.scale})`}
      onPointerDown={event => { if (exporting) return; const svg = event.currentTarget.ownerSVGElement; const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg?.getScreenCTM()?.inverse()); drag.current = { x: point.x, y: point.y, px: p.x, py: p.y }; event.currentTarget.setPointerCapture(event.pointerId); }}
      style={{ cursor: 'move', touchAction: 'none', filter: design.printStyle === 'Neon / Glow' ? `drop-shadow(0 0 5px ${design.textColor})` : undefined }}>
      <motion.g key={exporting ? 'export' : printVersion} initial={exporting || reduced || !printVersion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .6, delay: .12 }} mask={design.printStyle === 'Vintage / Distressed' ? `url(#${patternId}-mask)` : undefined}>
        {design.printStyle === 'Anime / Comic Poster' && <rect x="-67" y="-65" width="134" height="130" fill="none" stroke={design.textColor} strokeWidth="4"/>}
        {design.printStyle === 'Bold Streetwear' && <rect x="-67" y="-65" width="134" height="130" fill="none" stroke={design.textColor} strokeWidth="8"/>}
        {design.uploadedImageUrl && <image href={assetUrl(design.uploadedImageUrl)} x="-52" y="-55" width="104" height="80" preserveAspectRatio="xMidYMid meet"/>}
        <text x="0" y={design.uploadedImageUrl ? 48 : 6} textAnchor="middle" fill={design.textColor} fontFamily={design.font} fontSize="18" fontWeight={design.printStyle === 'Minimalist Typography' ? '400' : '800'}>{design.customText.slice(0, 25)}</text>
      </motion.g>
      <rect x="-70" y="-70" width="140" height="140" fill="transparent"/>
    </g>
  </svg>;
}

export default function TShirtCanvas({ design, onChange, canvasRef, printVersion, exporting }: Props) {
  const reduced = useReducedMotion();
  const sideSwitchId = useId();
  const pressControls = useAnimationControls();
  const p = design.position;
  useEffect(() => {
    if (reduced || !printVersion || exporting) return;
    void pressControls.start({ scale: [1, 0.955, 1.015, 1], transition: { duration: 0.7, times: [0, 0.3, 0.65, 1] } });
  }, [printVersion, reduced, exporting, pressControls]);
  function face(side: Side): Design { return side === design.side ? design : { ...design, side, customText: '', uploadedImageUrl: '', ...design.sides?.[side] }; }
  return <div className="preview animated-preview">
    <AmbientGlow color={design.shirtColor}/>
    <div className="preview-top"><span>YOUR CANVAS</span><LayoutGroup id={sideSwitchId}><div className="side-switch">{(['front', 'back'] as const).map(side => <button type="button" key={side} aria-pressed={design.side === side} className={design.side === side ? 'active' : ''} disabled={exporting} onClick={() => onChange({ ...design, side })}>{design.side === side && <motion.span layoutId="side-pill" className="side-pill" transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 360, damping: 30 }}/>}{side}</button>)}</div></LayoutGroup></div>
    <div ref={canvasRef} className="capture tee-stage" data-exporting={exporting}>
      {exporting ? <TeeFace design={design} onChange={onChange} printVersion={0} exporting/> : <motion.div className="tee-flipper" initial={false} animate={{ rotateY: reduced ? 0 : design.side === 'back' ? 180 : 0 }} transition={{ type: 'spring', stiffness: 100, damping: 19 }}>
        {(['front', 'back'] as const).map(side => <div key={side} className={`tee-face tee-face-${side}`} style={reduced ? { display: side === design.side ? 'block' : 'none', transform: 'none', position: 'relative' } : undefined} aria-hidden={design.side !== side}>
          <motion.div animate={pressControls}>
            <TeeFace design={face(side)} onChange={onChange} printVersion={printVersion} exporting={false}/>
          </motion.div>
        </div>)}
      </motion.div>}
      {!exporting && !reduced && printVersion > 0 && <motion.div key={`sweep-${printVersion}`} className="print-sweep" data-html2canvas-ignore="true" initial={{ y: '-120%', opacity: 0 }} animate={{ y: '350%', opacity: [0, .8, 0] }} transition={{ duration: .85 }} aria-hidden="true"/>}
    </div>
    <p className="preview-caption">{design.side.toUpperCase()} · {design.shirtColor.toUpperCase()} · {design.size} — Drag artwork to move</p>
    <div className="transform-controls"><label>Size <input aria-label="Artwork size" type="range" min="0.3" max="2" step="0.05" value={p.scale} disabled={exporting} onChange={event => onChange({ ...design, position: { ...p, scale: Number(event.target.value) } })}/></label><label>Rotate <input aria-label="Artwork rotation" type="range" min="-180" max="180" value={p.rotation} disabled={exporting} onChange={event => onChange({ ...design, position: { ...p, rotation: Number(event.target.value) } })}/></label></div>
  </div>;
}

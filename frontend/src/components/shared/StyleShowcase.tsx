'use client';

import Link from 'next/link';
import { useId } from 'react';
import type { PrintStyle, ShirtColor } from '../../types';
import { colors, printStyles } from '../../lib/printStyles';

const silhouette = 'M122 42 77 57 25 120 80 161 99 139 97 393 Q200 416 303 393 L301 139 320 161 375 120 323 57 278 42 Q262 72 200 72 Q138 72 122 42Z';

const samples: Record<PrintStyle, { text: string; color: ShirtColor }> = {
  'Classic Clean': { text: 'GOOD TEES', color: 'White' },
  'Vintage / Distressed': { text: 'EST. 2026', color: 'Forest Green' },
  'Minimalist Typography': { text: 'less is more', color: 'White' },
  'Bold Streetwear': { text: 'OWN IT', color: 'Black' },
  'Anime / Comic Poster': { text: 'RISE UP', color: 'Red' },
  'Neon / Glow': { text: 'GLOW ON', color: 'Black' },
};

function StyleCard({ style }: { style: PrintStyle }) {
  const uid = useId().replace(/:/g, '');
  const sample = samples[style];
  const shirtHex = colors[sample.color] || colors.Black;
  const isLight = sample.color === 'White';
  const ink = isLight ? '#141414' : '#f8f7f0';
  const isNeon = style === 'Neon / Glow';
  const isDistressed = style === 'Vintage / Distressed';
  const isMinimal = style === 'Minimalist Typography';
  const hasFrame = style === 'Bold Streetwear' || style === 'Anime / Comic Poster';
  const href = `/studio?style=${encodeURIComponent(style)}&color=${encodeURIComponent(sample.color)}&text=${encodeURIComponent(sample.text)}`;

  return (
    <Link className="style-card" href={href} aria-label={`Customize a ${style} tee in the studio`}>
      <span className="style-card-art" aria-hidden="true">
        <svg viewBox="0 0 400 430" focusable="false">
          <defs>
            <pattern id={`distress-${uid}`} width="5" height="7" patternUnits="userSpaceOnUse">
              <rect width="5" height="7" fill="white" />
              <rect x="1" y="2" width="1" height="3" fill="black" />
            </pattern>
            <mask id={`mask-${uid}`}>
              <rect x="0" y="0" width="400" height="430" fill={`url(#distress-${uid})`} />
            </mask>
          </defs>
          <path d={silhouette} fill={shirtHex} stroke={isLight ? '#bdbbb2' : '#666'} strokeWidth="2" />
          <path d="M150 45 Q160 94 200 94 Q240 94 250 45" fill="none" stroke={isLight ? '#d3d2cc' : '#111'} strokeWidth="9" />
          <g mask={isDistressed ? `url(#mask-${uid})` : undefined} style={isNeon ? { filter: 'drop-shadow(0 0 6px #ef4444)' } : undefined}>
            {hasFrame && (
              <rect
                x="128"
                y="146"
                width="144"
                height="128"
                fill="none"
                stroke={ink}
                strokeWidth={style === 'Bold Streetwear' ? '7' : '3.5'}
              />
            )}
            <text
              x="200"
              y="212"
              textAnchor="middle"
              fill={isNeon ? '#ff6b6b' : ink}
              fontSize={isMinimal ? '24' : '34'}
              fontWeight={isMinimal ? '400' : '900'}
              letterSpacing={isMinimal ? '2' : '0.5'}
            >
              {sample.text}
            </text>
          </g>
        </svg>
      </span>
      <span className="style-card-label">{style}</span>
      <span className="style-card-cta">Design this style →</span>
    </Link>
  );
}

export default function StyleShowcase() {
  return (
    <div className="style-showcase">
      {printStyles.map(style => (
        <StyleCard key={style} style={style} />
      ))}
    </div>
  );
}

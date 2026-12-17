'use client';

import Link from 'next/link';
import { useId } from 'react';
import { TiltCard } from './MotionUI';
import type { Template } from '../../types';
import { assetUrl } from '../../lib/api';
import { colors } from '../../lib/printStyles';

const silhouette =
  'M122 42 77 57 25 120 80 161 99 139 97 393 Q200 416 303 393 L301 139 320 161 375 120 323 57 278 42 Q262 72 200 72 Q138 72 122 42Z';

function splitLines(text: string): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return [text || 'YOUR STORY'];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

export function TemplateSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="cards" aria-label="Loading templates">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="template-card template-skeleton">
          <div className="template-art skeleton-shimmer" />
          <div className="card-body">
            <div className="skeleton-line short skeleton-shimmer" />
            <div className="skeleton-line title skeleton-shimmer" />
            <div className="skeleton-line medium skeleton-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function TemplateCard({ template }: { template: Template }) {
  const uid = useId().replace(/:/g, '');
  const shirtHex = colors[template.defaultColor] || colors.Black;
  const isLight = template.defaultColor === 'White';
  const ink = isLight ? '#141414' : '#f8f7f0';
  const lines = splitLines(template.defaultText || 'YOUR STORY');
  const isNeon = template.printStyle === 'Neon / Glow';
  const isDistressed = template.printStyle === 'Vintage / Distressed';
  const isMinimal = template.printStyle === 'Minimalist Typography';
  const hasFrame = template.printStyle === 'Bold Streetwear' || template.printStyle === 'Anime / Comic Poster';

  const studioHref = `/studio?template=${encodeURIComponent(template.slug)}&color=${encodeURIComponent(template.defaultColor)}&text=${encodeURIComponent(template.defaultText)}&style=${encodeURIComponent(template.printStyle)}`;

  return (
    <TiltCard>
      <article className="template-card">
        <div className="template-art template-art-svg">
          {template.mockupUrl ? (
            <img src={assetUrl(template.mockupUrl)} alt={template.name} />
          ) : (
            <svg viewBox="0 0 400 430" role="img" aria-label={`${template.name} ${template.defaultColor} T-shirt preview`}>
              <defs>
                <linearGradient id={`sheen-${uid}`} x1="0" x2="1" y1="0" y2="1">
                  <stop stopColor="#fff" stopOpacity=".18" />
                  <stop offset=".45" stopColor="#fff" stopOpacity="0" />
                  <stop offset="1" stopColor="#000" stopOpacity=".32" />
                </linearGradient>
                <pattern id={`distress-${uid}`} width="5" height="7" patternUnits="userSpaceOnUse">
                  <rect width="5" height="7" fill="white" />
                  <rect x="1" y="2" width="1" height="3" fill="black" />
                </pattern>
                <mask id={`mask-${uid}`}>
                  <rect x="0" y="0" width="400" height="430" fill={`url(#distress-${uid})`} />
                </mask>
              </defs>
              <path d={silhouette} fill={shirtHex} stroke={isLight ? '#bdbbb2' : '#666'} strokeWidth="2" />
              <path d={silhouette} fill={`url(#sheen-${uid})`} />
              <path d="M150 45 Q160 94 200 94 Q240 94 250 45" fill="none" stroke={isLight ? '#d3d2cc' : '#111'} strokeWidth="9" />
              <g
                mask={isDistressed ? `url(#mask-${uid})` : undefined}
                style={isNeon ? { filter: 'drop-shadow(0 0 6px #ef4444)' } : undefined}
              >
                {hasFrame && (
                  <rect
                    x="130"
                    y="148"
                    width="140"
                    height="120"
                    fill="none"
                    stroke={ink}
                    strokeWidth={template.printStyle === 'Bold Streetwear' ? '6' : '3.5'}
                    opacity=".9"
                  />
                )}
                {lines.map((line, idx) => (
                  <text
                    key={idx}
                    x="200"
                    y={lines.length === 1 ? 212 : idx === 0 ? 198 : 226}
                    textAnchor="middle"
                    fill={isNeon ? '#ff6b6b' : ink}
                    fontSize={isMinimal ? '16' : '19'}
                    fontWeight={isMinimal ? '400' : '900'}
                    letterSpacing={isMinimal ? '3' : '0.5'}
                  >
                    {line.slice(0, 18)}
                  </text>
                ))}
              </g>
            </svg>
          )}
        </div>
        <div className="card-body">
          <small>{template.category}</small>
          <h3>{template.name}</h3>
          <p className="muted">
            {template.defaultColor} · {template.printStyle}
          </p>
          <Link className="button outline template-cta" href={studioHref}>
            Customize This
          </Link>
        </div>
      </article>
    </TiltCard>
  );
}

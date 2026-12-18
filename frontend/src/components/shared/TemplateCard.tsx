'use client';

import Link from 'next/link';
import { useId } from 'react';
import { TiltCard } from './MotionUI';
import type { Template } from '../../types';
import { assetUrl } from '../../lib/api';
import { shirtPhoto } from '../../lib/printStyles';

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
  const isLight = template.defaultColor === 'White';
  const ink = isLight ? '#141414' : '#f8f7f0';
  const lines = splitLines(template.defaultText || 'YOUR STORY');
  const isNeon = template.printStyle === 'Neon / Glow';
  const isDistressed = template.printStyle === 'Vintage / Distressed';
  const isMinimal = template.printStyle === 'Minimalist Typography';

  const studioHref = `/studio?template=${encodeURIComponent(template.slug)}&color=${encodeURIComponent(template.defaultColor)}&text=${encodeURIComponent(template.defaultText)}&style=${encodeURIComponent(template.printStyle)}`;

  return (
    <TiltCard>
      <article className="template-card">
        <div className="template-art template-art-photo">
          {template.mockupUrl ? (
            <img src={assetUrl(template.mockupUrl)} alt={template.name} />
          ) : (
            <div className="real-tee">
              <img
                className="real-tee-img"
                src={shirtPhoto('front', template.defaultColor)}
                alt={`${template.defaultColor} T-shirt with ${template.defaultText || template.name} print`}
                loading="lazy"
                draggable={false}
              />
              <svg className="real-tee-design" viewBox="0 0 660 880" aria-hidden="true" focusable="false">
                <defs>
                  <pattern id={`distress-${uid}`} width="5" height="7" patternUnits="userSpaceOnUse">
                    <rect width="5" height="7" fill="white" />
                    <rect x="1" y="2" width="1" height="3" fill="black" />
                  </pattern>
                  <mask id={`mask-${uid}`}>
                    <rect x="-100" y="-100" width="200" height="200" fill={`url(#distress-${uid})`} />
                  </mask>
                </defs>
                <g transform="translate(330 395) scale(1.65)">
                  <g
                    mask={isDistressed ? `url(#mask-${uid})` : undefined}
                    style={isNeon ? { filter: 'drop-shadow(0 0 5px #ff6b6b)' } : undefined}
                  >
                    {lines.map((line, idx) => (
                      <text
                        key={idx}
                        x="0"
                        y={lines.length === 1 ? 6 : idx === 0 ? -4 : 24}
                        textAnchor="middle"
                        fill={isNeon ? '#ff6b6b' : ink}
                        fontSize={isMinimal ? '15' : '17'}
                        fontWeight={isMinimal ? '400' : '900'}
                        letterSpacing={isMinimal ? '1.5' : '0.4'}
                      >
                        {line.slice(0, 18)}
                      </text>
                    ))}
                  </g>
                </g>
              </svg>
            </div>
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

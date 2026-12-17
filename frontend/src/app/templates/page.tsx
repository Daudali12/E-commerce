'use client';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { fallbackTemplates } from '../../lib/fallbackTemplates';
import type { Template } from '../../types';
import TemplateCard, { TemplateSkeleton } from '../../components/shared/TemplateCard';

export default function Templates() {
  const [items, setItems] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<Template[]>('/templates')
      .then(data => setItems(data.length ? data : fallbackTemplates))
      .catch(() => setItems(fallbackTemplates))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="content-section page">
      <div className="eyebrow">A LITTLE INSPIRATION</div>
      <h1>START WITH A SPARK.</h1>
      <p className="muted">Make a design your own in the studio.</p>
      {loading ? (
        <TemplateSkeleton count={8} />
      ) : (
        <div className="cards">
          {items.map(t => (
            <TemplateCard key={t._id} template={t} />
          ))}
        </div>
      )}
    </main>
  );
}

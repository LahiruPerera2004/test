'use client';

import { useEffect } from 'react';

export default function GalleryFilters() {
  useEffect(() => {
    const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-filter]')];
    const updateFilter = (filter: string) => {
      buttons.forEach((button) => button.classList.toggle('filter-active', button.dataset.filter === filter));
      document.querySelectorAll<HTMLElement>('[data-gallery-item]').forEach((item) => item.classList.toggle('hidden', filter !== 'all' && item.dataset.category !== filter));
    };
    const cleanup = buttons.map((button) => { const handler = () => updateFilter(button.dataset.filter || 'all'); button.addEventListener('click', handler); return () => button.removeEventListener('click', handler); });
    return () => cleanup.forEach((remove) => remove());
  }, []);
  return null;
}

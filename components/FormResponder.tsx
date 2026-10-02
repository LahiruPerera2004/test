'use client';

import { useEffect } from 'react';

export default function FormResponder() {
  useEffect(() => {
    const form = document.querySelector<HTMLFormElement>('main [data-newsletter]');
    if (!form) return;
    const handler = (event: SubmitEvent) => { event.preventDefault(); const response = form.querySelector<HTMLElement>('[data-form-response]'); if (response) response.textContent = 'Thank you — your enquiry has been received.'; form.reset(); };
    form.addEventListener('submit', handler);
    return () => form.removeEventListener('submit', handler);
  }, []);
  return null;
}

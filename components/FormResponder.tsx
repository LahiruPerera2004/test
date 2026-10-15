'use client';

import { useEffect } from 'react';

export default function FormResponder() {
  useEffect(() => {
    const form = document.querySelector<HTMLFormElement>('main [data-newsletter]');
    if (!form) return;
    const handler = async (event: SubmitEvent) => {
      event.preventDefault();
      const response = form.querySelector<HTMLElement>('[data-form-response]');
      const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
      const formData = new FormData(form);
      if (response) response.textContent = 'Sending your enquiry…';
      if (submit) submit.disabled = true;
      try {
        const result = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(formData.entries())) });
        const payload = await result.json() as { message?: string };
        if (!result.ok) throw new Error(payload.message || 'Unable to send this enquiry.');
        if (response) response.textContent = payload.message || 'Thank you. Your enquiry has been received.';
        form.reset();
      } catch (error) {
        if (response) response.textContent = error instanceof Error ? error.message : 'Unable to send this enquiry.';
      } finally {
        if (submit) submit.disabled = false;
      }
    };
    form.addEventListener('submit', handler);
    return () => form.removeEventListener('submit', handler);
  }, []);
  return null;
}

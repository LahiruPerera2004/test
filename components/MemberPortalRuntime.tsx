'use client';

import { useEffect } from 'react';

type Member = { name: string; email: string; batch: string; passwordHash: string };

async function hashValue(value: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export default function MemberPortalRuntime() {
  useEffect(() => {
    const shell = document.querySelector<HTMLElement>('[data-member-shell]');
    if (!shell) return;

    const authPanel = shell.querySelector<HTMLElement>('[data-auth-panel]');
    const dashboard = shell.querySelector<HTMLElement>('[data-member-dashboard]');
    const response = shell.querySelector<HTMLElement>('[data-member-response]');
    const tabs = [...shell.querySelectorAll<HTMLButtonElement>('[data-auth-tab]')];
    const forms = [...shell.querySelectorAll<HTMLElement>('[data-auth-form]')];
    if (!authPanel || !dashboard || !response) return;

    const showForm = (name: string) => {
      tabs.forEach((tab) => { const active = tab.dataset.authTab === name; tab.classList.toggle('is-active', active); tab.setAttribute('aria-selected', String(active)); });
      forms.forEach((form) => form.classList.toggle('hidden', form.dataset.authForm !== name));
      response.textContent = '';
    };
    const showDashboard = (member: Member) => {
      authPanel.classList.add('hidden'); dashboard.classList.remove('hidden');
      const setText = (selector: string, value: string) => { const element = dashboard.querySelector<HTMLElement>(selector); if (element) element.textContent = value; };
      setText('[data-member-name]', member.name); setText('[data-member-email]', member.email); setText('[data-member-batch]', member.batch || 'Not provided');
      setText('[data-member-initials]', member.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase());
    };
    const listeners = tabs.map((tab) => {
      const handler = () => showForm(tab.dataset.authTab || 'login'); tab.addEventListener('click', handler); return () => tab.removeEventListener('click', handler);
    });
    const registerForm = shell.querySelector<HTMLFormElement>('[data-register-form]');
    const loginForm = shell.querySelector<HTMLFormElement>('[data-login-form]');
    const logoutButton = shell.querySelector<HTMLButtonElement>('[data-member-logout]');
    const register = async (event: SubmitEvent) => {
      event.preventDefault(); const data = new FormData(event.currentTarget as HTMLFormElement);
      const member: Member = { name: String(data.get('name') || '').trim(), email: String(data.get('email') || '').trim().toLowerCase(), batch: String(data.get('batch') || '').trim(), passwordHash: await hashValue(String(data.get('password') || '')) };
      localStorage.setItem('royal-member-account', JSON.stringify(member)); localStorage.setItem('royal-member-session', member.email); showDashboard(member);
    };
    const login = async (event: SubmitEvent) => {
      event.preventDefault(); const data = new FormData(event.currentTarget as HTMLFormElement); const member = JSON.parse(localStorage.getItem('royal-member-account') || 'null') as Member | null;
      const valid = member && member.email === String(data.get('email') || '').trim().toLowerCase() && member.passwordHash === await hashValue(String(data.get('password') || ''));
      if (!valid) { response.textContent = 'Account details do not match. Create an account first or try again.'; return; }
      localStorage.setItem('royal-member-session', member.email); showDashboard(member);
    };
    const logout = () => { localStorage.removeItem('royal-member-session'); dashboard.classList.add('hidden'); authPanel.classList.remove('hidden'); showForm('login'); };
    registerForm?.addEventListener('submit', register); loginForm?.addEventListener('submit', login); logoutButton?.addEventListener('click', logout);
    const saved = JSON.parse(localStorage.getItem('royal-member-account') || 'null') as Member | null;
    if (saved && localStorage.getItem('royal-member-session') === saved.email) showDashboard(saved); else showForm('login');
    return () => { listeners.forEach((remove) => remove()); registerForm?.removeEventListener('submit', register); loginForm?.removeEventListener('submit', login); logoutButton?.removeEventListener('click', logout); };
  }, []);

  return null;
}

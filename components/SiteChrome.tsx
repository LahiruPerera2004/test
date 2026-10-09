'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { aboutSections } from '../lib/about-navigation';
import type { CmsNavigationItem } from '../lib/content';
import { organisationLinks, orgacoSections } from '../lib/organisation-navigation';

const navigation = [
  ['News', '/news'], ['Events', '/event'], ['Contact', '/contact'],
] as const;

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.dataset.theme === 'dark'), []);
  const toggleTheme = () => {
    const nextDark = document.documentElement.dataset.theme !== 'dark';
    document.documentElement.dataset.theme = nextDark ? 'dark' : 'light';
    localStorage.setItem('royal-theme', nextDark ? 'dark' : 'light');
    setDark(nextDark);
  };
  return <button className="theme-toggle" type="button" onClick={toggleTheme} aria-pressed={dark} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}><span className="theme-toggle-track" aria-hidden="true"><span className="theme-icon theme-icon-sun">☼</span><span className="theme-icon theme-icon-moon">◐</span><span className="theme-toggle-thumb" /></span></button>;
}

export function SiteHeader({ navigationItems = [] }: { navigationItems?: CmsNavigationItem[] }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [organisationsOpen, setOrganisationsOpen] = useState(false);
  const [aboutHoverEnabled, setAboutHoverEnabled] = useState(true);
  const [organisationsHoverEnabled, setOrganisationsHoverEnabled] = useState(true);
  const [hasScrolled, setHasScrolled] = useState(false);
  useEffect(() => {
    const updateScrolledState = () => setHasScrolled(window.scrollY > 24);
    updateScrolledState();
    window.addEventListener('scroll', updateScrolledState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrolledState);
  }, []);
  const navClass = (href: string, mobile = false) => `${mobile ? 'block ' : ''}nav-link ${pathname === href ? 'is-active' : ''}`;
  const aboutActive = pathname === '/about' || pathname.startsWith('/about/');
  const organisationsActive = pathname === '/organisations' || pathname.startsWith('/organisations/');
  const sectionedItems = (area: 'about' | 'organisations') => {
    const items = navigationItems.filter((item) => item.area === area && item.group && item.label && item.href);
    return [...new Set(items.map((item) => item.group!))].map((label) => ({
      label,
      links: items.filter((item) => item.group === label).map((item) => ({ label: item.label, href: item.href, external: item.external })),
    }));
  };
  const managedAboutSections = sectionedItems('about');
  const managedOrganisationSections = sectionedItems('organisations');
  const activeAboutSections = managedAboutSections.length ? managedAboutSections : aboutSections;
  const closeMenus = () => {
    setMenuOpen(false);
    setAboutOpen(false);
    setOrganisationsOpen(false);
  };
  const aboutLinks = (mobile = false) => activeAboutSections.map((section) => (
    <div className={mobile ? 'pt-3 first:pt-2' : 'about-menu-section'} key={section.label}>
      <p className={mobile ? 'text-[11px] font-extrabold uppercase tracking-[.12em] text-[#b58b18]' : 'about-menu-heading'}>{section.label}</p>
      <div className={mobile ? 'mt-2 space-y-2' : 'mt-2'}>
        {section.links.map((link) => (
          <Link key={link.href} href={link.href} onClick={closeMenus} target={link.external ? '_blank' : undefined} rel={link.external ? 'noreferrer' : undefined} className={mobile ? 'block pl-4 text-sm font-semibold text-slate-600' : 'about-menu-link'}>
            {link.label}{link.external ? ' ↗' : ''}
          </Link>
        ))}
      </div>
    </div>
  ));
  const organisationMenu = (mobile = false) => managedOrganisationSections.length ? managedOrganisationSections.map((section) => <div className={mobile ? 'pt-3 first:pt-2' : 'about-menu-section'} key={section.label}>
    <p className={mobile ? 'text-[11px] font-extrabold uppercase tracking-[.12em] text-[#b58b18]' : 'about-menu-heading'}>{section.label}</p>
    <div className={mobile ? 'mt-2 space-y-2' : 'mt-2'}>{section.links.map((link) => <Link key={link.href} href={link.href} onClick={closeMenus} target={link.external ? '_blank' : undefined} rel={link.external ? 'noreferrer' : undefined} className={mobile ? 'block pl-4 text-sm font-semibold text-slate-600' : 'about-menu-link'}>{link.label}{link.external ? ' ↗' : ''}</Link>)}</div>
  </div>) : <>
    <div className={mobile ? 'pt-3 first:pt-2' : 'about-menu-section'}>
      <p className={mobile ? 'text-[11px] font-extrabold uppercase tracking-[.12em] text-[#b58b18]' : 'about-menu-heading'}>ORGACO</p>
      <Link href="/organisations/orgaco" onClick={closeMenus} className={mobile ? 'block mt-2 pl-4 text-sm font-bold text-[#062e67]' : 'about-menu-link font-bold'}>ORGACO Overview</Link>
      {orgacoSections.map((section) => <div key={section.label} className="mt-3">
        <p className={mobile ? 'pl-4 text-[10px] font-extrabold uppercase tracking-[.11em] text-[#52677f]' : 'about-menu-heading text-[.58rem]'}>{section.label}</p>
        <div className={mobile ? 'mt-1 space-y-2' : 'mt-1'}>{section.links.slice(1).map((link) => <Link key={link.href} href={link.href} onClick={closeMenus} className={mobile ? 'block pl-7 text-sm font-semibold text-slate-600' : 'about-menu-link'}>{link.label}</Link>)}</div>
      </div>)}
    </div>
    <div className={mobile ? 'pt-4' : 'about-menu-section'}>
      <p className={mobile ? 'text-[11px] font-extrabold uppercase tracking-[.12em] text-[#b58b18]' : 'about-menu-heading'}>Facilities & clubs</p>
      <div className={mobile ? 'mt-2 space-y-2' : 'mt-2'}>{organisationLinks.slice(1).map((link) => <Link key={link.href} href={link.href} onClick={closeMenus} target={link.external ? '_blank' : undefined} rel={link.external ? 'noreferrer' : undefined} className={mobile ? 'block pl-4 text-sm font-semibold text-slate-600' : 'about-menu-link'}>{link.label}{link.external ? ' ↗' : ''}</Link>)}</div>
    </div>
  </>;

  return (
    <header className={`site-header ${hasScrolled ? 'site-header--scrolled' : ''}`}>
      <div className="site-header-inner max-w-7xl mx-auto px-5 h-20 flex items-center justify-between gap-4">
        <Link href="/" className="site-brand" aria-label="Royal College Union home"><img className="brand-mark brand-mark--header" src="https://i0.wp.com/rcu.lk/wp-content/uploads/2023/03/Royal-College-Union-final.png?w=350&ssl=1" alt="" width={350} height={350} /></Link>
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
          <Link href="/" className={navClass('/')}>Home</Link>
          <div className={`about-menu-wrap ${aboutHoverEnabled ? 'is-hover-enabled' : ''}`} onMouseEnter={() => setAboutHoverEnabled(true)} onMouseLeave={() => { setAboutOpen(false); setAboutHoverEnabled(true); }} onClickCapture={(event) => { if (event.target instanceof Element && event.target.closest('a')) { setAboutHoverEnabled(false); closeMenus(); } }}>
            <span className="flex items-center gap-1">
              <Link href="/about" onClick={closeMenus} className={`nav-link ${aboutActive ? 'is-active' : ''}`}>About</Link>
              <button type="button" className="about-menu-toggle" aria-expanded={aboutOpen} aria-controls="about-navigation" onClick={() => setAboutOpen((open) => !open)} aria-label="Show About navigation">⌄</button>
            </span>
            <div id="about-navigation" className={`about-menu ${aboutOpen ? 'is-open' : ''}`}>
              <Link href="/about" onClick={closeMenus} className="about-menu-overview">About the RCU</Link>
              {aboutLinks()}
            </div>
          </div>
          <div className={`organisation-menu-wrap ${organisationsHoverEnabled ? 'is-hover-enabled' : ''}`} onMouseEnter={() => setOrganisationsHoverEnabled(true)} onMouseLeave={() => { setOrganisationsOpen(false); setOrganisationsHoverEnabled(true); }} onClickCapture={(event) => { if (event.target instanceof Element && event.target.closest('a')) { setOrganisationsHoverEnabled(false); closeMenus(); } }}>
            <span className="flex items-center gap-1">
              <Link href="/organisations" onClick={closeMenus} className={`nav-link ${organisationsActive ? 'is-active' : ''}`}>Organisations</Link>
              <button type="button" className="about-menu-toggle" aria-expanded={organisationsOpen} aria-controls="organisations-navigation" onClick={() => setOrganisationsOpen((open) => !open)} aria-label="Show Organisations navigation">⌄</button>
            </span>
            <div id="organisations-navigation" className={`about-menu organisation-menu ${organisationsOpen ? 'is-open' : ''}`}>
              <Link href="/organisations" onClick={closeMenus} className="about-menu-overview">All organisations</Link>
              {organisationMenu()}
            </div>
          </div>
          {navigation.map(([label, href]) => <Link key={href} href={href} className={navClass(href)}>{label}</Link>)}
          <Link className="btn-primary" href="/member">Join the RCU <span>→</span></Link>
          <ThemeToggle />
        </nav>
        <div className="flex items-center gap-3 lg:hidden"><ThemeToggle /><button aria-expanded={menuOpen} aria-controls="mobile-navigation" className="text-2xl text-[#062e67]" type="button" onClick={() => setMenuOpen((open) => !open)} aria-label="Open navigation">☰</button></div>
      </div>
      <nav id="mobile-navigation" className={`${menuOpen ? 'block' : 'hidden'} lg:hidden px-5 pb-5 space-y-4`} aria-label="Mobile navigation">
        <Link href="/" onClick={closeMenus} className={navClass('/', true)}>Home</Link>
        <details className="about-mobile-menu" open={aboutOpen} onToggle={(event) => setAboutOpen(event.currentTarget.open)}>
          <summary className={`nav-link ${aboutActive ? 'is-active' : ''}`}>About</summary>
          <div className="pl-2 pt-3">
            <Link href="/about" onClick={closeMenus} className="block text-sm font-bold text-[#062e67]">About the RCU</Link>
            {aboutLinks(true)}
          </div>
        </details>
        <details className="about-mobile-menu" open={organisationsOpen} onToggle={(event) => setOrganisationsOpen(event.currentTarget.open)}>
          <summary className={`nav-link ${organisationsActive ? 'is-active' : ''}`}>Organisations</summary>
          <div className="pl-2 pt-3">
            <Link href="/organisations" onClick={closeMenus} className="block text-sm font-bold text-[#062e67]">All organisations</Link>
            {organisationMenu(true)}
          </div>
        </details>
        {navigation.map(([label, href]) => <Link key={href} href={href} onClick={closeMenus} className={navClass(href, true)}>{label}</Link>)}
        <Link href="/member" onClick={closeMenus} className="block nav-link">Join the RCU</Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  const [response, setResponse] = useState('');
  return (
    <footer className="footer text-white pt-14 pb-7">
      <div className="max-w-7xl mx-auto px-5 grid md:grid-cols-4 gap-10">
        <div className="md:col-span-2"><img className="brand-mark brand-mark--footer" src="https://i0.wp.com/rcu.lk/wp-content/uploads/2023/03/Royal-College-Union-final.png?w=350&ssl=1" alt="Royal College Union" width={350} height={350} /><p className="text-sm leading-7 text-[#bfcee2] max-w-md mt-5">The Official Alumni Association of the past pupils of Royal College, established in 1891.</p></div>
        <div><p className="text-xs uppercase tracking-widest font-bold text-[#e5b634]">Quick links</p><div className="mt-4 space-y-3 text-sm"><Link className="footer-link block" href="/">Home</Link><Link className="footer-link block" href="/about/history">History</Link><Link className="footer-link block" href="/news">News</Link><Link className="footer-link block" href="/event">Events</Link><Link className="footer-link block" href="/services">Royalty Plus Offers</Link><Link className="footer-link block" href="/contact">Contact</Link></div></div>
        <div><p className="text-xs uppercase tracking-widest font-bold text-[#e5b634]">Join the RCU as a member today!</p><form className="mt-4" onSubmit={(event) => { event.preventDefault(); setResponse('Thank you — your membership request has been received.'); event.currentTarget.reset(); }}><label className="sr-only" htmlFor="footer-email">Email address</label><input id="footer-email" required type="email" placeholder="Your email address" className="w-full p-3 text-sm text-slate-800" /><button className="btn-primary mt-2" type="submit">Join Now</button><p className="text-xs text-[#e5c24a] mt-3" aria-live="polite">{response}</p></form></div>
      </div>
      <div className="max-w-7xl mx-auto px-5 pt-10 mt-10 border-t border-white/15 text-xs text-[#91a7c5] flex justify-between gap-4 flex-wrap"><span>© 2026 Royal College Union</span><span>Rajakeeya Mawatha, Colombo – 00700</span></div>
    </footer>
  );
}


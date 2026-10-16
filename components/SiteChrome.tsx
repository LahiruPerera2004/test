'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { aboutSections } from '../lib/about-navigation';
import { orgacoSections } from '../lib/organisation-navigation';

const communityLinks = [
  ['Batches', '/batches'], ['Projects', '/projects'],
] as const;

const exploreLinks = [
  ['News', '/news'], ['Events', '/events'], ['Media', '/media'], ['Publications', '/publications'], ['Gallery', '/gallery'],
] as const;

const footerSections = [
  { label: 'About', links: [['Home', '/'], ['History', '/about/history']] },
  { label: 'Community', links: [['Batches', '/batches'], ['Projects', '/projects'], ['Contributions', '/contact']] },
  { label: 'Explore', links: [['News', '/news'], ['Events', '/events'], ['Media & Publications', '/media'], ['Royalty Plus Offers', '/services']] },
  { label: 'Connect', links: [['Contact', '/contact']] },
] as const;
const memberPortalURL = process.env.NEXT_PUBLIC_MEMBER_PORTAL_URL;

function MenuIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>;
}

function CloseIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>;
}

export function SiteHeader() {
  const pathname = usePathname();
  const desktopNavRef = useRef<HTMLElement>(null);
  const mobileMenuToggleRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [communityOpen, setCommunityOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [organisationsOpen, setOrganisationsOpen] = useState(false);
  useEffect(() => {
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (window.matchMedia('(min-width: 1024px)').matches && desktopNavRef.current && !desktopNavRef.current.contains(event.target as Node)) {
        setAboutOpen(false);
        setCommunityOpen(false);
        setExploreOpen(false);
        setOrganisationsOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (menuOpen) requestAnimationFrame(() => mobileMenuToggleRef.current?.focus());
        setMenuOpen(false);
        setAboutOpen(false);
        setCommunityOpen(false);
        setExploreOpen(false);
        setOrganisationsOpen(false);
      }
    };
    document.addEventListener('pointerdown', closeOnOutsidePress);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePress);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [menuOpen]);
  useEffect(() => {
    document.body.classList.toggle('has-open-navigation', menuOpen);
    return () => document.body.classList.remove('has-open-navigation');
  }, [menuOpen]);
  useEffect(() => {
    setMenuOpen(false);
    setAboutOpen(false);
    setCommunityOpen(false);
    setExploreOpen(false);
    setOrganisationsOpen(false);
  }, [pathname]);
  const navClass = (href: string, mobile = false) => `${mobile ? 'block ' : ''}nav-link ${pathname === href ? 'is-active' : ''}`;
  const mobileNavClass = (href: string) => `mobile-nav-link ${pathname === href ? 'is-active' : ''}`;
  const aboutActive = pathname === '/about' || pathname.startsWith('/about/');
  const communityActive = communityLinks.some(([, href]) => pathname === href || pathname.startsWith(`${href}/`));
  const exploreActive = exploreLinks.some(([, href]) => pathname === href || pathname.startsWith(`${href}/`));
  const organisationsActive = pathname === '/organisations' || pathname.startsWith('/organisations/');
  const closeMenus = () => {
    setMenuOpen(false);
    setAboutOpen(false);
    setCommunityOpen(false);
    setExploreOpen(false);
    setOrganisationsOpen(false);
  };
  const aboutLinks = (mobile = false) => aboutSections.map((section) => (
    <div className={mobile ? 'mobile-menu-section' : 'about-menu-section'} key={section.label}>
      <p className={mobile ? 'mobile-menu-section-label' : 'about-menu-heading'}>{section.label}</p>
      <div className={mobile ? 'mobile-sub-link-list' : 'mt-2'}>
        {section.links.map((link) => (
          <Link key={link.href} href={link.href} onClick={closeMenus} target={link.external ? '_blank' : undefined} rel={link.external ? 'noreferrer' : undefined} className={mobile ? 'mobile-sub-link' : 'about-menu-link'}>
            {link.label}{link.external ? ' ↗' : ''}
          </Link>
        ))}
      </div>
    </div>
  ));
  const organisationMenu = (mobile = false) => <>
    <div className={mobile ? 'mobile-menu-section' : 'about-menu-section'}>
      <p className={mobile ? 'mobile-menu-section-label' : 'about-menu-heading'}>ORGACO</p>
      <Link href="/organisations/orgaco" onClick={closeMenus} className={mobile ? 'mobile-submenu-overview' : 'about-menu-link font-bold'}>ORGACO Overview</Link>
      {orgacoSections.slice(0, 1).map((section) => <div key={section.label} className="mt-3">
        <p className={mobile ? 'mobile-menu-section-label mobile-menu-section-label--nested' : 'about-menu-heading text-[.58rem]'}>{section.label}</p>
        <div className={mobile ? 'mobile-sub-link-list' : 'mt-1'}>{section.links.slice(1).map((link) => <Link key={link.href} href={link.href} onClick={closeMenus} className={mobile ? 'mobile-sub-link' : 'about-menu-link'}>{link.label}</Link>)}</div>
      </div>)}
    </div>
    <div className={mobile ? 'mobile-menu-section' : 'about-menu-section'}>
      {orgacoSections.slice(1).map((section) => <div key={section.label} className="mt-3">
        <p className={mobile ? 'mobile-menu-section-label mobile-menu-section-label--nested' : 'about-menu-heading text-[.58rem]'}>{section.label}</p>
        <div className={mobile ? 'mobile-sub-link-list' : 'mt-1'}>{section.links.slice(1).map((link) => <Link key={link.href} href={link.href} onClick={closeMenus} className={mobile ? 'mobile-sub-link' : 'about-menu-link'}>{link.label}</Link>)}</div>
      </div>)}
    </div>
  </>;
  const simpleMenu = (label: string, links: readonly (readonly [string, string])[], mobile = false) => mobile ? (
    <div className="mobile-sub-link-list">
      {links.map(([linkLabel, href]) => <Link key={href} href={href} onClick={closeMenus} className="mobile-sub-link">{linkLabel}</Link>)}
    </div>
  ) : (
    <div className="about-menu-section header-menu-section">
      <p className="about-menu-heading">{label}</p>
      <div className="mt-2">
        {links.map(([linkLabel, href]) => <Link key={href} href={href} onClick={closeMenus} className="about-menu-link">{linkLabel}</Link>)}
      </div>
    </div>
  );

  return (
    <header className="site-header site-header--scrolled">
      <div className="site-header-inner max-w-7xl mx-auto px-5 h-20 flex items-center justify-between gap-4">
        <Link href="/" className="site-brand" aria-label="Royal College Union home"><img className="brand-mark brand-mark--header" src="https://i0.wp.com/rcu.lk/wp-content/uploads/2023/03/Royal-College-Union-final.png?w=350&ssl=1" alt="" width={350} height={350} /></Link>
        <nav ref={desktopNavRef} className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
          <Link href="/" onClick={closeMenus} className={navClass('/')}>Home</Link>
          <div className="about-menu-wrap">
            <span className="flex items-center gap-1">
              <Link href="/about" onClick={closeMenus} className={`nav-link ${aboutActive ? 'is-active' : ''}`}>About</Link>
              <button type="button" className={`about-menu-toggle ${aboutOpen ? 'is-open' : ''}`} aria-expanded={aboutOpen} aria-controls="about-navigation" onClick={() => { setAboutOpen((open) => !open); setCommunityOpen(false); setExploreOpen(false); setOrganisationsOpen(false); }} aria-label={aboutOpen ? 'Hide About navigation' : 'Show About navigation'}>
                <svg className="about-menu-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
              </button>
            </span>
            <div id="about-navigation" className={`about-menu ${aboutOpen ? 'is-open' : ''}`}>
              {aboutLinks()}
            </div>
          </div>
          <div className="about-menu-wrap">
            <button type="button" className={`nav-link nav-link--menu ${communityActive ? 'is-active' : ''}`} aria-expanded={communityOpen} aria-controls="community-navigation" onClick={() => { setCommunityOpen((open) => !open); setAboutOpen(false); setExploreOpen(false); setOrganisationsOpen(false); }}>
              Community <svg className="about-menu-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
            </button>
            <div id="community-navigation" className={`about-menu header-menu--compact ${communityOpen ? 'is-open' : ''}`}>
              {simpleMenu('Community', communityLinks)}
            </div>
          </div>
          <div className="about-menu-wrap">
            <button type="button" className={`nav-link nav-link--menu ${exploreActive ? 'is-active' : ''}`} aria-expanded={exploreOpen} aria-controls="explore-navigation" onClick={() => { setExploreOpen((open) => !open); setAboutOpen(false); setCommunityOpen(false); setOrganisationsOpen(false); }}>
              Explore <svg className="about-menu-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
            </button>
            <div id="explore-navigation" className={`about-menu header-menu--compact ${exploreOpen ? 'is-open' : ''}`}>
              {simpleMenu('Explore', exploreLinks)}
            </div>
          </div>
          <div className="organisation-menu-wrap">
            <span className="flex items-center gap-1">
              <Link href="/organisations" onClick={closeMenus} className={`nav-link ${organisationsActive ? 'is-active' : ''}`}>Organisations</Link>
              <button type="button" className={`about-menu-toggle ${organisationsOpen ? 'is-open' : ''}`} aria-expanded={organisationsOpen} aria-controls="organisations-navigation" onClick={() => { setOrganisationsOpen((open) => !open); setAboutOpen(false); setCommunityOpen(false); setExploreOpen(false); }} aria-label={organisationsOpen ? 'Hide Organisations navigation' : 'Show Organisations navigation'}>
                <svg className="about-menu-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
              </button>
            </span>
            <div id="organisations-navigation" className={`about-menu organisation-menu ${organisationsOpen ? 'is-open' : ''}`}>
              {organisationMenu()}
            </div>
          </div>
          <Link href="/contact" onClick={closeMenus} className={navClass('/contact')}>Contact</Link>
          {memberPortalURL && <a href={memberPortalURL} target="_blank" rel="noreferrer" className="nav-link">Member Portal <span aria-hidden="true">↗</span></a>}
          <Link className="btn-primary site-header-join" href="/member">Join the RCU <span>→</span></Link>
        </nav>
        <div className="flex items-center gap-3 lg:hidden"><button ref={mobileMenuToggleRef} aria-expanded={menuOpen} aria-controls="mobile-navigation" className="mobile-menu-toggle" type="button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}>{menuOpen ? <CloseIcon /> : <MenuIcon />}</button></div>
      </div>
      <nav id="mobile-navigation" className={`mobile-navigation ${menuOpen ? 'is-open' : ''} lg:hidden`} aria-label="Mobile navigation" data-lenis-prevent>
        <div className="mobile-navigation-inner">
        <Link href="/" onClick={closeMenus} className={mobileNavClass('/')}>Home</Link>
        <details className="about-mobile-menu" open={aboutOpen} onToggle={(event) => { setAboutOpen(event.currentTarget.open); if (event.currentTarget.open) { setCommunityOpen(false); setExploreOpen(false); setOrganisationsOpen(false); } }}>
          <summary className={`mobile-nav-link ${aboutActive ? 'is-active' : ''}`}>About</summary>
          <div className="mobile-submenu">
            <Link href="/about" onClick={closeMenus} className="mobile-submenu-overview">About the RCU</Link>
            {aboutLinks(true)}
          </div>
        </details>
        <details className="about-mobile-menu" open={communityOpen} onToggle={(event) => { setCommunityOpen(event.currentTarget.open); if (event.currentTarget.open) { setAboutOpen(false); setExploreOpen(false); setOrganisationsOpen(false); } }}>
          <summary className={`mobile-nav-link ${communityActive ? 'is-active' : ''}`}>Community</summary>
          <div className="mobile-submenu">{simpleMenu('Community', communityLinks, true)}</div>
        </details>
        <details className="about-mobile-menu" open={exploreOpen} onToggle={(event) => { setExploreOpen(event.currentTarget.open); if (event.currentTarget.open) { setAboutOpen(false); setCommunityOpen(false); setOrganisationsOpen(false); } }}>
          <summary className={`mobile-nav-link ${exploreActive ? 'is-active' : ''}`}>Explore</summary>
          <div className="mobile-submenu">{simpleMenu('Explore', exploreLinks, true)}</div>
        </details>
        <details className="about-mobile-menu" open={organisationsOpen} onToggle={(event) => { setOrganisationsOpen(event.currentTarget.open); if (event.currentTarget.open) { setAboutOpen(false); setCommunityOpen(false); setExploreOpen(false); } }}>
          <summary className={`mobile-nav-link ${organisationsActive ? 'is-active' : ''}`}>Organisations</summary>
          <div className="mobile-submenu">
            <Link href="/organisations" onClick={closeMenus} className="mobile-submenu-overview">All organisations</Link>
            {organisationMenu(true)}
          </div>
        </details>
        <Link href="/contact" onClick={closeMenus} className={mobileNavClass('/contact')}>Contact</Link>
        {memberPortalURL && <a href={memberPortalURL} target="_blank" rel="noreferrer" onClick={closeMenus} className="mobile-nav-link">Member Portal <span aria-hidden="true">↗</span></a>}
        <Link href="/member" onClick={closeMenus} className="btn-primary site-header-join mobile-join-link">Join the RCU <span>→</span></Link>
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer text-white">
      <div className="footer-main max-w-7xl mx-auto px-5">
        <section className="footer-identity" aria-labelledby="footer-brand-heading">
          <img className="brand-mark brand-mark--footer" src="https://i0.wp.com/rcu.lk/wp-content/uploads/2023/03/Royal-College-Union-final.png?w=350&ssl=1" alt="Royal College Union" width={350} height={350} />
          <p className="footer-kicker">Royal College Union · Est. 1891</p>
          <h2 id="footer-brand-heading" className="sr-only">Royal College Union</h2>
          <p className="footer-description">The Official Alumni Association of the past pupils of Royal College, bringing generations of Royalists together.</p>
          <Link className="footer-inline-link" href="/about">
            Discover the Union <span aria-hidden="true">→</span>
          </Link>
        </section>

        <nav className="footer-navigation" aria-labelledby="footer-navigation-heading">
          <div className="footer-nav-sections">
            {footerSections.map((section) => (
              <section key={section.label} className="footer-nav-section" aria-labelledby={`footer-${section.label.toLowerCase()}-heading`}>
                <h3 id={`footer-${section.label.toLowerCase()}-heading`} className="footer-nav-heading">{section.label}</h3>
                <ul className="footer-links">
                  {section.links.map(([label, href]) => (
                    <li key={`${label}-${href}`}><Link className="footer-link" href={href}>{label}</Link></li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </nav>

        <section className="footer-membership" aria-labelledby="footer-membership-heading">
          <p className="footer-kicker">Membership</p>
          <h2 id="footer-membership-heading">A lifelong Royalist community.</h2>
          <p>Connect with the College, fellow old boys, and the opportunities of the Royal College Union.</p>
          <Link className="footer-membership-action" href="/member">
            Explore membership <span aria-hidden="true">→</span>
          </Link>
        </section>
      </div>
      <div className="footer-meta max-w-7xl mx-auto px-5">
        <p>&copy; 2026 Royal College Union</p>
        <address>Rajakeeya Mawatha, Colombo 00700</address>
        <Link href="/contact">Get in touch <span aria-hidden="true">→</span></Link>
      </div>
    </footer>
  );
}


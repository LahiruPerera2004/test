"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { aboutSections } from "../lib/about-navigation";
import { orgacoSections } from "../lib/organisation-navigation";
import ActionIcon from "./ActionIcon";

const exploreLinks = [
  ["News", "/news"],
  ["Events", "/events"],
  ["Publications", "/publications"],
  ["Gallery", "/gallery"],
  ["Offers", "/services"],
] as const;

const footerSections = [
  {
    label: "About",
    links: [
      ["Home", "/"],
      ["History", "/about/history"],
    ],
  },
  {
    label: "Community",
    links: [
      ["Batches", "/batches"],
      ["Projects", "/projects"],
      ["Contributions", "/contact"],
    ],
  },
  {
    label: "Explore",
    links: [
      ["News", "/news"],
      ["Events", "/events"],
      ["Publications", "/publications"],
      ["Gallery", "/gallery"],
      ["Royalty Plus Offers", "/services"],
    ],
  },
  { label: "Connect", links: [["Contact", "/contact"]] },
] as const;
const memberPortalURL = process.env.NEXT_PUBLIC_MEMBER_PORTAL_URL;

export function SiteHeader() {
  const pathname = usePathname();
  const desktopNavRef = useRef<HTMLElement>(null);
  const mobileMenuToggleRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [organisationsOpen, setOrganisationsOpen] = useState(false);
  const [overDarkHero, setOverDarkHero] = useState(true);
  useEffect(() => {
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (
        window.matchMedia("(min-width: 1024px)").matches &&
        desktopNavRef.current &&
        !desktopNavRef.current.contains(event.target as Node)
      ) {
        setAboutOpen(false);
        setExploreOpen(false);
        setOrganisationsOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (menuOpen)
          requestAnimationFrame(() => mobileMenuToggleRef.current?.focus());
        setMenuOpen(false);
        setAboutOpen(false);
        setExploreOpen(false);
        setOrganisationsOpen(false);
      }
    };
    document.addEventListener("pointerdown", closeOnOutsidePress);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePress);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);
  useEffect(() => {
    document.body.classList.toggle("has-open-navigation", menuOpen);
    return () => document.body.classList.remove("has-open-navigation");
  }, [menuOpen]);
  useEffect(() => {
    setMenuOpen(false);
    setAboutOpen(false);
    setExploreOpen(false);
    setOrganisationsOpen(false);
  }, [pathname]);
  useEffect(() => {
    const darkHeroes = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".hero--parallax, .page-hero, .events-hero, .detail-hero, .emagazine-archive-hero",
      ),
    );
    let animationFrame = 0;

    const updateHeaderContrast = () => {
      animationFrame = 0;
      const header = document.querySelector<HTMLElement>(".site-header");
      const headerBounds = header?.getBoundingClientRect();
      const sampleY = headerBounds
        ? headerBounds.top + headerBounds.height / 2
        : 32;
      setOverDarkHero(
        darkHeroes.some((hero) => {
          const bounds = hero.getBoundingClientRect();
          return bounds.top <= sampleY && bounds.bottom >= sampleY;
        }),
      );
    };
    const scheduleUpdate = () => {
      if (!animationFrame)
        animationFrame = requestAnimationFrame(updateHeaderContrast);
    };

    updateHeaderContrast();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [pathname]);
  const navClass = (href: string, mobile = false) =>
    `${mobile ? "block " : ""}nav-link ${pathname === href ? "is-active" : ""}`;
  const mobileNavClass = (href: string) =>
    `mobile-nav-link ${pathname === href ? "is-active" : ""}`;
  const aboutActive = pathname === "/about" || pathname.startsWith("/about/");
  const exploreActive = exploreLinks.some(
    ([, href]) => pathname === href || pathname.startsWith(`${href}/`),
  );
  const organisationsActive =
    pathname === "/organisations" || pathname.startsWith("/organisations/");
  const closeMenus = () => {
    setMenuOpen(false);
    setAboutOpen(false);
    setExploreOpen(false);
    setOrganisationsOpen(false);
  };
  const aboutLinks = (mobile = false) =>
    aboutSections.map((section) => (
      <div
        className={mobile ? "mobile-menu-section" : "about-menu-section"}
        key={section.label}
      >
        <p
          className={
            mobile ? "mobile-menu-section-label" : "about-menu-heading"
          }
        >
          {section.label}
        </p>
        <div className={mobile ? "mobile-sub-link-list" : "mt-2"}>
          {section.links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMenus}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noreferrer" : undefined}
              className={mobile ? "mobile-sub-link" : "about-menu-link"}
            >
              {link.label}
              {link.external && (
                <>
                  {" "}
                  <ActionIcon name="external-link" />
                </>
              )}
            </Link>
          ))}
        </div>
      </div>
    ));
  const organisationMenu = (mobile = false) => (
    <>
      <div className={mobile ? "mobile-menu-section" : "about-menu-section"}>
        <p
          className={
            mobile ? "mobile-menu-section-label" : "about-menu-heading"
          }
        >
          ORGACO
        </p>
        <Link
          href="/organisations/orgaco"
          onClick={closeMenus}
          className={
            mobile ? "mobile-submenu-overview" : "about-menu-link font-bold"
          }
        >
          ORGACO Overview
        </Link>
        {orgacoSections.slice(0, 1).map((section) => (
          <div key={section.label} className="mt-3">
            <p
              className={
                mobile
                  ? "mobile-menu-section-label mobile-menu-section-label--nested"
                  : "about-menu-heading text-[.58rem]"
              }
            >
              {section.label}
            </p>
            <div className={mobile ? "mobile-sub-link-list" : "mt-1"}>
              {section.links.slice(1).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenus}
                  className={mobile ? "mobile-sub-link" : "about-menu-link"}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className={mobile ? "mobile-menu-section" : "about-menu-section"}>
        {orgacoSections.slice(1).map((section) => (
          <div key={section.label} className="mt-3">
            <p
              className={
                mobile
                  ? "mobile-menu-section-label mobile-menu-section-label--nested"
                  : "about-menu-heading text-[.58rem]"
              }
            >
              {section.label}
            </p>
            <div className={mobile ? "mobile-sub-link-list" : "mt-1"}>
              {section.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenus}
                  className={mobile ? "mobile-sub-link" : "about-menu-link"}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
  const simpleMenu = (
    label: string,
    links: readonly (readonly [string, string])[],
    mobile = false,
  ) =>
    mobile ? (
      <div className="mobile-sub-link-list">
        {links.map(([linkLabel, href]) => (
          <Link
            key={href}
            href={href}
            onClick={closeMenus}
            className="mobile-sub-link"
          >
            {linkLabel}
          </Link>
        ))}
      </div>
    ) : (
      <div className="about-menu-section header-menu-section">
        <p className="about-menu-heading">{label}</p>
        <div className="mt-2">
          {links.map(([linkLabel, href]) => (
            <Link
              key={href}
              href={href}
              onClick={closeMenus}
              className="about-menu-link"
            >
              {linkLabel}
            </Link>
          ))}
        </div>
      </div>
    );

  return (
    <header
      className={`site-header site-header--scrolled${overDarkHero ? " site-header--over-dark" : ""}`}
    >
      <svg
        className="liquid-glass-filter-defs"
        xmlns="http://www.w3.org/2000/svg"
        width="0"
        height="0"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <filter
            id="navbar-liquid-glass-distortion"
            x="0%"
            y="0%"
            width="100%"
            height="100%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.008 0.008"
              numOctaves="2"
              seed="92"
              result="noise"
            />
            <feGaussianBlur in="noise" stdDeviation="2" result="blurred" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="blurred"
              scale="80"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
      <div className="site-header-inner max-w-7xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="site-brand"
          aria-label="Royal College Union home"
        >
          <img
            className="brand-mark brand-mark--header"
            src="https://i0.wp.com/rcu.lk/wp-content/uploads/2023/03/Royal-College-Union-final.png?w=350&ssl=1"
            alt=""
            width={350}
            height={350}
          />
        </Link>
        <nav
          ref={desktopNavRef}
          className="hidden lg:flex items-center gap-7"
          aria-label="Primary navigation"
        >
          <Link href="/" onClick={closeMenus} className={navClass("/")}>
            Home
          </Link>
          <div className="about-menu-wrap">
            <span className="flex min-h-11 items-center gap-1">
              <Link
                href="/about"
                onClick={closeMenus}
                className={`nav-link ${aboutActive ? "is-active" : ""}`}
              >
                About
              </Link>
              <button
                type="button"
                className={`about-menu-toggle ${aboutOpen ? "is-open" : ""}`}
                aria-expanded={aboutOpen}
                aria-controls="about-navigation"
                onClick={() => {
                  setAboutOpen((open) => !open);
                  setExploreOpen(false);
                  setOrganisationsOpen(false);
                }}
                aria-label={
                  aboutOpen ? "Hide About navigation" : "Show About navigation"
                }
              >
                <ChevronDown
                  className="about-menu-chevron"
                  aria-hidden="true"
                />
              </button>
            </span>
            <div
              id="about-navigation"
              className={`about-menu ${aboutOpen ? "is-open" : ""}`}
            >
              {aboutLinks()}
            </div>
          </div>
          <div className="about-menu-wrap">
            <button
              type="button"
              className={`nav-link nav-link--menu ${exploreActive ? "is-active" : ""}`}
              aria-expanded={exploreOpen}
              aria-controls="explore-navigation"
              onClick={() => {
                setExploreOpen((open) => !open);
                setAboutOpen(false);
                setOrganisationsOpen(false);
              }}
            >
              Explore{" "}
              <ChevronDown className="about-menu-chevron" aria-hidden="true" />
            </button>
            <div
              id="explore-navigation"
              className={`about-menu header-menu--compact ${exploreOpen ? "is-open" : ""}`}
            >
              {simpleMenu("Explore", exploreLinks)}
            </div>
          </div>
          <div className="organisation-menu-wrap">
            <span className="flex min-h-11 items-center gap-1">
              <Link
                href="/organisations"
                onClick={closeMenus}
                className={`nav-link ${organisationsActive ? "is-active" : ""}`}
              >
                Organisations
              </Link>
              <button
                type="button"
                className={`about-menu-toggle ${organisationsOpen ? "is-open" : ""}`}
                aria-expanded={organisationsOpen}
                aria-controls="organisations-navigation"
                onClick={() => {
                  setOrganisationsOpen((open) => !open);
                  setAboutOpen(false);
                  setExploreOpen(false);
                }}
                aria-label={
                  organisationsOpen
                    ? "Hide Organisations navigation"
                    : "Show Organisations navigation"
                }
              >
                <ChevronDown
                  className="about-menu-chevron"
                  aria-hidden="true"
                />
              </button>
            </span>
            <div
              id="organisations-navigation"
              className={`about-menu organisation-menu ${organisationsOpen ? "is-open" : ""}`}
            >
              {organisationMenu()}
            </div>
          </div>
          <Link
            href="/contact"
            onClick={closeMenus}
            className={navClass("/contact")}
          >
            Contact
          </Link>
          {memberPortalURL && (
            <a
              href={memberPortalURL}
              target="_blank"
              rel="noreferrer"
              className="nav-link"
            >
              Member Portal <ActionIcon name="external-link" />
            </a>
          )}
          <Link className="btn-primary site-header-join" href="/member">
            Join the RCU <ActionIcon name="arrow-right" />
          </Link>
        </nav>
        <div className="flex items-center gap-3 lg:hidden">
          <button
            ref={mobileMenuToggleRef}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className="mobile-menu-toggle"
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>
      <nav
        id="mobile-navigation"
        className={`mobile-navigation ${menuOpen ? "is-open" : ""} lg:hidden`}
        aria-label="Mobile navigation"
        data-lenis-prevent
      >
        <div className="mobile-navigation-inner">
          <Link href="/" onClick={closeMenus} className={mobileNavClass("/")}>
            Home
          </Link>
          <details
            className="about-mobile-menu"
            open={aboutOpen}
            onToggle={(event) => {
              setAboutOpen(event.currentTarget.open);
              if (event.currentTarget.open) {
                setExploreOpen(false);
                setOrganisationsOpen(false);
              }
            }}
          >
            <summary
              className={`mobile-nav-link ${aboutActive ? "is-active" : ""}`}
            >
              About
            </summary>
            <div className="mobile-submenu">
              <Link
                href="/about"
                onClick={closeMenus}
                className="mobile-submenu-overview"
              >
                About the RCU
              </Link>
              {aboutLinks(true)}
            </div>
          </details>
          <details
            className="about-mobile-menu"
            open={exploreOpen}
            onToggle={(event) => {
              setExploreOpen(event.currentTarget.open);
              if (event.currentTarget.open) {
                setAboutOpen(false);
                setOrganisationsOpen(false);
              }
            }}
          >
            <summary
              className={`mobile-nav-link ${exploreActive ? "is-active" : ""}`}
            >
              Explore
            </summary>
            <div className="mobile-submenu">
              {simpleMenu("Explore", exploreLinks, true)}
            </div>
          </details>
          <details
            className="about-mobile-menu"
            open={organisationsOpen}
            onToggle={(event) => {
              setOrganisationsOpen(event.currentTarget.open);
              if (event.currentTarget.open) {
                setAboutOpen(false);
                setExploreOpen(false);
              }
            }}
          >
            <summary
              className={`mobile-nav-link ${organisationsActive ? "is-active" : ""}`}
            >
              Organisations
            </summary>
            <div className="mobile-submenu">
              <Link
                href="/organisations"
                onClick={closeMenus}
                className="mobile-submenu-overview"
              >
                All organisations
              </Link>
              {organisationMenu(true)}
            </div>
          </details>
          <Link
            href="/contact"
            onClick={closeMenus}
            className={mobileNavClass("/contact")}
          >
            Contact
          </Link>
          {memberPortalURL && (
            <a
              href={memberPortalURL}
              target="_blank"
              rel="noreferrer"
              onClick={closeMenus}
              className="mobile-nav-link"
            >
              Member Portal <ActionIcon name="external-link" />
            </a>
          )}
          <Link
            href="/member"
            onClick={closeMenus}
            className="btn-primary site-header-join mobile-join-link"
          >
            Join the RCU <ActionIcon name="arrow-right" />
          </Link>
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer text-white">
      <div className="footer-main max-w-7xl mx-auto px-5">
        <section
          className="footer-branding"
          aria-labelledby="footer-brand-heading"
        >
          <Link
            href="/"
            className="footer-logo"
            aria-label="Royal College Union home"
          >
            <img
              className="brand-mark brand-mark--footer"
              src="https://i0.wp.com/rcu.lk/wp-content/uploads/2023/03/Royal-College-Union-final.png?w=350&ssl=1"
              alt="Royal College Union"
              width={350}
              height={350}
            />
          </Link>
          <div className="footer-identity">
            <h2 id="footer-brand-heading" className="footer-brand-heading">
              Royal College Union
            </h2>
            <p className="footer-description">
              The Official Alumni Association of the past pupils of Royal
              College, bringing generations of Royalists together.
            </p>
          </div>
        </section>

        <nav className="footer-navigation" aria-label="Footer navigation">
          <div className="footer-nav-sections">
            {footerSections.map((section) => (
              <section
                key={section.label}
                className="footer-nav-section"
                aria-labelledby={`footer-${section.label.toLowerCase()}-heading`}
              >
                <h3
                  id={`footer-${section.label.toLowerCase()}-heading`}
                  className="footer-nav-heading"
                >
                  {section.label}
                </h3>
                <ul className="footer-links">
                  {section.links.map(([label, href]) => (
                    <li key={`${label}-${href}`}>
                      <Link className="footer-link" href={href}>
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </nav>
      </div>
      <div className="footer-meta max-w-7xl mx-auto px-5">
        <p>&copy; 2026 Royal College Union</p>
        <address>Rajakeeya Mawatha, Colombo 00700</address>
        <Link href="/contact">
          Get in touch <ActionIcon name="arrow-right" />
        </Link>
      </div>
    </footer>
  );
}

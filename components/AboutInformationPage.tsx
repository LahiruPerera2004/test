import Link from 'next/link';
import type { ReactNode } from 'react';
import { getInformationPage } from '../lib/content';
import { aboutSections } from '../lib/about-navigation';

type DirectorySection = {
  heading: string;
  description?: string;
  entries: readonly string[];
};

type AboutInformationPageProps = {
  slug: string;
  eyebrow: string;
  title: string;
  intro: string;
  paragraphs?: readonly string[];
  sections?: readonly DirectorySection[];
  children?: ReactNode;
};

function AboutPageLinks() {
  return (
    <aside className="bg-[#f5f7fa] p-7 h-fit">
      <p className="section-label">Explore About</p>
      <nav className="mt-4 space-y-5" aria-label="About pages">
        {aboutSections.map((section) => (
          <div key={section.label}>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#062e67]">{section.label}</p>
            <div className="mt-2 space-y-2">
              {section.links.map((link) => (
                <Link key={link.href} href={link.href} target={link.external ? '_blank' : undefined} rel={link.external ? 'noreferrer' : undefined} className="block text-sm text-slate-600 hover:text-[#062e67]">
                  {link.label}{link.external ? ' ↗' : ''}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}

export async function AboutInformationPage({ slug, eyebrow, title, intro, paragraphs = [], sections = [], children }: AboutInformationPageProps) {
  const managed = await getInformationPage(slug);
  const cmsParagraphs = managed?.paragraphs?.map((paragraph) => paragraph.content || '').filter(Boolean) || [];
  const cmsSections = managed?.detailSections?.map((section) => ({ heading: section.heading || '', description: section.description, entries: section.entries?.map((entry) => entry.content || '').filter(Boolean) || [] })).filter((section) => section.heading) || [];
  const pageEyebrow = managed?.eyebrow || eyebrow;
  const pageTitle = managed?.title || title;
  const pageIntro = managed?.intro || intro;
  const pageParagraphs = cmsParagraphs.length ? cmsParagraphs : paragraphs;
  const pageSections = cmsSections.length ? cmsSections : sections;
  return (
    <main>
      <section className="bg-[#062e67] py-20 text-white">
        <div className="max-w-7xl mx-auto px-5">
          <p className="section-label text-[#efd77f]">{pageEyebrow}</p>
          <h1 className="text-4xl md:text-6xl mt-3 max-w-4xl">{pageTitle}</h1>
          <p className="max-w-3xl mt-5 text-lg leading-8 text-slate-200">{pageIntro}</p>
        </div>
      </section>
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-5 grid lg:grid-cols-[minmax(0,1fr)_280px] gap-12">
          <div>
            {pageParagraphs.length > 0 && <div className="space-y-5 text-slate-600 leading-8 text-[1.02rem]">{pageParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>}
            {children}
            {pageSections.length > 0 && <div className="mt-10 grid md:grid-cols-2 gap-5">
              {pageSections.map((section) => (
                <section key={section.heading} className="border border-slate-200 bg-white p-6">
                  <h2 className="text-2xl text-[#062e67]">{section.heading}</h2>
                  {section.description && <p className="mt-3 text-sm leading-6 text-slate-600">{section.description}</p>}
                  <ul className="mt-5 space-y-2 text-sm leading-6 text-slate-600">
                    {section.entries.map((entry) => <li key={entry} className="border-t border-slate-100 pt-2 first:border-0 first:pt-0">{entry}</li>)}
                  </ul>
                </section>
              ))}
            </div>}
          </div>
          <AboutPageLinks />
        </div>
      </section>
    </main>
  );
}

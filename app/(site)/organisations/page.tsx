import type { CSSProperties } from 'react';
import Link from 'next/link';
import { organisationLinks, orgacoSections } from '../../../lib/organisation-navigation';

// Public website route.

export default function OrganisationsOverviewPage() {
  return (
    <main>
<section className="bg-[#062e67] text-white py-20">
<div className="max-w-7xl mx-auto px-5">
<p className="section-label text-[#e5c24a]">Royal College Union</p>
<h1 className="text-5xl md:text-6xl mt-3">Organisations</h1>
<p className="max-w-xl text-slate-200 text-lg mt-5">Groups, associations, clubs and facilities serving the Royal College community.</p>
</div>
</section>
<section className="py-20">
<div className="max-w-7xl mx-auto px-5 grid lg:grid-cols-[.85fr_1.15fr] gap-14">
<div>
<p className="section-label">ORGACO</p>
<h2 className="text-4xl mt-3">Working together for Royal.</h2>
<p className="text-slate-600 leading-8 mt-6">ORGACO brings together RCU member groups, associations and clubs. Its members support infrastructure development, service-based projects and social-service initiatives for Royal College.</p>
<a href="https://rcu.lk/organisations/" className="btn-primary mt-7">Learn about ORGACO →</a>
</div>
<div className="grid sm:grid-cols-2 gap-5">
<article className="border-t-4 border-[#e5b634] bg-[#f5f7fa] p-6">
<p className="section-label">Organisations</p>
<h3 className="text-2xl mt-2">ORGACO</h3>
<p className="text-sm mt-3 text-slate-600">The coordinating body of RCU groups, associations and clubs.</p>
<a href="https://rcu.lk/organisations/" className="inline-block mt-5 text-sm font-bold text-[#062e67]">Learn more →</a>
</article>
<article className="border-t-4 border-[#e5b634] bg-[#f5f7fa] p-6">
<p className="section-label">Facilities</p>
<h3 className="text-2xl mt-2">RC Swimming Pool</h3>
<p className="text-sm mt-3 text-slate-600">A Royal College facility supported by the Union.</p>
<a href="https://rcu.lk/organisations/" className="inline-block mt-5 text-sm font-bold text-[#062e67]">Learn more →</a>
</article>
<article className="border-t-4 border-[#e5b634] bg-[#f5f7fa] p-6">
<p className="section-label">Facilities</p>
<h3 className="text-2xl mt-2">JRJ Sports Complex</h3>
<p className="text-sm mt-3 text-slate-600">Supporting sport and student development at Royal College.</p>
<a href="https://rcu.lk/organisations/" className="inline-block mt-5 text-sm font-bold text-[#062e67]">Learn more →</a>
</article>
<article className="border-t-4 border-[#e5b634] bg-[#f5f7fa] p-6">
<p className="section-label">Facilities</p>
<h3 className="text-2xl mt-2">RCU Tennis Club</h3>
<p className="text-sm mt-3 text-slate-600">A Royal College Union affiliated sporting organisation.</p>
<a href="https://rcu.lk/organisations/" className="inline-block mt-5 text-sm font-bold text-[#062e67]">Learn more →</a>
</article>
</div>
</div>
</section>
<section className="bg-[#f5f7fa] py-20">
<div className="max-w-7xl mx-auto px-5">
<p className="section-label">Explore organisations</p>
<h2 className="text-4xl mt-3">Every part of the RCU network.</h2>
<p className="max-w-2xl mt-4 leading-7 text-slate-600">Explore ORGACO, its member organisations and projects, alongside the facilities and clubs featured in the original RCU Organisations menu.</p>
<div className="mt-10 grid lg:grid-cols-[1.35fr_.85fr] gap-6">
<article className="bg-white p-7 border border-slate-100">
<h3 className="text-2xl text-[#062e67]">ORGACO</h3>
<Link href="/organisations/orgaco" className="mt-2 inline-block text-sm font-bold text-[#b58b18]">About ORGACO →</Link>
<div className="mt-6 grid sm:grid-cols-3 gap-5">{orgacoSections.map((section) => <div key={section.label}><p className="text-xs font-extrabold uppercase tracking-wider text-[#062e67]">{section.label}</p><div className="mt-3 space-y-2">{section.links.slice(1).map((item) => <Link key={item.href} href={item.href} className="block text-sm text-slate-600 hover:text-[#062e67]">{item.label}</Link>)}</div></div>)}</div>
</article>
<article className="bg-white p-7 border border-slate-100">
<h3 className="text-2xl text-[#062e67]">Facilities &amp; clubs</h3>
<div className="mt-5 space-y-3">{organisationLinks.slice(1).map((item) => <Link key={item.href} href={item.href} target={item.external ? '_blank' : undefined} rel={item.external ? 'noreferrer' : undefined} className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm font-bold text-[#062e67] hover:text-[#b58b18]">{item.label}<span aria-hidden="true">{item.external ? '↗' : '→'}</span></Link>)}</div>
</article>
</div>
</div>
</section>
<section className="py-20 bg-[#f5f7fa]">
<div className="max-w-7xl mx-auto px-5">
<p className="section-label">Our work</p>
<div className="grid md:grid-cols-3 gap-7 mt-6">
<div>
<img className="h-56 w-full object-cover" src="https://i0.wp.com/rcu.lk/wp-content/uploads/2026/08/1-scaled.jpg?fit=1920%2C2560&ssl=1" alt="RCU infrastructure development" />
<h3 className="text-xl mt-4">Infrastructure development</h3>
</div>
<div>
<img className="h-56 w-full object-cover" src="https://i0.wp.com/rcu.lk/wp-content/uploads/2026/07/750553758_1039009195171225_9160568041687835644_n.jpg?fit=851%2C1363&ssl=1" alt="RCU service-based project" />
<h3 className="text-xl mt-4">Service-based projects</h3>
</div>
<div>
<img className="h-56 w-full object-cover" src="https://i0.wp.com/rcu.lk/wp-content/uploads/2026/06/6a3a03bd-4fb8-4cb5-9702-f9b115fc8c18.jpeg?fit=1280%2C853&ssl=1" alt="RCU social service" />
<h3 className="text-xl mt-4">Social service</h3>
</div>
</div>
</div>
</section>
</main>
  );
}


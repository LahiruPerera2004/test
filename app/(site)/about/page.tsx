import Link from 'next/link';
import { aboutSections } from '../../../lib/about-navigation';
import Reveal from '../../../components/Reveal';
import ActionIcon from '../../../components/ActionIcon';
import PageHeroBackground from '../../../components/PageHeroBackground';

// Public website route.

export default function AboutContent() {
  return (
    <main>
<section className="page-hero py-24 text-white md:py-32">
<PageHeroBackground />
<div className="max-w-7xl mx-auto px-5">
<p className="section-label text-[#e5c24a]">The official alumni association</p>
<h1 className="text-5xl md:text-6xl mt-3">History &amp; Structure</h1>
</div>
</section>
<section className="py-20">
<div className="max-w-5xl mx-auto px-5 text-center">
<p className="section-label">Our history</p>
<h2 className="text-4xl md:text-5xl mt-3">A legacy of devotion to Mother Royal.</h2>
<p className="max-w-3xl mx-auto text-slate-600 leading-8 mt-7">The RCU has played its part in making Royal College what it is today. Playing the roles of past pupil, guardian, parent, friend and sibling, the Union has nurtured the College to become the country’s premier institution in primary and secondary education.</p>
</div>
</section>
<section className="bg-[#f5f7fa] py-20">
<div className="max-w-7xl mx-auto px-5 grid md:grid-cols-3 gap-7">
<Reveal className="rounded-[var(--radius-card)] bg-white p-8" repeat>
<p className="text-[#e5b634] text-3xl">01</p>
<h3 className="text-2xl mt-5">Principal</h3>
<p className="mt-4 leading-7 text-slate-600">The Principal of Royal College serves as the ex officio President of the Union.</p>
</Reveal>
<Reveal className="rounded-[var(--radius-card)] bg-white p-8" delay={0.12} repeat>
<p className="text-[#e5b634] text-3xl">02</p>
<h3 className="text-2xl mt-5">Council</h3>
<p className="mt-4 leading-7 text-slate-600">Nine main office bearers are elected at the AGM and the Council comprises 288 members.</p>
</Reveal>
<Reveal className="rounded-[var(--radius-card)] bg-white p-8" delay={0.24} repeat>
<p className="text-[#e5b634] text-3xl">03</p>
<h3 className="text-2xl mt-5">Trust &amp; Finance</h3>
<p className="mt-4 leading-7 text-slate-600">The RCU Trust and Finance Committee administer funds and endowments responsibly.</p>
</Reveal>
</div>
</section>
<section className="py-20">
<div className="max-w-7xl mx-auto px-5 grid lg:grid-cols-2 gap-16">
<div>
<p className="section-label">How we serve</p>
<h2 className="text-4xl mt-3">The RCU in action.</h2>
<div className="mt-9 space-y-7">
<div className="timeline-item pl-7">
<h3 className="text-xl">Student welfare</h3>
<p className="mt-2 text-slate-600 leading-7">The Union and its affiliates fund co-curricular, extra-curricular, sports, skills development, scholarships and student welfare.</p>
</div>
<div className="timeline-item pl-7">
<h3 className="text-xl">Infrastructure</h3>
<p className="mt-2 text-slate-600 leading-7">The RCU has built and donated the RC Sports Complex, swimming pool, new hostel, Skills Development Centre and JRJ Pavilion.</p>
</div>
<div className="timeline-item pl-7">
<h3 className="text-xl">Loyalty Pledge</h3>
<p className="mt-2 text-slate-600 leading-7">The Loyalty Pledge supports academically, aesthetically and athletically capable students through voluntary alumni donations.</p>
</div>
</div>
</div>
<img className="w-full h-[500px] object-cover" src="https://i0.wp.com/rcu.lk/wp-content/uploads/2026/07/750553758_1039009195171225_9160568041687835644_n.jpg?fit=851%2C1363&ssl=1" alt="Royal College Union leadership" />
</div>
</section>
<section className="bg-[#f5f7fa] py-20">
<div className="max-w-7xl mx-auto px-5">
<div className="max-w-2xl">
<p className="section-label">Explore the Union</p>
<h2 className="text-4xl mt-3">Our people, purpose and governance.</h2>
<p className="mt-4 leading-7 text-slate-600">Learn more about the RCU, its Council and the people who help guide its work.</p>
</div>
<div className="mt-10 grid md:grid-cols-2 gap-6">
{aboutSections.map((section) => <div key={section.label} className="bg-white p-7 border border-slate-100">
<h3 className="text-2xl text-[#062e67]">{section.label}</h3>
<div className="mt-5 grid sm:grid-cols-2 gap-3">
{section.links.map((item) => <Link key={item.href} href={item.href} target={item.external ? '_blank' : undefined} rel={item.external ? 'noreferrer' : undefined} className="about-section-link group flex items-center justify-between border border-slate-200 px-4 py-3 text-sm font-bold text-[#062e67] hover:border-[#e5b634] hover:bg-[#fffaf0]">{item.label}<ActionIcon name={item.external ? 'external-link' : 'arrow-right'} className="text-[#b58b18]" /></Link>)}
</div>
</div>)}
</div>
</div>
</section>
<section className="bg-[#062e67] text-white py-16">
<div className="max-w-5xl mx-auto px-5 text-center">
<p className="section-label text-[#e5c24a]">Join the Union</p>
<h2 className="text-4xl mt-3">Be part of the RCU legacy.</h2>
<Link className="btn-primary mt-7" href="/member">Join the RCU <ActionIcon name="arrow-right" /></Link>
</div>
</section>
</main>
  );
}


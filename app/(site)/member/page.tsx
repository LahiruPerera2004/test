import Link from 'next/link';
import type { CSSProperties } from 'react';
import MemberPortalRuntime from '../../../components/MemberPortalRuntime';

export default function MemberContent() {
  return (
    <main>
<section className="page-hero py-24 text-white" style={{ '--hero': "url('https://i0.wp.com/rcu.lk/wp-content/uploads/2026/08/1-scaled.jpg?fit=1920%2C2560&ssl=1')" } as CSSProperties}>
<div className="max-w-7xl mx-auto px-5">
<p className="section-label text-[#efd77f]">Royal College Union</p>
<h1 className="text-5xl md:text-6xl mt-3">Join the RCU</h1>
<p className="max-w-xl text-lg text-slate-200 mt-5">Join the Official Alumni Association of the past pupils of Royal College.</p>
</div>
</section>
<section className="py-20 bg-[#f5f7fa]">
<div className="max-w-5xl mx-auto px-5" data-member-shell>
<div className="member-shell grid lg:grid-cols-[.78fr_1.22fr]">
<aside className="bg-[#062e67] text-white p-8 md:p-12">
<p className="section-label text-[#efd77f]">Members first</p>
<h2 className="text-4xl mt-3">Membership for Royalists.</h2>
<p className="text-slate-200 leading-7 mt-5">Stay connected with the RCU, discover events and support the College through the official alumni association.</p>
<div className="mt-10 space-y-4 text-sm text-slate-200">
<p>✓ Royal College Union membership</p>
<p>✓ RCU events and updates</p>
<p>✓ Support for Mother Royal</p>
</div>
</aside>
<div className="p-7 md:p-12">
<div data-auth-panel>
<div className="flex border-b border-slate-200" role="tablist" aria-label="Member access">
<button className="auth-tab" data-auth-tab="login" role="tab" type="button">Sign in</button>
<button className="auth-tab" data-auth-tab="register" role="tab" type="button">Register</button>
</div>
<p data-member-response className="mt-5 text-sm font-bold text-red-600" aria-live="polite">
</p>
<form data-auth-form="login" data-login-form className="mt-7">
<h2 className="text-3xl">Existing RCU member</h2>
<label className="block text-sm font-bold mt-6">Email address<input name="email" required type="email" autoComplete="email" className="mt-2 w-full p-3 border border-slate-300 font-normal" />
</label>
<label className="block text-sm font-bold mt-5">Password<input name="password" required type="password" autoComplete="current-password" minLength={8} className="mt-2 w-full p-3 border border-slate-300 font-normal" />
</label>
<button className="btn-primary mt-7" type="submit">Sign in <span>→</span>
</button>
</form>
<form data-auth-form="register" data-register-form className="hidden mt-7">
<h2 className="text-3xl">Join the RCU</h2>
<div className="grid md:grid-cols-2 gap-5 mt-6">
<label className="text-sm font-bold">Full name<input name="name" required autoComplete="name" className="mt-2 w-full p-3 border border-slate-300 font-normal" />
</label>
<label className="text-sm font-bold">School leaving year<input name="batch" inputMode="numeric" className="mt-2 w-full p-3 border border-slate-300 font-normal" />
</label>
</div>
<label className="block text-sm font-bold mt-5">Email address<input name="email" required type="email" autoComplete="email" className="mt-2 w-full p-3 border border-slate-300 font-normal" />
</label>
<label className="block text-sm font-bold mt-5">Password<input name="password" required type="password" autoComplete="new-password" minLength={8} className="mt-2 w-full p-3 border border-slate-300 font-normal" />
<span className="block text-xs text-slate-500 mt-2">Use at least eight characters.</span>
</label>
<button className="btn-primary mt-7" type="submit">Create account <span>→</span>
</button>
</form>
</div>
<section data-member-dashboard className="hidden" aria-label="Member account">
<div className="flex items-center gap-5">
<div className="member-avatar" data-member-initials>
</div>
<div>
<p className="section-label">Active member account</p>
<h2 className="text-3xl mt-1" data-member-name>
</h2>
</div>
</div>
<div className="grid sm:grid-cols-2 gap-5 mt-8">
<div className="bg-[#f5f7fa] p-5 rounded-xl">
<p className="section-label">Email</p>
<p className="mt-2 font-bold" data-member-email>
</p>
</div>
<div className="bg-[#f5f7fa] p-5 rounded-xl">
<p className="section-label">Batch</p>
<p className="mt-2 font-bold" data-member-batch>
</p>
</div>
</div>
<div className="flex flex-wrap gap-3 mt-8">
<Link className="btn-primary" href="/news">Read news <span>→</span>
</Link>
<Link className="btn-primary" href="/services">Royalty Plus Offers <span>→</span>
</Link>
<button data-member-logout className="btn-outline !text-[#062e67] !border-slate-300" type="button">Sign out</button>
</div>
</section>
</div>
</div>
<p className="text-xs text-slate-500 text-center mt-5">Prototype account data is stored only in this browser. Production deployment requires secure server-side authentication.</p>
</div>
</section>
<MemberPortalRuntime />
</main>
  );
}


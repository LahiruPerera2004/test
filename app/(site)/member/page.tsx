import type { CSSProperties } from 'react';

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
        <div className="max-w-5xl mx-auto px-5">
          <div className="member-shell grid lg:grid-cols-[.78fr_1.22fr]">
            <aside className="bg-[#062e67] text-white p-8 md:p-12">
              <p className="section-label text-[#efd77f]">Members first</p>
              <h2 className="text-4xl mt-3">Membership for Royalists.</h2>
              <p className="text-slate-200 leading-7 mt-5">Stay connected with the RCU, discover events and support the College through the official alumni association.</p>
              <div className="mt-10 space-y-4 text-sm text-slate-200">
                <p>Royal College Union membership</p>
                <p>RCU events and updates</p>
                <p>Support for Mother Royal</p>
              </div>
            </aside>
            <div className="p-7 md:p-12">
              <p className="section-label">Membership enquiries</p>
              <h2 className="text-3xl mt-3">Apply through the RCU Office</h2>
              <p className="mt-5 leading-7 text-slate-600">Membership applications are handled directly by the RCU Office. This site does not collect passwords or create browser-only member accounts.</p>
              <a className="btn-primary mt-7" href="mailto:rcu@rcu.lk?subject=RCU%20membership%20enquiry">Contact the RCU Office <span>→</span></a>
              <p className="mt-5 text-sm text-slate-500">For membership assistance, email rcu@rcu.lk or call (011) 768 0700.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

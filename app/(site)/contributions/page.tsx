import { getContribution } from '../../../lib/content';

export const metadata = { title: 'Contributions | Royal College Union', description: 'Support Royal College through the Royal College Union.' };
export const dynamic = 'force-dynamic';

export default async function ContributionsPage() {
  const contribution = await getContribution();
  const content = contribution || { title: 'Contributions', introduction: 'To discuss ways of supporting Royal College, please contact the Royal College Union office.', contactEmail: 'rcu@rcu.lk', contactTelephone: '(011) 768 0700' };
  return <main><section className="page-hero py-24 text-white md:py-32"><div className="mx-auto max-w-4xl px-5"><p className="section-label text-[#efd77f]">Support Royal College</p><h1 className="mt-3 text-5xl md:text-6xl">{content.title}</h1><p className="mt-5 text-lg leading-8 text-slate-200">{content.introduction}</p></div></section><section className="py-16"><div className="mx-auto max-w-3xl px-5"><div className="rounded-2xl border border-slate-200 bg-white p-8"><h2 className="text-2xl text-[#062e67]">Talk to the RCU Office</h2><p className="mt-4 leading-7 text-slate-600">Online donation payments are not processed on this website. The RCU team can explain the available contribution options.</p><div className="mt-6 flex flex-wrap gap-4"><a className="btn-primary" href={`mailto:${content.contactEmail}`}>Email the RCU Office</a><a className="btn-primary" href={`tel:${content.contactTelephone.replace(/\s/g, '')}`}>Call {content.contactTelephone}</a></div></div></div></section></main>;
}

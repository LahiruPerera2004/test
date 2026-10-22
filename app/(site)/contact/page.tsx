import FormResponder from '../../../components/FormResponder';
import ContactDirectory from '../../../components/ContactDirectory';
import { getContactDetails, getContribution } from '../../../lib/content';
import ActionIcon from '../../../components/ActionIcon';
import PageHeroBackground from '../../../components/PageHeroBackground';

export const dynamic = 'force-dynamic';

export default async function ContactContent() {
  const [contactDetails, contribution] = await Promise.all([getContactDetails(), getContribution()]);

  if (!contactDetails) {
    return <main><section className="page-hero py-24 text-white md:py-32"><PageHeroBackground /><div className="max-w-7xl mx-auto px-5"><p className="section-label text-[#e5c24a]">Get in touch</p><h1 className="text-5xl md:text-6xl">Contact information unavailable</h1></div></section></main>;
  }

  const visibleContacts = contactDetails.contacts.filter((contact) => contact.visibility === 'show');
  const primaryContactIndex = visibleContacts.findIndex((contact) => /rcu\s+office|general\s+enquir/i.test(contact.title));
  const openContactIndex = primaryContactIndex >= 0 ? primaryContactIndex : 0;

  return (
    <main>
<section className="page-hero py-24 text-white md:py-32">
<PageHeroBackground />
<div className="max-w-7xl mx-auto px-5">
<p className="section-label text-[#e5c24a]">Get in touch</p>
<h1 className="text-5xl md:text-6xl mt-3">Contact Us</h1>
</div>
</section>
<section className="py-20">
<div className="max-w-6xl mx-auto px-5 grid lg:grid-cols-[.8fr_1.2fr] gap-16">
<div>
<p className="section-label">Get in touch</p>
<h2 className="text-4xl mt-3">Royal College Union</h2>
<p className="text-slate-600 leading-8 mt-5">Please do not hesitate to reach out if you have questions, concerns or ideas for how we can work together to create a better community.</p>
<div className="mt-8 text-sm">
{contactDetails.address && <div><p className="font-bold text-[#062e67]">Address</p><p className="text-slate-600 mt-1 whitespace-pre-line">{contactDetails.address}</p></div>}
</div>
{visibleContacts.length > 0 && <ContactDirectory contacts={visibleContacts} initialOpenIndex={openContactIndex} />}
</div>
<form data-newsletter className="self-start bg-[#f5f7fa] p-7 md:p-10">
<h3 className="text-3xl">Send a message</h3>
<div className="grid md:grid-cols-2 gap-5 mt-7">
<label className="text-sm font-bold">Name<input name="name" required className="mt-2 w-full p-3 border border-slate-300 font-normal" type="text" />
</label>
<label className="text-sm font-bold">Telephone<input name="telephone" required className="mt-2 w-full p-3 border border-slate-300 font-normal" type="text" />
</label>
</div>
<label className="block text-sm font-bold mt-5">Email address<input name="email" required className="mt-2 w-full p-3 border border-slate-300 font-normal" type="email" />
</label>
<label className="block text-sm font-bold mt-5">Department<select name="department" className="mt-2 w-full p-3 border border-slate-300 font-normal">
{contactDetails.enquiryDepartments.map((department) => <option key={department}>{department}</option>)}
</select>
</label>
<label className="block text-sm font-bold mt-5">Message<textarea name="message" required className="mt-2 w-full p-3 border border-slate-300 font-normal" rows={4}>
</textarea>
</label>
<label className="sr-only">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
<button className="btn-primary mt-6" type="submit">Send Enquiry <ActionIcon name="arrow-right" className="h-4 w-4" /></button>
<p data-form-response aria-live="polite" className="text-sm font-bold text-[#062e67] mt-4">
</p>
</form>
</div>
</section>
{contribution && <section className="bg-[#f5f7fa] py-20">
<div className="max-w-6xl mx-auto px-5 grid gap-10 lg:grid-cols-[1fr_.9fr] lg:items-center">
<div>
<h2 className="text-4xl text-[#062e67]">{contribution.title}</h2>
<p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">{contribution.introduction}</p>
</div>
<div className="border border-slate-200 bg-white p-8">
<h3 className="text-2xl text-[#062e67]">Talk to the RCU Office</h3>
<p className="mt-4 leading-7 text-slate-600">Online donation payments are not processed on this website. The RCU team can explain the available contribution options.</p>
<div className="mt-6 flex flex-wrap gap-4"><a className="btn-primary" href={`mailto:${contribution.contactEmail}`}>Email the RCU Office</a><a className="btn-primary" href={`tel:${contribution.contactTelephone.replace(/\s/g, '')}`}>Call {contribution.contactTelephone}</a></div>
</div>
</div>
</section>}
<FormResponder />
</main>
  );
}


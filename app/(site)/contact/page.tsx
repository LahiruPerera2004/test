import FormResponder from '../../../components/FormResponder';

export default function ContactContent() {
  return (
    <main>
<section className="page-hero py-24 text-white md:py-32">
<div className="max-w-7xl mx-auto px-5">
<p className="section-label text-[#efd77f]">Get in touch</p>
<h1 className="text-5xl md:text-6xl mt-3">Contact Us</h1>
<p className="max-w-xl text-lg text-slate-200 mt-5">We would love to hear from you.</p>
</div>
</section>
<section className="py-20">
<div className="max-w-6xl mx-auto px-5 grid lg:grid-cols-[.8fr_1.2fr] gap-16">
<div>
<p className="section-label">Get in touch</p>
<h2 className="text-4xl mt-3">Royal College Union</h2>
<p className="text-slate-600 leading-8 mt-5">Please do not hesitate to reach out if you have questions, concerns or ideas for how we can work together to create a better community.</p>
<div className="mt-8 space-y-5 text-sm">
<div>
<p className="font-bold text-[#062e67]">RCU Office</p>
<p className="text-slate-600 mt-1">Royal College Union, Rajakeeya Mawatha, Colombo – 00700</p>
</div>
<div>
<p className="font-bold text-[#062e67]">Telephone &amp; email</p>
<a className="text-slate-600 mt-1 inline-block hover:text-[#062e67]" href="mailto:rcu@rcu.lk">(011) 768 0700 · rcu@rcu.lk</a>
</div>
<div>
<p className="font-bold text-[#062e67]">RCU Office | Administration Manager</p>
<p className="text-slate-600 mt-1">Ms. Anuradha Premachandra · (011) 768 0702 · rcu@rcu.lk</p>
</div>
<div>
<p className="font-bold text-[#062e67]">RCU Office</p>
<p className="text-slate-600 mt-1">Ms. Jayani Kaushalya · (011) 768 0700 · rcu@rcu.lk</p>
</div>
<div>
<p className="font-bold text-[#062e67]">Financial Controller</p>
<p className="text-slate-600 mt-1">Ms. Dilanthi Renuka · (011) 768 0701 · fc@rcu.lk</p>
</div>
<div>
<p className="font-bold text-[#062e67]">RCU LPMC</p>
<p className="text-slate-600 mt-1">(011) 432 7070 · lpmc@rcu.lk</p>
</div>
<div>
<p className="font-bold text-[#062e67]">RCU EDEX Secretariat | Sales and Administration Manager</p>
<p className="text-slate-600 mt-1">Mr. Chandani Peiris · (011) 552 1497 / (011) 268 3100 · sales@edex.lk</p>
</div>
<div>
<p className="font-bold text-[#062e67]">RCU Skills Centre | Manager</p>
<p className="text-slate-600 mt-1">Mr. Harshana Adikari · (011) 450 3887 / 0773 609135 · scmanager@rcu.lk</p>
</div>
<div>
<p className="font-bold text-[#062e67]">RCU Skills Centre | Assistant Manager</p>
<p className="text-slate-600 mt-1">Ms. Shanthi Lokubalasuriya · 077 869 4333 · amedu@rcu.lk</p>
</div>
<div>
<p className="font-bold text-[#062e67]">Royal MAS Arena | Manager</p>
<p className="text-slate-600 mt-1">Mr. Susantha Sirisena · 071 321 5268 / 077 742 1590 / 071 374 0425 · admn.rcma@gmail.com</p>
</div>
<div>
<p className="font-bold text-[#062e67]">Blue N Gold Merchandise Shop | Manager</p>
<p className="text-slate-600 mt-1">Mr. Jeffry De Silva · (011) 268 3506 · merchandise@rcu.lk</p>
</div>
</div>
</div>
<form data-newsletter className="bg-[#f5f7fa] p-7 md:p-10">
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
<option>RCU Office</option>
<option>Financial Controller</option>
<option>RCU LPMC</option>
<option>RCU Skills Centre</option>
</select>
</label>
<label className="block text-sm font-bold mt-5">Message<textarea name="message" required className="mt-2 w-full p-3 border border-slate-300 font-normal" rows={4}>
</textarea>
</label>
<label className="sr-only">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
<button className="btn-primary mt-6" type="submit">Send enquiry →</button>
<p data-form-response aria-live="polite" className="text-sm font-bold text-[#062e67] mt-4">
</p>
</form>
</div>
</section>
<FormResponder />
</main>
  );
}


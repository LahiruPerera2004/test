import Image from 'next/image';
import { AboutInformationPage } from '../../../../components/AboutInformationPage';

export default function HistoryPage() {
  return <AboutInformationPage
    eyebrow="Royal College Union"
    title="History"
  >
    <div className="flow-root text-[1.02rem] leading-8 text-slate-600">
      <figure className="mb-6 w-full overflow-hidden rounded-[var(--radius-card)] border border-slate-200 bg-slate-100 shadow-sm sm:float-left sm:mr-7 sm:mb-5 sm:w-[260px] lg:w-[300px]">
        <Image
          src="https://i0.wp.com/rcu.lk/wp-content/uploads/2024/03/4.png?resize=1024%2C640&ssl=1"
          alt="Royal College school building"
          width={1024}
          height={640}
          className="h-auto w-full object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 260px, 300px"
        />
      </figure>
      <h2 className="mb-5 text-xl font-extrabold leading-8 text-[#062e67] md:text-2xl">The Royal College Union (RCU) is the Official Alumni Association of the past pupils of Royal College and was established in 1891.</h2>
      <p className="mb-5">The Union played its part in no small measure to make Royal College what it is today. Playing the multiple roles of past pupil, guardian, parent, friend and sibling, the RCU since its inception, has been nurturing Royal College to become the country’s premier institution in the primary and secondary education system. The dedication, devotion and commitment of the alumni abundantly reflect their love, affection and heart for ‘Mother Royal’.</p>
      <p>They consider it an opportunity to “repay” the debt they owe to their school, for making them what they are today. The Royal College Union, affectionately and commonly known as the RCU, perhaps stands distinguished among others, in the enormity of its contribution to the school, and strives to be exemplary amongst past pupil fraternities.</p>
    </div>
  </AboutInformationPage>;
}

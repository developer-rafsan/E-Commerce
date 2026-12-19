import Link from "next/link";

export type PolicySection = { title: string; body: string };

export function StorePolicy({ title, intro, sections }: { title: string; intro: string; sections: PolicySection[] }) {
  return <main className="mx-auto min-h-[60vh] max-w-4xl px-4 py-10 sm:px-6 sm:py-16">
    <p className="text-sm font-bold text-[#167A3C]">SUMU SHOP · খসড়া নীতি</p>
    <h1 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">{title}</h1>
    <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="note">এই নীতির কাঠামো তৈরি করা হয়েছে। প্রকাশের আগে দোকানের মালিককে চূড়ান্ত শর্ত, যোগাযোগের তথ্য এবং প্রযোজ্য আইন অনুযায়ী বিষয়বস্তু যাচাই ও অনুমোদন করতে হবে।</p>
    <p className="mt-6 leading-7 text-gray-700">{intro}</p>
    <div className="mt-8 space-y-5">{sections.map(section => <section key={section.title} className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
      <h2 className="text-lg font-bold text-gray-900">{section.title}</h2>
      <p className="mt-2 whitespace-pre-line text-sm leading-7 text-gray-600">{section.body}</p>
    </section>)}</div>
    <Link href="/" className="mt-8 inline-flex min-h-11 items-center rounded-lg bg-[#167A3C] px-5 font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#167A3C]">হোমে ফিরুন</Link>
  </main>;
}

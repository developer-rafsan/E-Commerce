import Link from "next/link";
export function SectionHeading({title,subtitle,href}:{title:string;subtitle:string;href?:string}){return <div className="mb-6 flex items-end justify-between gap-4" data-component="section-heading"><div><h2 className="text-2xl font-extrabold text-[#167A3C]">{title}</h2><p className="mt-1 text-sm text-gray-500">{subtitle}</p></div>{href&&<Link href={href} className="shrink-0 text-sm font-bold text-[#167A3C] hover:underline">সব দেখুন →</Link>}</div>}


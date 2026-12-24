import Image from "next/image";
import Link from "next/link";

import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";

import { ProductBrand } from "@/components/products/product-brand";

export const metadata: Metadata = {
  title: { absolute: "IllumWorld | A career city you can walk around" },
  description: "Create your character, explore the city and try jobs in IllumWorld. Walk into a workplace, take an in-game role and earn an IlluminatED completion certificate.",
  alternates: { canonical: "/world" },
};

const THINGS = [
  { title: "Make a character", text: "Choose your look and head into the city as yourself.", src: "/landing/city-characters.webp", alt: "IllumWorld characters with different hair, outfits and glasses" },
  { title: "Get to know the place", text: "Streets, homes, a university and workplaces, with residents to meet on the way.", src: "/landing/city-evening.webp", alt: "A character on a London street at night in IllumWorld" },
  { title: "Walk into work", text: "Find a workplace, take an in-game role and make the decisions that come with it.", src: "/landing/city-hospital.webp", alt: "A character at the reception desk of the hospital in IllumWorld" },
];

export default function IllumWorldHome() {
  return <div className="site-page">
    <section className="site-wrap grid items-center gap-10 pt-10 pb-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-14 lg:pt-14 lg:pb-24">
      <div>
        <ProductBrand product="world" className="text-xl sm:text-2xl [&_svg]:size-14" />
        <h1 className="site-h1 mt-6">Walk around your future</h1>
        <p className="site-lead mt-6">IllumWorld is a 3D city where the buildings are careers. Create a character, explore, and step into a job when one catches your eye.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/games/world?map=city" className="site-btn site-btn-primary">Play IllumWorld <ArrowRight className="size-4" aria-hidden /></Link>
          <Link href="/world/contracts" className="site-btn">See the jobs</Link>
        </div>
      </div>
      <figure><Image src="/landing/city-square.webp" alt="A character and computer-controlled residents in IllumWorld’s town hall and fountain square" width={1152} height={648} priority sizes="(min-width:1024px) 55vw, 95vw" className="site-object aspect-[16/11] w-full object-cover" /><figcaption className="site-soft mt-4 text-sm">Captured inside the game.</figcaption></figure>
    </section>

    <section className="site-wrap" aria-labelledby="things-title">
      <h2 id="things-title" className="site-h2">Things to do in the city</h2>
      <ul className="mt-9 grid gap-x-8 gap-y-12 md:grid-cols-6">{THINGS.map((t, i) => <li key={t.title} className={i === 0 ? "site-settle md:col-span-6 lg:grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end lg:gap-8" : "site-settle md:col-span-3"}>
        <Image src={t.src} alt={t.alt} width={1200} height={675} sizes={i === 0 ? "(min-width:1024px) 60vw, 95vw" : "(min-width:768px) 48vw, 95vw"} className="aspect-video w-full rounded-[1.125rem] object-cover" />
        <div className="mt-4"><h3 className="site-display text-2xl font-bold">{t.title}</h3><p className="site-soft mt-1.5 max-w-md text-lg leading-relaxed">{t.text}</p></div>
      </li>)}</ul>
    </section>

    <section className="mt-16 bg-[#1d1a4a] text-white lg:mt-24 dark:bg-[#121036]" aria-labelledby="contracts-title">
      <div className="site-wrap grid gap-10 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-20 lg:py-20">
        <div><h2 id="contracts-title" className="site-h2">Take a contract, finish three shifts</h2><Link href="/world/contracts" className="site-btn mt-7 !border-white !bg-white !text-[#1d1a4a] ![--site-shadow:#8b83f0]">Choose an in-game role</Link></div>
        <ol>{[["Learn", "Read the role brief and pick up one useful skill."], ["Decide", "Deal with a problem and see whether your answer holds up."], ["Hand over", "Explain your work, pass the checks and download your certificate."]].map(([t, d], i) => <li key={t} className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-4 border-t-2 border-white/25 py-5 first:border-t-0 first:pt-0"><span aria-hidden className="site-display text-3xl leading-none text-[#ffd23f]">{i + 1}</span><div><h3 className="site-h3">{t}</h3><p className="mt-1 leading-relaxed text-white/85">{d}</p></div></li>)}</ol>
      </div>
    </section>

    <section className="site-wrap grid gap-x-14 gap-y-10 pt-16 md:grid-cols-2 lg:pt-20" aria-label="More ways to use IllumWorld">
      <div className="border-t-2 border-[var(--site-rule)] pt-5"><h2 className="text-3xl">In a hurry?</h2><p className="mt-2 max-w-md text-lg leading-relaxed">Live simulations open in your browser without the 3D city.</p><Link href="/world/contracts" className="site-link mt-1">Browse live simulations</Link></div>
      <div className="border-t-2 border-[var(--site-rule)] pt-5"><h2 className="text-3xl">Bringing a class?</h2><p className="mt-2 max-w-md text-lg leading-relaxed">Plan a guided session around one role, one decision and a discussion.</p><Link href="/world/pilot" className="site-link mt-1">Plan a pilot lesson</Link></div>
      <p className="site-soft max-w-3xl text-sm leading-6 md:col-span-2">IllumWorld is a game with fictional educational activities and computer-controlled residents. In-game certificates record learning activity. They are not employment, a company placement or regulated qualifications.</p>
    </section>
  </div>;
}

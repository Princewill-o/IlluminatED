"use client";

import { useEffect, useState } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { AccountButton } from "@/components/account/account-button";
import { Logo } from "@/components/brand";
import { ProductBrand } from "@/components/products/product-brand";
import { ProductSwitcher } from "@/components/products/product-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { Navbar1, type Navbar1Group } from "@/components/ui/navbar-1";
import { PRODUCTS, productForHost, productForPath, umbrellaHref, type ProductId } from "@/lib/learning/products";
import { LEGAL_LINKS } from "@/lib/site";
import { useSignedIn } from "@/lib/use-signed-in";

const WORLD: Navbar1Group = { label: "IllumWorld", items: [
  { title: "Enter IllumWorld", href: "/games/world?map=city", description: "Create your character and explore the city" },
  { title: "Career pathways", href: "/pathways", description: "8-week programmes with lessons, projects and a certificate" },
  { title: "Virtual work experience", href: "/world/contracts", description: "Live simulations and short workplace scenarios" },
  { title: "Industry districts", href: "/#districts", description: "Technology, finance, healthcare, law and more" },
  { title: "Certificates", href: "/world/contracts#certificates", description: "Keep a record of the simulations you complete" },
  { title: "My Work", href: "/world/my-work", description: "Projects, feedback and certificates" },
] };
const CAREERS: Navbar1Group = { label: "Careers", items: [
  { title: "Explore careers", href: "/careers", description: "Careers, apprenticeships and T Levels" },
  { title: "Jobs & routes", href: "/jobs", description: "Work and university routes matched to your interests" },
  { title: "Employers", href: "/companies", description: "Browse companies and their workplaces" },
  { title: "Your next steps", href: "/next-steps", description: "Plan what comes after school or college" },
  { title: "Ask Tiggy", href: "/tiggy", description: "Your AI guide for questions along the way" },
] };
const SCHOOLS: Navbar1Group = { label: "Schools", items: [
  { title: "For schools & universities", href: "/schools", description: "Career education, pilots and support" },
  { title: "Request a demo", href: "/book", description: "See IllumWorld with your team" },
  { title: "School dashboard", href: "/school", description: "Classes, assignments and feedback" },
  { title: "Careers dashboard", href: "/school/careers", description: "Participation, skills and exportable reports" },
  { title: "Pilot lesson", href: "/world/pilot", description: "Plan a guided session inside the world" },
] };
const EMPLOYERS: Navbar1Group = { label: "Employers", items: [
  { title: "For employers", href: "/employers", description: "Reach future talent inside IllumWorld" },
  { title: "Join as an employer", href: "/employers/join", description: "Verify with your work email" },
  { title: "Employer office", href: "/employers/office", description: "Your virtual office, advice and office hours" },
] };
const HELP: Navbar1Group = { label: "Help", items: [
  { title: "Questions & answers", href: "/faq", description: "Accounts and getting started" },
  { title: "Plans & pricing", href: "/pricing", description: "Explore account and school options" },
  { title: "About IlluminatED", href: "/about", description: "Our story and what we are building" },
  { title: "Contact", href: "/contact", description: "Ask for help or report a problem" },
  { title: "Safeguarding", href: "/safeguarding", description: "Safety, privacy and responsible learning" },
  { title: "Accessibility", href: "/accessibility", description: "Help using the platform" },
] };
const TOPIC_LINKS: Record<Exclude<ProductId,"world">, Navbar1Group["items"]> = {
  maths: [
    {title:"Years 7–11 maths",href:"/maths",description:"Choose your year group and find topic support"},
    {title:"Percentages",href:"/maths/percentages",description:"Percentages, multipliers and change"},
    {title:"Ratio & proportion",href:"/maths/ratio-proportion",description:"Share quantities and scale recipes"},
    {title:"Profit & financial maths",href:"/maths/profit-financial-maths",description:"Revenue, costs and everyday budgets"},
    {title:"Solo Maths Race",href:"/maths/percentages#practice",description:"Race your best, with accuracy first"},
  ],
  science: [
    {title:"Years 7–11 science",href:"/science",description:"Biology, chemistry, physics and working scientifically"},
    {title:"Cells & microscopy",href:"/science/cells-microscopy",description:"Cell structures and magnification"},
    {title:"Particles & materials",href:"/science/particles-materials",description:"States of matter and fair comparisons"},
    {title:"Electricity & circuits",href:"/science/electricity-circuits",description:"Current, resistance and circuit rules"},
    {title:"Inspection evidence",href:"/science/inspection-evidence",description:"Observations, uncertainty and conclusions"},
  ],
  english: [
    {title:"Language & Literature",href:"/english",description:"Years 7–11 reading, literature and writing support"},
    {title:"Reading & evidence",href:"/english/reading-evidence",description:"Build an interpretation from the text"},
    {title:"Language analysis",href:"/english/language-analysis",description:"Explain the writer's choices"},
    {title:"Writing for an audience",href:"/english/writing-audience",description:"Draft, compare and revise"},
  ],
};

function useUmbrellaHref() {
  const [hub, setHub] = useState("/");
  useEffect(() => { setHub(umbrellaHref(window.location.hostname)); }, []);
  return hub;
}

export function LearningHeader({ initialProduct }: { initialProduct?: ProductId }) {
  const path = usePathname();
  const signedIn = useSignedIn();
  const hub = useUmbrellaHref();
  const [hostProduct, setHostProduct] = useState(initialProduct);
  useEffect(() => { setHostProduct(productForHost(window.location.host)?.id); }, []);
  const product = productForPath(path) ?? (path === "/" ? PRODUCTS.find(p => p.id === hostProduct) : undefined);
  const subject = product && product.id !== "world" ? product : null;
  const groups: Navbar1Group[] = [
    ...(subject ? [{label:subject.name,items:TOPIC_LINKS[subject.id]}] : [WORLD]),
    CAREERS,SCHOOLS,EMPLOYERS,HELP,
  ];
  return <Navbar1
    logoHref={product?.path ?? hub}
    logoLabel={product ? `${product.name} home` : "IlluminatED home"}
    logo={product ? <><span className="hidden min-[480px]:inline-flex"><ProductBrand product={product.id} /></span><span className="min-[480px]:hidden"><ProductBrand product={product.id} compact /></span></> : <Logo wordmarkClassName="max-[480px]:hidden" />}
    groups={groups}
    actions={<>{subject && <div className="hidden md:block"><ProductSwitcher initialProduct={subject.id} compact align="right" /></div>}<ThemeToggle className="size-11 rounded-full" /></>}
    cta={signedIn === false ? <div className="flex items-center gap-2"><Link prefetch={false} href="/sign-in" className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold hover:bg-muted">Log in</Link><Link prefetch={false} href="/sign-in?mode=sign-up" className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Sign up free</Link></div> : <AccountButton className="min-h-11 rounded-full px-4" />}
    mobileCta={<div className="space-y-4"><Link href="/dashboard" className="flex min-h-11 items-center justify-center rounded-full border font-semibold">My dashboard</Link><AccountButton className="min-h-12 w-full justify-center rounded-full text-base" /></div>}
  />;
}

const FOOTER_GROUPS = [
  {label:"IllumWorld",items:[{href:"/games/world?map=city",title:"Enter IllumWorld"},{href:"/pathways",title:"Career pathways"},{href:"/world/contracts",title:"Virtual work experience"},{href:"/#districts",title:"Industry districts"},{href:"/world/my-work",title:"My Work & certificates"},{href:"/verify",title:"Verify a certificate"},{href:"/dashboard",title:"My dashboard"}]},
  {label:"Careers",items:[{href:"/careers",title:"Explore careers"},{href:"/jobs",title:"Jobs & routes"},{href:"/companies",title:"Employers"},{href:"/next-steps",title:"Your next steps"},{href:"/tiggy",title:"Ask Tiggy"}]},
  {label:"Organisations",items:[{href:"/schools",title:"Schools & universities"},{href:"/book",title:"Request a demo"},{href:"/school",title:"School dashboard"},{href:"/employers",title:"Employers"},{href:"/pricing",title:"Plans & pricing"}]},
  {label:"Get to know us",items:[{href:"/about",title:"About IlluminatED"},{href:"/creators",title:"Creators"},{href:"/faq",title:"FAQ"},{href:"/safeguarding",title:"Safeguarding"},{href:"/your-data",title:"Your data"},{href:"/accessibility",title:"Accessibility"}]},
];
/** Academic products are paused for a future independent launch; existing links keep working. */
const MORE_PRODUCTS = [...PRODUCTS.filter(p=>p.id!=="world").map(p=>({href:p.path,title:p.name})),{href:"/curriculum",title:"IllumED Slides"},{href:"/learn",title:"Revision library"}];

export function LearningFooter() {
  const hub = useUmbrellaHref();
  return <footer className="mt-20 border-t border-border bg-background text-foreground">
    <div className="mx-auto grid max-w-7xl gap-12 px-5 py-12 sm:px-6 lg:grid-cols-[1fr_2.4fr] lg:py-16">
      <div><Link href={hub} aria-label="IlluminatED home" className="inline-flex min-h-11 items-center rounded-xl"><Logo /></Link><p className="mt-5 max-w-xs text-lg font-semibold tracking-tight">Experience your future before you choose it.</p><p className="mt-3 max-w-xs text-sm leading-7 text-muted-foreground">IllumWorld by IlluminatED: virtual workplaces, career simulations and real opportunities in one interactive world.</p><Link href="/games/world?map=city" className="mt-5 inline-flex min-h-11 items-center rounded-full border border-border px-5 text-sm font-semibold hover:bg-muted">Enter IllumWorld →</Link><div className="mt-8"><h2 className="text-xs font-semibold text-muted-foreground">More from IlluminatED</h2><ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">{MORE_PRODUCTS.map(item=><li key={item.href}><Link prefetch={false} href={item.href} className="inline-flex min-h-8 items-center text-xs text-muted-foreground hover:text-foreground hover:underline underline-offset-4">{item.title}</Link></li>)}</ul></div></div>
      <nav aria-label="Site footer" className="grid grid-cols-2 gap-x-7 gap-y-10 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
        {FOOTER_GROUPS.map(group=><div key={group.label}><h2 className="text-sm font-semibold">{group.label}</h2><ul className="mt-4 space-y-2">{group.items.map(item=><li key={item.href}><Link prefetch={false} href={item.href} className="inline-flex min-h-8 items-center text-sm leading-6 text-muted-foreground hover:text-foreground hover:underline underline-offset-4">{item.title}</Link></li>)}</ul></div>)}
      </nav>
    </div>
    <div className="border-t border-border"><div className="mx-auto max-w-7xl px-5 py-7 sm:px-6"><nav aria-label="Legal"><ul className="flex flex-wrap gap-x-6 gap-y-2">{LEGAL_LINKS.map(item=><li key={item.href}><Link prefetch={false} href={item.href} className="inline-flex min-h-8 items-center text-xs font-medium text-muted-foreground hover:text-foreground">{item.title}</Link></li>)}</ul></nav><p className="mt-5 max-w-4xl text-xs leading-6 text-muted-foreground">© {new Date().getFullYear()} IlluminatED. Workplace simulations are educational. Completion certificates record learning activity and are not employment or a regulated qualification.</p></div></div>
  </footer>;
}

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
  { title: "Career pathways", href: "/pathways", description: "8 to 10 weeks of lessons, projects and a certificate" },
  { title: "Virtual work experience", href: "/world/contracts", description: "Live simulations and short workplace scenarios" },
  { title: "Industry districts", href: "/#districts", description: "Technology, finance, healthcare and more" },
  { title: "Employers", href: "/world/employers", description: "Browse simulations by company" },
  { title: "My Work", href: "/world/my-work", description: "Your projects, feedback and certificates" },
] };
const CAREERS: Navbar1Group = { label: "Careers", items: [
  { title: "Explore careers", href: "/careers", description: "Careers, apprenticeships and T Levels" },
  { title: "Verify a certificate", href: "/verify", description: "Check a record number" },
  { title: "Your next steps", href: "/next-steps", description: "Plan what comes after school or college" },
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
  { title: "Employer profiles", href: "/world/employers", description: "Companies in IllumWorld simulations" },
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

const STUDY_GROUPS: Navbar1Group[] = [
  {label:"Study with Tiggy",items:[
    {href:"/ask-tiggy",title:"Ask Tiggy"},
    {href:"/#study",title:"Four study steps"},
    {href:"/#sources",title:"Lecture notes and past papers"},
    {href:"/#portal",title:"University portal"},
  ]},
  {label:"My progress",items:[
    {href:"/#grades",title:"Grade calculator"},
    {href:"/#progress",title:"Practice readiness"},
  ]},
  {label:"Help",items:[
    {href:"/contact",title:"Contact"},
    {href:"/privacy",title:"Privacy"},
    {href:"/accessibility",title:"Accessibility"},
    {href:"/safeguarding",title:"Safeguarding"},
  ]},
];
const workspace="/tiggy-study/index.html";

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
  const study = !product && !path.startsWith("/games");
  const groups: Navbar1Group[] = study ? STUDY_GROUPS : [
    ...(subject ? [{label:subject.name,items:TOPIC_LINKS[subject.id]}] : [WORLD]),
    CAREERS,SCHOOLS,EMPLOYERS,HELP,
  ];
  return <Navbar1
    logoHref={product?.path ?? hub}
    logoLabel={product ? `${product.name} home` : "IlluminatED home"}
    logo={product ? <><span className="hidden min-[480px]:inline-flex"><ProductBrand product={product.id} /></span><span className="min-[480px]:hidden"><ProductBrand product={product.id} compact /></span></> : <Logo wordmarkClassName="max-[480px]:hidden" />}
    groups={groups}
    actions={<>{subject && <div className="hidden md:block"><ProductSwitcher initialProduct={subject.id} compact align="right" /></div>}<ThemeToggle className="size-11 rounded-full" /></>}
    cta={signedIn !== true ? <div className="flex items-center gap-2"><Link prefetch={false} href={study ? "/sign-in?next=/tiggy-study/index.html" : "/sign-in"} className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold hover:bg-muted">Log in</Link><Link prefetch={false} href={study ? "/sign-in?mode=sign-up&next=/tiggy-study/index.html" : "/sign-in?mode=sign-up"} className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Sign up free</Link></div> : <AccountButton dashboardHref={study ? "/tiggy" : "/dashboard"} className="min-h-11 rounded-full px-4" />}
    mobileCta={study ? <AccountButton dashboardHref="/tiggy" className="min-h-12 w-full justify-center rounded-full text-base" /> : <div className="space-y-4"><Link href="/dashboard" className="flex min-h-11 items-center justify-center rounded-full border font-semibold">My dashboard</Link><AccountButton className="min-h-12 w-full justify-center rounded-full text-base" /></div>}
  />;
}

const FOOTER_GROUPS = [
  {label:"IllumWorld",items:[{href:"/games/world?map=city",title:"Enter IllumWorld"},{href:"/pathways",title:"Career pathways"},{href:"/world/contracts",title:"Virtual work experience"},{href:"/#districts",title:"Industry districts"},{href:"/world/my-work",title:"My Work & certificates"},{href:"/verify",title:"Verify a certificate"},{href:"/dashboard",title:"My dashboard"}]},
  {label:"Careers",items:[{href:"/world/employers",title:"Browse employers"},{href:"/careers",title:"Explore careers"},{href:"/next-steps",title:"Your next steps"}]},
  {label:"Organisations",items:[{href:"/schools",title:"Schools & universities"},{href:"/book",title:"Request a demo"},{href:"/school",title:"School dashboard"},{href:"/employers",title:"For employers"},{href:"/pricing",title:"Plans & pricing"}]},
  {label:"Get to know us",items:[{href:"/about",title:"About IlluminatED"},{href:"/creators",title:"Creators"},{href:"/faq",title:"FAQ"},{href:"/safeguarding",title:"Safeguarding"},{href:"/your-data",title:"Your data"},{href:"/accessibility",title:"Accessibility"}]},
];
/** Academic products are paused for a future independent launch; existing links keep working. */
const MORE_PRODUCTS = [...PRODUCTS.filter(p=>p.id!=="world").map(p=>({href:p.path,title:p.name})),{href:"/curriculum",title:"IllumED Slides"},{href:"/learn",title:"Lesson library"}];

export function LearningFooter() {
  const hub = useUmbrellaHref();
  const study = productForPath(usePathname())?.id !== "world";
  const quiet = "inline-flex min-h-11 items-center text-white/80 underline-offset-4 hover:text-white hover:underline";
  return <footer className="relative mt-40 bg-[#1d1a4a] text-white [--ring:#ffd23f] dark:bg-[#08072a]">
    {/* The city at the end of the day. Decorative. */}
    <svg aria-hidden viewBox="0 0 1440 90" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-[calc(100%-1px)] block h-[72px] w-full text-[#1d1a4a] dark:text-[#08072a]">
      <path fill="currentColor" d="M0 90V52h70V34h54v18h40V22h18V10h10v12h34v38h62V44h88v16h30V28h60v32h84V40l34-18 34 18v20h70V46h44V16h50v44h66V36h96v24h40V24h20V8h8v16h40v36h74V48h92v12h42V30h64v30h58V42h60V20h46v40h72V50h64v40z" />
      <g fill="#ffd23f">{[84,98,186,204,348,372,428,446,646,662,700,790,822,916,934,1080,1100,1212,1232,1330].map((x,i)=><rect key={x} x={x} y={i%2?74:64} width="6" height="8" />)}</g>
    </svg>
    <div className="site-wrap grid gap-12 pt-12 pb-14 lg:grid-cols-[1fr_2fr] lg:gap-16">
      <div>
        <Link href={hub} aria-label="IlluminatED home" className="dark inline-flex min-h-11 items-center rounded-xl"><Logo /></Link>
        <p className="site-display mt-6 max-w-xs text-2xl leading-tight font-bold [font-family:var(--font-archivo)]">{study ? "What should you revise next?" : "Experience your future before you choose it."}</p>
        <a href={study ? workspace : "/games/world?map=city"} className="mt-6 inline-flex min-h-12 items-center rounded-xl bg-[#ffd23f] px-5 font-bold text-[#1d1a4a] hover:bg-[#ffdc6b]">{study ? "Study with Tiggy" : "Enter IllumWorld"}</a>
      </div>
      <nav aria-label="Site footer" className="grid grid-cols-2 gap-x-7 gap-y-9 md:grid-cols-4">
        {(study ? STUDY_GROUPS : FOOTER_GROUPS).map(group=><div key={group.label}><h2 className="font-bold">{group.label}</h2><ul className="mt-2 text-[0.9375rem]">{group.items.map(item=><li key={item.href}><Link prefetch={false} href={item.href} className={quiet}>{item.title}</Link></li>)}</ul></div>)}
      </nav>
    </div>
    <div className="border-t border-white/20"><div className="site-wrap py-7 text-sm">
      <div className="flex flex-wrap justify-between gap-x-10 gap-y-1">
        <nav aria-label="Legal"><ul className="flex flex-wrap gap-x-6">{LEGAL_LINKS.map(item=><li key={item.href}><Link prefetch={false} href={item.href} className={quiet}>{item.title}</Link></li>)}</ul></nav>
        {!study && <nav aria-label="School products"><ul className="flex flex-wrap gap-x-6">{MORE_PRODUCTS.map(item=><li key={item.href}><Link prefetch={false} href={item.href} className={quiet}>{item.title}</Link></li>)}</ul></nav>}
      </div>
      <p className="mt-4 max-w-4xl leading-6 text-white/75">© {new Date().getFullYear()} IlluminatED.{!study && " Workplace simulations are educational. Completion certificates record learning activity and are not employment or a regulated qualification."}</p>
    </div></div>
  </footer>;
}

import Link from "next/link";

import type { Metadata } from "next";

import { CorrectionForm } from "@/components/correction-form";
import { ExternalLink, Section } from "@/components/kit";

export const metadata: Metadata = {
  title: "About",
  description:
    "Why IlluminatED exists, how IllumWorld works, where its content comes from and how to report a mistake.",
};

const HOW = [
  { t: "Try it", d: "Live simulations put you in a job for a working day. Your team messages you, the material is realistic and every decision gets a reply." },
  { t: "Learn it", d: "Career pathways teach the skills over several weeks, with lessons, marked practice, projects and free courses from established providers." },
  { t: "Show it", d: "Certificates have a record number that an employer or university can check on our site." },
];

const SOURCES = [
  { t: "Who writes the simulations", d: "We do. They use public information about each role, and every page lists its references. People, internal systems and data in them are fictional." },
  { t: "Company names", d: "Naming a company in a simulation gives it a realistic setting. Completing one is not employment or work experience with that company." },
  { t: "School subjects", d: "IllumMaths, IllumScience and IllumEnglish support Years 7–11. Qualification details come from Ofqual’s public register and Department for Education data." },
  { t: "Accounts", d: "Anyone aged 13 or over can sign up free. Paid plans are optional, and schools agree licences separately." },
];

export default function AboutPage() {
  return (
    <>
      <div className="site-page">
        <header className="site-wrap pt-12 pb-14 lg:pt-16 lg:pb-20">
          <h1 className="site-h1 max-w-5xl">You shouldn’t have to choose a career you’ve never tried</h1>
          <p className="site-lead mt-7">Most people pick subjects, courses and jobs from a description. IlluminatED lets you do some of the work first, so you can find out what suits you.</p>
        </header>
        <section className="bg-[#1d1a4a] text-white dark:bg-[#121036]" aria-labelledby="how-title">
          <div className="site-wrap py-16 lg:py-20"><h2 id="how-title" className="site-h2">How it works</h2>
            <ol className="mt-9 grid gap-10 md:grid-cols-3">{HOW.map((h) => <li key={h.t} className="border-t-4 border-[#ffd23f] pt-4"><h3 className="site-display text-3xl font-bold">{h.t}</h3><p className="mt-2 leading-relaxed text-white/85">{h.d}</p></li>)}</ol>
            <Link href="/world/contracts" className="site-btn mt-10 !border-white !bg-white !text-[#1d1a4a] ![--site-shadow:#8b83f0]">Try a job</Link>
          </div>
        </section>
        <section className="site-wrap grid gap-8 py-16 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-20 lg:py-20" aria-labelledby="sources-title">
          <h2 id="sources-title" className="site-h2">Where it comes from</h2>
          <div><dl className="border-t-2 border-[var(--site-rule)]">{SOURCES.map((h) => <div key={h.t} className="border-b-2 border-[var(--site-rule)] py-5"><dt className="text-lg font-bold">{h.t}</dt><dd className="mt-1 max-w-2xl leading-relaxed">{h.d}</dd></div>)}</dl>
            <p className="site-soft mt-6 max-w-2xl text-[0.9375rem] leading-relaxed">IlluminatED isn’t connected to or endorsed by any exam board, Ofqual or the Department for Education. Read more in the <Link className="font-bold underline underline-offset-4" href="/faq">questions and answers</Link>, <Link className="font-bold underline underline-offset-4" href="/your-data">your data</Link>, our <Link className="font-bold underline underline-offset-4" href="/privacy">privacy policy</Link> and <Link className="font-bold underline underline-offset-4" href="/accessibility">accessibility statement</Link>.</p></div>
        </section>
      </div>
      <Section
        id="corrections"
        title="Report a mistake"
        intro="If something's wrong or out of date, tell us. A link to the right source helps us fix it quickly."
      >
        <div className="grid gap-12 lg:grid-cols-[1fr_320px]">
          <CorrectionForm />
          <div className="text-muted-foreground space-y-4 text-sm leading-relaxed">
            <p>
              We check every report against the awarding body's documents before
              changing anything, then update the page's review date.
            </p>
            <p>
              If the problem is in an exam board's own document, contact the
              board directly, for example{" "}
              <ExternalLink href="https://www.aqa.org.uk/">AQA</ExternalLink>,{" "}
              <ExternalLink href="https://qualifications.pearson.com/">
                Pearson
              </ExternalLink>{" "}
              or <ExternalLink href="https://www.ocr.org.uk/">OCR</ExternalLink>
              .
            </p>
          </div>
        </div>
      </Section>
      <Section id="credits" title="Art credits">
        <p className="text-muted-foreground max-w-2xl leading-relaxed">
          The city, buildings, vehicles, trees and characters in IlluminatED&apos;s game world are built from{" "}
          <ExternalLink href="https://kenney.nl">Kenney</ExternalLink>&apos;s free CC0 3D kits (City Kit Commercial,
          City Kit Suburban, City Kit Roads and Nature Kit), rendered and styled by our team. Thank you, Kenney.
        </p>
        <p className="text-muted-foreground mt-4 max-w-2xl leading-relaxed">
          Selected shops and offices are adapted from <ExternalLink href="https://sketchfab.com/3d-models/low-poly-city-pack-c693dae1fe06403ea1e0bcf4e9db108a">Low Poly City-Pack by medmgames</ExternalLink> and <ExternalLink href="https://sketchfab.com/3d-models/low-poly-city-game-ready-c7e3a158515c4e9da31ae52c30403cef">Low Poly City Game-Ready by costoWRLD</ExternalLink>, licensed under <ExternalLink href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</ExternalLink>. We extracted individual buildings and adjusted their scale and signs.
        </p>
        <p className="text-muted-foreground mt-4 max-w-2xl leading-relaxed">
          Player characters and residents are adapted from the Ultimate Modular Men and Women packs by <ExternalLink href="https://quaternius.com">Quaternius</ExternalLink>, released under <ExternalLink href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</ExternalLink>. We redesigned their proportions, faces, hair and movement. Motor cars use Quaternius&apos; Realistic Car Pack, converted to GLB and adapted to the city&apos;s driving scale.
        </p>
        <p className="text-muted-foreground mt-4 max-w-2xl leading-relaxed">
          Office furniture is adapted from the 3D Voxel Office Pack by <ExternalLink href="https://twitter.com/EggnCheesePls">MariaIsMe / Maria Is Me</ExternalLink> under CC BY 4.0. Hospital furniture is adapted from Hospital Assets by <ExternalLink href="https://atomicrealm.itch.io">Atomic Realm</ExternalLink>, used under the supplied asset licence.
        </p>
        <p className="text-muted-foreground mt-4 max-w-2xl leading-relaxed">
          Controller UI Elements by <ExternalLink href="https://arks.itch.io/ps4-buttons">Mikkel Julian “Arks” Petersen / Arks @ScissorMarks</ExternalLink>.
        </p>
        <p className="text-muted-foreground mt-4 max-w-2xl leading-relaxed">
          Instrumental recordings by isaiah658, Igor Gundarev and Abstraction / Tallbeard Studios (Ben Burnes), released under CC0. <ExternalLink href="/audio/credits.json">Track credits and original source links</ExternalLink>.
        </p>
      </Section>
    </>
  );
}

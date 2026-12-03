import Link from "next/link";
import { redirect } from "next/navigation";


import { SecondaryLibrary } from "./secondary-library";
import { SubjectDiagram } from "./subject-diagram";
import { SubjectPractice } from "./subject-practice";
import styles from "./subjects.module.css";

import { SupplementalResources } from "@/components/learning-school/supplemental-resources";
import { ProductBrand } from "@/components/products/product-brand";
import { EnglishReaderHome } from "@/components/reader/reader-home";
import { ProductShowcase } from "@/components/tasks/product-showcase";
import { TaskApp } from "@/components/tasks/task-app";
import { type SubjectPack, type SubjectProduct } from "@/lib/learning/packs";
import { getProductAccess } from "@/lib/tasks/server";

const names: Record<SubjectProduct,string> = {maths:"IllumMaths",science:"IllumScience",english:"IllumEnglish"};
const descriptions: Record<SubjectProduct,string> = {
  maths:"Understand the method, work through an example and practise until the reasoning clicks. Then race your own best with accuracy first.",
  science:"Explore evidence through labelled diagrams, calculations and careful explanations. Learn what a result can tell you and what still needs checking.",
  english:"Read original extracts, build interpretations with evidence, and draft writing for a real audience. Compare, revise and keep your own voice.",
};
export async function SubjectHome({ product }: { product: SubjectProduct }) {
  const access = await getProductAccess();
  if (access.state !== "allowed") return <ProductShowcase product={product} access={access} />;
  return <div className={styles.page} data-product={product}>
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><ProductBrand product={product} className="text-xl [&_svg]:size-12" /><p className="mt-3 text-muted-foreground">{descriptions[product]}</p></div>{access.schoolName && <p className="text-sm text-muted-foreground">{access.schoolName}{access.role === "teacher" || access.role === "admin" ? <> · <Link className="font-semibold underline" href="/teacher">Teacher dashboard</Link></> : null}</p>}</header>
    <TaskApp product={product} />
    {product === "english" && <EnglishReaderHome />}
    <SecondaryLibrary product={product} />
    <SupplementalResources product={product} />
  </div>;
}
export async function SubjectDetail({ pack, assignment }: { pack: SubjectPack; assignment: string | null }) {
  if ((await getProductAccess()).state !== "allowed") redirect(`/${pack.product}`);
  return <div className={styles.page} data-product={pack.product}>
    <Link className={styles.return} href={`/${pack.product}`}>← All {names[pack.product]} topics</Link>
    <header className={styles.hero}><p className={styles.eyebrow}>{names[pack.product]} · {pack.level}</p><h1>{pack.title}</h1><p>{pack.summary}</p><p className={styles.muted}>{pack.minutes} minutes suggested · original learning material · no exam-grade prediction</p><div className={styles.actions}><a className={styles.button} href="#worked-example">Worked example</a><a className={styles.secondary} href={pack.writing ? "#writing-workshop" : "#practice"}>{pack.writing ? "Start writing" : "Try questions"}</a></div></header>
    <section className={styles.section}><h2>What you will practise</h2><ul className={styles.list}>{pack.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul></section>
    <section className={styles.section}><h2>Understand the idea</h2>{pack.explanation.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}<SubjectDiagram kind={pack.diagram} /></section>
    {pack.evidence && <section className={styles.section} id="source-evidence"><h2>{pack.evidence.title}</h2><blockquote className={styles.quote}>{pack.evidence.text}</blockquote></section>}
    <section className={styles.section} id="worked-example"><p className={styles.eyebrow}>Walk through the reasoning</p><h2>Worked example</h2><p><strong>{pack.workedExample.question}</strong></p><ol className={styles.steps}>{pack.workedExample.steps.map((step) => <li key={step}>{step}</li>)}</ol><p className={styles.feedback}><strong>{pack.workedExample.answer}</strong></p></section>
    <SubjectPractice key={`${pack.product}:${pack.slug}:${assignment ?? "solo"}`} pack={pack} assignment={assignment} />
  </div>;
}

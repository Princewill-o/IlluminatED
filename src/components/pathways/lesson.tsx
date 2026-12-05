import type { LessonBlock } from "@/lib/illum-world/pathways/types";

/** Renders an original lesson. Plain semantic HTML so it reads well and prints well. */
export function Lesson({ blocks }: { blocks: LessonBlock[] }) {
  return <div className="space-y-7 text-[17px] leading-8">
    {blocks.map((b, i) => {
      if (b.kind === "text") return <section key={i}>{b.heading && <h3 className="text-xl font-black">{b.heading}</h3>}{b.paragraphs.map((p, j) => <p key={j} className="mt-3">{p}</p>)}</section>;
      if (b.kind === "points") return <section key={i}><h3 className="text-xl font-black">{b.heading}</h3><ul className="mt-3 list-disc space-y-1.5 pl-6">{b.points.map(p => <li key={p}>{p}</li>)}</ul></section>;
      if (b.kind === "example") return <section key={i} className="rounded-2xl border-l-4 border-[#5141b5] bg-violet-50 p-5 dark:bg-white/5"><h3 className="text-sm font-black uppercase tracking-widest text-[#5141b5] dark:text-violet-300">Worked example · {b.heading}</h3>{b.paragraphs.map((p, j) => <p key={j} className="mt-3">{p}</p>)}</section>;
      if (b.kind === "table") return <section key={i}><h3 className="text-xl font-black">{b.heading}</h3><div className="mt-3 overflow-x-auto rounded-2xl border"><table className="w-full text-left text-base"><thead className="bg-muted"><tr>{b.columns.map(c => <th key={c} scope="col" className="p-3 font-black">{c}</th>)}</tr></thead><tbody>{b.rows.map((r, j) => <tr key={j} className="border-t">{r.map((c, k) => <td key={k} className="p-3">{c}</td>)}</tr>)}</tbody></table></div></section>;
      return <section key={i}><h3 className="text-xl font-black">{b.heading}</h3><pre className="mt-3 overflow-x-auto rounded-2xl bg-[#14122e] p-4 text-sm leading-6 text-[#e9e6ff]"><code>{b.lines.join("\n")}</code></pre></section>;
    })}
  </div>;
}

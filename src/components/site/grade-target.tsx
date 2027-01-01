"use client";

import { useState } from "react";

import { grade } from "../../../public/tiggy-study/core.mjs";

export function GradeTarget() {
  const [marks, setMarks] = useState(["64", "40", "70"]);
  const [score, weight, target] = marks.map(Number);
  const valid =
    marks.every((v) => v !== "" && Number(v) >= 0 && Number(v) <= 100) &&
    weight > 0;
  const needed = valid
    ? grade({ marks: [{ score, weight }] }, target).need
    : null;
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-3">
        {["Current mark (%)", "Weight marked (%)", "Target (%)"].map(
          (label, i) => (
            <label key={label} className="font-bold">
              {label}
              <input
                type="number"
                min={i === 1 ? 0.01 : 0}
                max={100}
                step="any"
                className="mt-2 block w-full rounded-xl border-2 border-white/40 bg-white/10 p-3 text-xl text-white"
                value={marks[i]}
                onChange={(e) =>
                  setMarks(marks.map((v, j) => (i === j ? e.target.value : v)))
                }
              />
            </label>
          ),
        )}
      </div>
      <p aria-live="polite" className="mt-6 text-lg">
        {!valid ? (
          "Enter percentages from 0 to 100 with a positive weight."
        ) : needed === null ? (
          score >= target ? (
            "Module complete. You reached your target."
          ) : (
            "Module complete. Your mark is below target."
          )
        ) : needed > 100.000001 ? (
          "Even full marks on the remaining work would leave you below this target."
        ) : needed <= 0.000001 ? (
          "You’ve already banked enough marks for this target."
        ) : (
          <>
            <strong className="site-display text-3xl text-[#ffd23f]">
              {Math.ceil(needed * 10 - 1e-7) / 10}%
            </strong>{" "}
            needed on the remaining {Number((100 - weight).toFixed(3))}% of this
            module.
          </>
        )}
      </p>
    </div>
  );
}

import { rng } from "./rng";
import type { Generated, Generator, TaskYear } from "./types";

/** Display a number without float noise, using a proper minus sign. */
export function fmt(n: number, dp = 4): string {
  const r = Number(n.toFixed(dp));
  const s = Object.is(r, -0) ? "0" : String(r);
  return s.startsWith("-") ? `−${s.slice(1)}` : s;
}
/** Plain answer form (ASCII minus) used for marking. */
const ans = (n: number, dp = 4) => fmt(n, dp).replace("−", "-");
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const signed = (n: number) => (n < 0 ? `− ${Math.abs(n)}` : `+ ${n}`);
const term = (coef: number, v: string) => (coef === 1 ? v : coef === -1 ? `−${v}` : `${fmt(coef)}${v}`);

const g = (key: string, topic: string, skill: string, years: TaskYear[], make: (r: ReturnType<typeof rng>) => Generated): Generator => ({
  key,
  topic,
  skill,
  years,
  make: (seed) => make(rng(`${key}:${seed}`)),
});

export const MATHS_GENERATORS: Generator[] = [
  // ---------- Year 7 ----------
  g("m-directed", "Number", "Add and subtract negative numbers", [7], (r) => {
    const a = r.int(-12, 9), b = r.int(2, 14), add = r.chance(0.5);
    const res = add ? a + b : a - b;
    return {
      topic: "Number", skill: "Add and subtract negative numbers", kind: "input",
      prompt: `Calculate ${fmt(a)} ${add ? "+" : "−"} ${b}.`, answer: ans(res),
      hint: "Use a number line. Adding moves right, subtracting moves left.",
      steps: [`Start at ${fmt(a)} on a number line.`, `Move ${b} places ${add ? "right" : "left"}.`, `You land on ${fmt(res)}.`],
    };
  }),
  g("m-bidmas", "Number", "Order of operations", [7, 8], (r) => {
    const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 6), form = r.int(0, 2);
    if (form === 0) return { topic: "Number", skill: "Order of operations", kind: "input", prompt: `Work out ${a} + ${b} × ${c}.`, answer: ans(a + b * c), hint: "Multiply before you add.", steps: [`Multiplication comes first: ${b} × ${c} = ${b * c}.`, `Then add: ${a} + ${b * c} = ${a + b * c}.`] };
    if (form === 1) return { topic: "Number", skill: "Order of operations", kind: "input", prompt: `Work out (${a} + ${b}) × ${c}.`, answer: ans((a + b) * c), hint: "Brackets come first.", steps: [`Brackets first: ${a} + ${b} = ${a + b}.`, `Then multiply: ${a + b} × ${c} = ${(a + b) * c}.`] };
    return { topic: "Number", skill: "Order of operations", kind: "input", prompt: `Work out ${a * c + b} − ${b} × ${c} ÷ ${c}.`, answer: ans(a * c), hint: "Do × and ÷ from left to right before subtracting.", steps: [`${b} × ${c} = ${b * c}, then ÷ ${c} gives ${b}.`, `${a * c + b} − ${b} = ${a * c}.`] };
  }),
  g("m-fraction-of", "Fractions", "Find a fraction of an amount", [7], (r) => {
    const d = r.pick([3, 4, 5, 6, 8, 10]), n = r.int(1, d - 1), unit = r.int(3, 15), total = unit * d;
    return { topic: "Fractions", skill: "Find a fraction of an amount", kind: "input", prompt: `Find ${n}/${d} of ${total}.`, answer: ans(unit * n), hint: "Divide by the denominator, then multiply by the numerator.", steps: [`Divide by the denominator: ${total} ÷ ${d} = ${unit}.`, `Multiply by the numerator: ${unit} × ${n} = ${unit * n}.`] };
  }),
  g("m-simplify-fraction", "Fractions", "Simplify fractions", [7], (r) => {
    const f = r.int(2, 9); let n = r.int(1, 9), d = r.int(n + 1, 12);
    const k = gcd(n, d); n /= k; d /= k;
    return { topic: "Fractions", skill: "Simplify fractions", kind: "input", exact: true, prompt: `Write ${n * f}/${d * f} in its simplest form.`, answer: `${n}/${d}`, unit: "write as a/b", hint: "Find the highest common factor of the top and bottom.", steps: [`The highest common factor of ${n * f} and ${d * f} is ${f * gcd(n, d)}.`, `${n * f} ÷ ${f} = ${n} and ${d * f} ÷ ${f} = ${d}.`, `Simplest form: ${n}/${d}.`] };
  }),
  g("m-round", "Number", "Round to decimal places", [7], (r) => {
    const x = r.int(1000, 99999) / 1000, dp = r.pick([1, 2]);
    const rounded = Math.round(x * 10 ** dp + 1e-9) / 10 ** dp;
    return { topic: "Number", skill: "Round to decimal places", kind: "input", prompt: `Round ${x} to ${dp} decimal place${dp > 1 ? "s" : ""}.`, answer: rounded.toFixed(dp), unit: `${dp} d.p.`, hint: "Look at the digit after the one you are keeping. 5 or more rounds up.", steps: [`Keep ${dp} digit${dp > 1 ? "s" : ""} after the decimal point.`, `Look at the next digit to decide whether to round up.`, `${x} rounds to ${rounded.toFixed(dp)}.`] };
  }),
  g("m-perimeter-area", "Geometry", "Perimeter and area of rectangles", [7], (r) => {
    const l = r.int(3, 15), w = r.int(2, 11), area = r.chance(0.5);
    return area
      ? { topic: "Geometry", skill: "Perimeter and area of rectangles", kind: "input", prompt: `A rectangle is ${l} cm long and ${w} cm wide. Find its area.`, answer: ans(l * w), unit: "cm²", hint: "Area = length × width.", steps: [`Area = length × width.`, `${l} × ${w} = ${l * w} cm².`] }
      : { topic: "Geometry", skill: "Perimeter and area of rectangles", kind: "input", prompt: `A rectangle is ${l} cm long and ${w} cm wide. Find its perimeter.`, answer: ans(2 * (l + w)), unit: "cm", hint: "Add all four sides.", steps: [`Perimeter = ${l} + ${w} + ${l} + ${w}.`, `= ${2 * (l + w)} cm.`] };
  }),
  g("m-mean", "Statistics", "Find the mean", [7, 8], (r) => {
    const n = r.int(4, 6); const xs = Array.from({ length: n }, () => r.int(1, 20));
    const fix = (n - (xs.reduce((a, b) => a + b, 0) % n)) % n; xs[0] += fix;
    const sum = xs.reduce((a, b) => a + b, 0);
    return { topic: "Statistics", skill: "Find the mean", kind: "input", prompt: `Find the mean of ${xs.join(", ")}.`, answer: ans(sum / n), hint: "Add them up, then divide by how many there are.", steps: [`Total: ${xs.join(" + ")} = ${sum}.`, `There are ${n} numbers.`, `${sum} ÷ ${n} = ${sum / n}.`] };
  }),
  // ---------- Year 8 ----------
  g("m-ratio-share", "Ratio", "Share in a ratio", [8], (r) => {
    const a = r.int(1, 5), b = r.int(2, 7), unit = r.int(3, 12), total = (a + b) * unit;
    return { topic: "Ratio", skill: "Share in a ratio", kind: "input", prompt: `Share £${total} in the ratio ${a}:${b}. How much is the larger share?`, answer: ans(Math.max(a, b) * unit), unit: "£", hint: "Add the parts of the ratio to find how many equal parts there are.", steps: [`${a} + ${b} = ${a + b} parts.`, `One part: £${total} ÷ ${a + b} = £${unit}.`, `Larger share: ${Math.max(a, b)} × £${unit} = £${Math.max(a, b) * unit}.`] };
  }),
  g("m-percent-of", "Percentages", "Percentage of an amount", [8], (r) => {
    const p = r.pick([5, 10, 15, 20, 25, 30, 35, 40, 60, 75]), x = r.int(2, 30) * 20;
    return { topic: "Percentages", skill: "Percentage of an amount", kind: "input", prompt: `Find ${p}% of ${x}.`, answer: ans((p * x) / 100), hint: "Find 10% or 1% first and build up.", steps: [`1% of ${x} = ${x} ÷ 100 = ${fmt(x / 100)}.`, `${p}% = ${p} × ${fmt(x / 100)} = ${fmt((p * x) / 100)}.`] };
  }),
  g("m-percent-change", "Percentages", "Increase or decrease by a percentage", [8, 10], (r) => {
    const p = r.pick([10, 15, 20, 25, 30, 40]), x = r.int(4, 40) * 10, up = r.chance(0.5);
    const m = up ? 1 + p / 100 : 1 - p / 100;
    return { topic: "Percentages", skill: "Increase or decrease by a percentage", kind: "input", prompt: `${up ? "Increase" : "Decrease"} £${x} by ${p}%.`, answer: ans(x * m, 2), unit: "£", hint: "Use a multiplier.", steps: [`The multiplier is ${up ? "1 + " : "1 − "}${p / 100} = ${fmt(m)}.`, `£${x} × ${fmt(m)} = £${fmt(x * m, 2)}.`] };
  }),
  g("m-expand", "Algebra", "Expand a single bracket", [8], (r) => {
    const a = r.int(2, 9), b = r.int(1, 9), c = r.int(-9, 9) || 4;
    return { topic: "Algebra", skill: "Expand a single bracket", kind: "input", prompt: `Expand ${a}(${b}x ${signed(c)}).`, answer: `${a * b}x${c * a < 0 ? "-" : "+"}${Math.abs(a * c)}`, unit: "e.g. 6x+15", hint: "Multiply every term inside the bracket by the number outside.", steps: [`${a} × ${b}x = ${a * b}x.`, `${a} × ${fmt(c)} = ${fmt(a * c)}.`, `Answer: ${a * b}x ${signed(a * c)}.`] };
  }),
  g("m-solve-2step", "Algebra", "Solve two-step equations", [8, 9], (r) => {
    const a = r.int(2, 9), x = r.int(-6, 12), b = r.int(-15, 15) || 7, rhs = a * x + b;
    return { topic: "Algebra", skill: "Solve two-step equations", kind: "input", prompt: `Solve ${a}x ${signed(b)} = ${fmt(rhs)}.`, answer: ans(x), unit: "x =", hint: "Undo the addition or subtraction first, then the multiplication.", steps: [`${b > 0 ? "Subtract" : "Add"} ${Math.abs(b)} on both sides: ${a}x = ${fmt(rhs - b)}.`, `Divide both sides by ${a}: x = ${fmt(x)}.`] };
  }),
  g("m-triangle-angle", "Geometry", "Angles in a triangle", [8], (r) => {
    const a = r.int(25, 85), b = r.int(20, 150 - a);
    return { topic: "Geometry", skill: "Angles in a triangle", kind: "input", prompt: `Two angles in a triangle are ${a}° and ${b}°. Find the third angle.`, answer: ans(180 - a - b), unit: "°", hint: "Angles in a triangle add up to 180°.", steps: [`${a} + ${b} = ${a + b}.`, `180 − ${a + b} = ${180 - a - b}°.`] };
  }),
  g("m-triangle-area", "Geometry", "Area of a triangle", [8], (r) => {
    const b = r.int(2, 14) * 2, h = r.int(3, 15);
    return { topic: "Geometry", skill: "Area of a triangle", kind: "input", prompt: `A triangle has base ${b} cm and perpendicular height ${h} cm. Find its area.`, answer: ans((b * h) / 2), unit: "cm²", hint: "Area = ½ × base × height.", steps: [`½ × ${b} × ${h}.`, `= ${(b * h) / 2} cm².`] };
  }),
  g("m-substitute", "Algebra", "Substitute into expressions", [8, 9], (r) => {
    const a = r.int(2, 6), b = r.int(1, 9), x = r.int(-5, 6);
    return { topic: "Algebra", skill: "Substitute into expressions", kind: "input", prompt: `Find the value of ${a}x² ${signed(b)} when x = ${fmt(x)}.`, answer: ans(a * x * x + b), hint: "Square x first, then multiply by the coefficient.", steps: [`x² = (${fmt(x)})² = ${x * x}.`, `${a} × ${x * x} = ${a * x * x}.`, `${a * x * x} ${signed(b)} = ${a * x * x + b}.`] };
  }),
  // ---------- Year 9 ----------
  g("m-nth-term", "Sequences", "Find the nth term", [9], (r) => {
    const d = r.int(-5, 8) || 3, c = r.int(-6, 9); const seq = [1, 2, 3, 4].map((n) => d * n + c);
    return { topic: "Sequences", skill: "Find the nth term", kind: "input", prompt: `Find the nth term of ${seq.map((x) => fmt(x)).join(", ")}, …`, answer: `${d === 1 ? "" : d === -1 ? "-" : d}n${c === 0 ? "" : c > 0 ? `+${c}` : c}`, unit: "e.g. 3n+2", hint: "The common difference tells you the number in front of n.", steps: [`The terms go up by ${fmt(d)} each time, so start with ${term(d, "n")}.`, `When n = 1, ${term(d, "n")} = ${fmt(d)}. The first term is ${fmt(seq[0])}, so adjust by ${fmt(c)}.`, `nth term: ${term(d, "n")} ${c === 0 ? "" : signed(c)}`.trim()] };
  }),
  g("m-standard-form", "Number", "Standard form", [9], (r) => {
    const m = r.int(11, 99) / 10, p = r.int(3, 7), big = r.chance(0.5);
    const value = big ? Math.round(m * 10 ** p) : Number((m / 10 ** p).toPrecision(2));
    const shown = big ? value.toLocaleString("en-GB") : value.toFixed(p + 1);
    return { topic: "Number", skill: "Standard form", kind: "choice", prompt: `Write ${shown} in standard form.`, answer: `${m} × 10^${big ? p : -p}`, options: [`${m} × 10^${big ? p : -p}`, `${m} × 10^${big ? p + 1 : -(p + 1)}`, `${m} × 10^${big ? -p : p}`, `${m * 10} × 10^${big ? p - 1 : -(p - 1)}`], hint: "The first number must be at least 1 and less than 10.", steps: [`Place the decimal point after the first non-zero digit: ${m}.`, `Count how many places it moved: ${p}, ${big ? "so the power is positive" : "and the number is small, so the power is negative"}.`, `${m} × 10^${big ? p : -p}`] };
  }),
  g("m-pythagoras", "Geometry", "Pythagoras' theorem", [9, 10], (r) => {
    const [a, b, c] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29]]);
    const k = r.pick([1, 1, 2]), missingHyp = r.chance(0.6);
    return missingHyp
      ? { topic: "Geometry", skill: "Pythagoras' theorem", kind: "input", prompt: `A right-angled triangle has shorter sides ${a * k} cm and ${b * k} cm. Find the hypotenuse.`, answer: ans(c * k), unit: "cm", hint: "a² + b² = c²", steps: [`${a * k}² + ${b * k}² = ${a * a * k * k} + ${b * b * k * k} = ${c * c * k * k}.`, `√${c * c * k * k} = ${c * k} cm.`] }
      : { topic: "Geometry", skill: "Pythagoras' theorem", kind: "input", prompt: `A right-angled triangle has hypotenuse ${c * k} cm and one shorter side ${a * k} cm. Find the other side.`, answer: ans(b * k), unit: "cm", hint: "Subtract when finding a shorter side.", steps: [`${c * k}² − ${a * k}² = ${c * c * k * k} − ${a * a * k * k} = ${b * b * k * k}.`, `√${b * b * k * k} = ${b * k} cm.`] };
  }),
  g("m-circle", "Geometry", "Area and circumference of circles", [9], (r) => {
    const rad = r.int(2, 15), area = r.chance(0.5);
    const v = area ? Math.PI * rad * rad : 2 * Math.PI * rad;
    return { topic: "Geometry", skill: "Area and circumference of circles", kind: "input", prompt: `A circle has radius ${rad} cm. Find its ${area ? "area" : "circumference"} to 1 decimal place.`, answer: v.toFixed(1), unit: area ? "cm² (1 d.p.)" : "cm (1 d.p.)", hint: area ? "Area = πr²" : "Circumference = 2πr", steps: area ? [`π × ${rad}² = π × ${rad * rad}.`, `= ${v.toFixed(3)}…`, `= ${v.toFixed(1)} cm² to 1 d.p.`] : [`2 × π × ${rad}.`, `= ${v.toFixed(3)}…`, `= ${v.toFixed(1)} cm to 1 d.p.`] };
  }),
  g("m-indices", "Algebra", "Laws of indices", [9], (r) => {
    const a = r.int(2, 9), b = r.int(2, 9), op = r.int(0, 2);
    if (op === 0) return { topic: "Algebra", skill: "Laws of indices", kind: "input", prompt: `Simplify x^${a} × x^${b}. Give the power of x.`, answer: ans(a + b), unit: "power", hint: "When multiplying, add the powers.", steps: [`x^${a} × x^${b} = x^(${a} + ${b}).`, `= x^${a + b}.`] };
    if (op === 1) return { topic: "Algebra", skill: "Laws of indices", kind: "input", prompt: `Simplify x^${a + b} ÷ x^${b}. Give the power of x.`, answer: ans(a), unit: "power", hint: "When dividing, subtract the powers.", steps: [`x^${a + b} ÷ x^${b} = x^(${a + b} − ${b}).`, `= x^${a}.`] };
    return { topic: "Algebra", skill: "Laws of indices", kind: "input", prompt: `Simplify (x^${a})^${b}. Give the power of x.`, answer: ans(a * b), unit: "power", hint: "A power of a power: multiply the powers.", steps: [`(x^${a})^${b} = x^(${a} × ${b}).`, `= x^${a * b}.`] };
  }),
  g("m-probability", "Probability", "Probability of an event not happening", [8, 9], (r) => {
    const p = r.int(5, 95) / 100;
    return { topic: "Probability", skill: "Probability of an event not happening", kind: "input", prompt: `The probability that a bus is late is ${p}. What is the probability that it is not late?`, answer: ans(1 - p, 2), hint: "Probabilities of all outcomes add up to 1.", steps: [`P(not late) = 1 − P(late).`, `1 − ${p} = ${fmt(1 - p, 2)}.`] };
  }),
  // ---------- Year 10 ----------
  g("m-quadratic", "Algebra", "Solve quadratics by factorising", [10, 11], (r) => {
    const p = r.int(-7, 7) || 2, q = r.int(-7, 7) || -3; const b = -(p + q), c = p * q;
    const eq = `x² ${b === 0 ? "" : `${signed(b)}x `}${signed(c)} = 0`.replace("+ 1x", "+ x").replace("− 1x", "− x");
    return { topic: "Algebra", skill: "Solve quadratics by factorising", kind: "input", prompt: `Solve ${eq}. Give both solutions separated by a comma.`, answer: p === q ? ans(p) : `${p},${q}`, unit: "e.g. 2, -5", hint: "Find two numbers that multiply to c and add to b.", steps: [`Two numbers that multiply to ${fmt(c)} and add to ${fmt(b)}: ${fmt(-p)} and ${fmt(-q)}.`, `(x ${signed(-p)})(x ${signed(-q)}) = 0.`, `x = ${fmt(p)} or x = ${fmt(q)}.`] };
  }),
  g("m-compound", "Percentages", "Compound interest", [10, 11], (r) => {
    const P = r.int(5, 40) * 100, rate = r.pick([2, 3, 4, 5]), n = r.int(2, 5); const v = P * (1 + rate / 100) ** n;
    return { topic: "Percentages", skill: "Compound interest", kind: "input", prompt: `£${P} is invested at ${rate}% compound interest per year. What is it worth after ${n} years? Give your answer to the nearest penny.`, answer: v.toFixed(2), unit: "£", hint: "Multiplier to the power of the number of years.", steps: [`Multiplier: 1 + ${rate / 100} = ${1 + rate / 100}.`, `£${P} × ${1 + rate / 100}^${n} = £${v.toFixed(4)}…`, `= £${v.toFixed(2)}.`] };
  }),
  g("m-trig-side", "Trigonometry", "Find a side with trigonometry", [10, 11], (r) => {
    const angle = r.pick([20, 25, 30, 35, 40, 50, 55, 60]), hyp = r.int(5, 20), fn = r.pick(["sin", "cos"] as const);
    const v = hyp * (fn === "sin" ? Math.sin((angle * Math.PI) / 180) : Math.cos((angle * Math.PI) / 180));
    const side = fn === "sin" ? "opposite" : "adjacent";
    return { topic: "Trigonometry", skill: "Find a side with trigonometry", kind: "input", prompt: `In a right-angled triangle the hypotenuse is ${hyp} cm and one angle is ${angle}°. Find the side ${side} to that angle, to 1 decimal place.`, answer: v.toFixed(1), unit: "cm (1 d.p.)", hint: "SOH CAH TOA", steps: [`You know H and want ${side === "opposite" ? "O, so use SOH" : "A, so use CAH"}.`, `${side === "opposite" ? "O" : "A"} = ${hyp} × ${fn} ${angle}°.`, `= ${v.toFixed(1)} cm.`] };
  }),
  g("m-gradient", "Graphs", "Gradient between two points", [9, 10], (r) => {
    const x1 = r.int(-5, 3), y1 = r.int(-6, 6), dx = r.int(1, 5), m = r.int(-4, 5) || 2; const x2 = x1 + dx, y2 = y1 + m * dx;
    return { topic: "Graphs", skill: "Gradient between two points", kind: "input", prompt: `Find the gradient of the line through (${fmt(x1)}, ${fmt(y1)}) and (${fmt(x2)}, ${fmt(y2)}).`, answer: ans(m), hint: "Gradient = change in y ÷ change in x.", steps: [`Change in y: ${fmt(y2)} − ${fmt(y1)} = ${fmt(y2 - y1)}.`, `Change in x: ${fmt(x2)} − ${fmt(x1)} = ${dx}.`, `${fmt(y2 - y1)} ÷ ${dx} = ${fmt(m)}.`] };
  }),
  g("m-cylinder", "Geometry", "Volume of a cylinder", [10, 11], (r) => {
    const rad = r.int(2, 10), h = r.int(3, 20); const v = Math.PI * rad * rad * h;
    return { topic: "Geometry", skill: "Volume of a cylinder", kind: "input", prompt: `A cylinder has radius ${rad} cm and height ${h} cm. Find its volume to 1 decimal place.`, answer: v.toFixed(1), unit: "cm³ (1 d.p.)", hint: "Volume = πr²h", steps: [`π × ${rad}² × ${h} = π × ${rad * rad * h}.`, `= ${v.toFixed(1)} cm³.`] };
  }),
  // ---------- Year 11 ----------
  g("m-simultaneous", "Algebra", "Simultaneous equations", [11], (r) => {
    const x = r.int(-4, 7), y = r.int(-4, 7), a = r.int(1, 4), b = r.int(1, 4), c = r.int(1, 4), d = -(r.int(1, 4));
    const e1 = a * x + b * y, e2 = c * x + d * y;
    const det = a * d - b * c; if (det === 0) return MATHS_GENERATORS[0].make(String(x));
    return { topic: "Algebra", skill: "Simultaneous equations", kind: "input", prompt: `Solve: ${term(a, "x")} ${signed(b).replace(/(\d+)$/, "$1y").replace(/ 1y$/, " y")} = ${fmt(e1)} and ${term(c, "x")} ${signed(d).replace(/(\d+)$/, "$1y").replace(/ 1y$/, " y")} = ${fmt(e2)}. What is x?`, answer: ans(x), unit: "x =", hint: "Make the y coefficients match, then add or subtract the equations.", steps: [`Multiply to match the y terms, then eliminate y.`, `Solving gives x = ${fmt(x)}.`, `Check: substituting gives y = ${fmt(y)}, and both equations work.`] };
  }),
  g("m-reverse-percent", "Percentages", "Reverse percentages", [11], (r) => {
    const orig = r.int(4, 60) * 10, p = r.pick([10, 20, 25, 30, 40]), up = r.chance(0.5); const now = orig * (up ? 1 + p / 100 : 1 - p / 100);
    return { topic: "Percentages", skill: "Reverse percentages", kind: "input", prompt: `After a ${p}% ${up ? "increase" : "decrease"}, a price is £${fmt(now, 2)}. What was the original price?`, answer: ans(orig, 2), unit: "£", hint: "Divide by the multiplier. Don't take the percentage off the new price.", steps: [`The new price is ${up ? 100 + p : 100 - p}% of the original, multiplier ${fmt(up ? 1 + p / 100 : 1 - p / 100)}.`, `£${fmt(now, 2)} ÷ ${fmt(up ? 1 + p / 100 : 1 - p / 100)} = £${orig}.`] };
  }),
  g("m-surds", "Number", "Simplify surds", [11], (r) => {
    const k = r.int(2, 6), s = r.pick([2, 3, 5, 6, 7]); const n = k * k * s;
    return { topic: "Number", skill: "Simplify surds", kind: "choice", prompt: `Simplify √${n}.`, answer: `${k}√${s}`, options: [...new Set([`${k}√${s}`, `${s}√${k}`, `${k * k}√${s}`, `${k}√${s * k}`, `${k + 1}√${s}`, `${s}√${k * k}`])].slice(0, 4), hint: "Look for the largest square number that is a factor.", steps: [`${n} = ${k * k} × ${s}, and ${k * k} is square.`, `√${n} = √${k * k} × √${s} = ${k}√${s}.`] };
  }),
  g("m-bounds", "Number", "Upper and lower bounds", [11], (r) => {
    const x = r.int(12, 95), unit = r.pick([1, 10]); const val = x * unit, upper = r.chance(0.5);
    return { topic: "Number", skill: "Upper and lower bounds", kind: "input", prompt: `A length is ${val} cm to the nearest ${unit} cm. What is the ${upper ? "upper" : "lower"} bound?`, answer: ans(upper ? val + unit / 2 : val - unit / 2), unit: "cm", hint: "Half the unit of rounding each way.", steps: [`Half of ${unit} is ${unit / 2}.`, `${val} ${upper ? "+" : "−"} ${unit / 2} = ${fmt(upper ? val + unit / 2 : val - unit / 2)} cm.`] };
  }),
];

export function generatorsFor(year: TaskYear, list = MATHS_GENERATORS) {
  return list.filter((gen) => gen.years.includes(year));
}

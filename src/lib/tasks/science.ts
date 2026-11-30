import { fmt } from "./maths";
import { rng } from "./rng";
import type { Generated, Generator, TaskYear } from "./types";

const ans = (n: number, dp = 3) => fmt(n, dp).replace("−", "-");

type Eq = { key: string; topic: string; skill: string; years: TaskYear[]; equation: string; build: (r: ReturnType<typeof rng>) => { prompt: string; answer: number; unit: string; steps: string[]; dp?: number } };

const EQUATIONS: Eq[] = [
  { key: "s-speed", topic: "Forces and motion", skill: "Speed = distance ÷ time", years: [7, 8, 9, 10], equation: "speed = distance ÷ time", build: (r) => { const t = r.int(2, 20), v = r.int(2, 30); return { prompt: `A cyclist travels ${v * t} m in ${t} s. Calculate their average speed.`, answer: v, unit: "m/s", steps: [`speed = distance ÷ time`, `= ${v * t} ÷ ${t}`, `= ${v} m/s`] }; } },
  { key: "s-density", topic: "Particles and matter", skill: "Density = mass ÷ volume", years: [8, 9, 10, 11], equation: "density = mass ÷ volume", build: (r) => { const vol = r.int(2, 25), rho = r.pick([0.8, 1, 2.7, 7.9, 11.3, 19.3]); const m = Number((rho * vol).toFixed(2)); return { prompt: `A block has a mass of ${m} g and a volume of ${vol} cm³. Calculate its density.`, answer: rho, unit: "g/cm³", steps: [`density = mass ÷ volume`, `= ${m} ÷ ${vol}`, `= ${rho} g/cm³`] }; } },
  { key: "s-weight", topic: "Forces and motion", skill: "Weight = mass × gravitational field strength", years: [7, 8, 9, 10], equation: "W = m × g", build: (r) => { const m = r.int(2, 90); return { prompt: `Calculate the weight of a ${m} kg object on Earth. Use g = 9.8 N/kg.`, answer: Number((m * 9.8).toFixed(1)), unit: "N", steps: [`W = m × g`, `= ${m} × 9.8`, `= ${fmt(m * 9.8, 1)} N`] }; } },
  { key: "s-pressure", topic: "Forces and motion", skill: "Pressure = force ÷ area", years: [8, 9, 10, 11], equation: "p = F ÷ A", build: (r) => { const a = r.pick([0.5, 2, 4, 5, 10, 0.25]), p = r.int(2, 60) * 10; return { prompt: `A force of ${fmt(p * a)} N acts on an area of ${a} m². Calculate the pressure.`, answer: p, unit: "Pa", steps: [`p = F ÷ A`, `= ${fmt(p * a)} ÷ ${a}`, `= ${p} Pa`] }; } },
  { key: "s-ohm", topic: "Electricity", skill: "Potential difference = current × resistance", years: [9, 10, 11], equation: "V = I × R", build: (r) => { const i = r.pick([0.2, 0.5, 1.5, 2, 3, 4]), res = r.int(2, 48); const flip = r.chance(0.5); return flip ? { prompt: `A ${fmt(i * res)} V supply drives a current of ${i} A through a resistor. Calculate the resistance.`, answer: res, unit: "Ω", steps: [`V = I × R, so R = V ÷ I`, `= ${fmt(i * res)} ÷ ${i}`, `= ${res} Ω`] } : { prompt: `A current of ${i} A flows through a ${res} Ω resistor. Calculate the potential difference across it.`, answer: Number((i * res).toFixed(2)), unit: "V", steps: [`V = I × R`, `= ${i} × ${res}`, `= ${fmt(i * res)} V`] }; } },
  { key: "s-power", topic: "Energy", skill: "Power = energy ÷ time", years: [8, 9, 10, 11], equation: "P = E ÷ t", build: (r) => { const p = r.int(2, 30) * 50, t = r.int(2, 60); return { prompt: `A kettle transfers ${(p * t).toLocaleString("en-GB")} J of energy in ${t} s. Calculate its power.`, answer: p, unit: "W", steps: [`P = E ÷ t`, `= ${p * t} ÷ ${t}`, `= ${p} W`] }; } },
  { key: "s-ke", topic: "Energy", skill: "Kinetic energy = ½mv²", years: [10, 11], equation: "Eₖ = ½ × m × v²", build: (r) => { const m = r.int(1, 12) * 5, v = r.int(2, 20); return { prompt: `A ${m} kg object moves at ${v} m/s. Calculate its kinetic energy.`, answer: 0.5 * m * v * v, unit: "J", steps: [`Eₖ = ½ × m × v²`, `= 0.5 × ${m} × ${v}²`, `= 0.5 × ${m} × ${v * v} = ${fmt(0.5 * m * v * v)} J`] }; } },
  { key: "s-gpe", topic: "Energy", skill: "Gravitational potential energy = mgh", years: [9, 10, 11], equation: "Eₚ = m × g × h", build: (r) => { const m = r.int(1, 80), h = r.int(1, 30); return { prompt: `A ${m} kg climber gains ${h} m in height. Calculate the gain in gravitational potential energy. Use g = 9.8 N/kg.`, answer: Number((m * 9.8 * h).toFixed(1)), unit: "J", steps: [`Eₚ = m × g × h`, `= ${m} × 9.8 × ${h}`, `= ${fmt(m * 9.8 * h, 1)} J`] }; } },
  { key: "s-wave", topic: "Waves", skill: "Wave speed = frequency × wavelength", years: [9, 10, 11], equation: "v = f × λ", build: (r) => { const f = r.int(2, 50) * 10, l = r.pick([0.2, 0.5, 1.5, 2, 3, 0.25]); return { prompt: `A wave has a frequency of ${f} Hz and a wavelength of ${l} m. Calculate its speed.`, answer: Number((f * l).toFixed(2)), unit: "m/s", steps: [`v = f × λ`, `= ${f} × ${l}`, `= ${fmt(f * l)} m/s`] }; } },
  { key: "s-moles", topic: "Quantitative chemistry", skill: "Moles = mass ÷ Mr", years: [10, 11], equation: "n = m ÷ Mr", build: (r) => { const [name, mr] = r.pick([["water (H₂O, Mr = 18)", 18], ["carbon dioxide (CO₂, Mr = 44)", 44], ["sodium chloride (NaCl, Mr = 58.5)", 58.5], ["magnesium oxide (MgO, Mr = 40)", 40], ["calcium carbonate (CaCO₃, Mr = 100)", 100]] as const); const n = r.pick([0.1, 0.25, 0.5, 2, 3, 1.5]); const m = Number((n * mr).toFixed(2)); return { prompt: `How many moles are in ${m} g of ${name}?`, answer: n, unit: "mol", steps: [`n = mass ÷ Mr`, `= ${m} ÷ ${mr}`, `= ${n} mol`] }; } },
  { key: "s-magnification", topic: "Cells", skill: "Magnification = image size ÷ actual size", years: [9, 10, 11], equation: "M = image ÷ actual", build: (r) => { const actual = r.pick([0.01, 0.02, 0.05, 0.1, 0.002]), mag = r.pick([40, 100, 400, 1000]); return { prompt: `A cell is ${actual} mm across. Under a microscope its image is ${fmt(actual * mag)} mm across. Calculate the magnification.`, answer: mag, unit: "×", steps: [`magnification = image size ÷ actual size`, `= ${fmt(actual * mag)} ÷ ${actual}`, `= ×${mag}`] }; } },
  { key: "s-hooke", topic: "Forces and motion", skill: "Force = spring constant × extension", years: [10, 11], equation: "F = k × e", build: (r) => { const k = r.int(2, 50) * 5, e = r.pick([0.02, 0.05, 0.1, 0.15, 0.2]); return { prompt: `A spring has a spring constant of ${k} N/m and is stretched by ${e} m. Calculate the force.`, answer: Number((k * e).toFixed(2)), unit: "N", steps: [`F = k × e`, `= ${k} × ${e}`, `= ${fmt(k * e)} N`] }; } },
];

export const SCIENCE_GENERATORS: Generator[] = EQUATIONS.map((eq) => ({
  key: eq.key,
  topic: eq.topic,
  skill: eq.skill,
  years: eq.years,
  make: (seed: string): Generated => {
    const b = eq.build(rng(`${eq.key}:${seed}`));
    return { topic: eq.topic, skill: eq.skill, kind: "input", prompt: b.prompt, answer: ans(b.answer), unit: b.unit, hint: `Use ${eq.equation}.`, steps: [`Write the equation: ${eq.equation}.`, ...b.steps.slice(1), `Include the unit: ${b.unit}.`] };
  },
}));

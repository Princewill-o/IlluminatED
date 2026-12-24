/**
 * One description of what each plan costs and what it unlocks, used by the
 * homepage, /pricing and the upgrade prompts. Paid prices must match the Stripe
 * prices checked at checkout (src/lib/stripe-catalogue.json). Only list what the
 * code actually unlocks today; anything planned goes in PLAN_ROADMAP.
 */
export type PlanId = "free" | "plus" | "plus_experience" | "schools";

export interface Plan {
  id: PlanId;
  name: string;
  /** Who it is for, in a few words. */
  forWho: string;
  /** The one-line answer to "what am I paying for?". */
  promise: string;
  monthly: string;
  yearly?: string;
  note: string;
  /** What this plan adds (paid plans list only what they add on top of the plan before). */
  includes: string[];
}

export const PLAN_PROMISE = "Try a career before you choose it. Free for every student.";

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    forWho: "Every student",
    promise: "Career exploration and virtual work experience, free for good.",
    monthly: "£0",
    note: "No card needed",
    includes: [
      "Workplace simulations in every IllumWorld district",
      "Career pathways with lessons and marked projects",
      "Certificates for the simulations and pathways you finish",
      "Career guides and apprenticeship routes",
      "The 3D world: explore the districts and customise your look",
      "Season Pass free track",
    ],
  },
  {
    id: "plus",
    name: "Plus",
    forWho: "Students who love IllumWorld",
    promise: "More to do in IllumWorld. Learning and certificates stay free.",
    monthly: "£5.99",
    yearly: "£59.90",
    note: "or £59.90 a year (2 months free). Cancel any time.",
    includes: [
      "No adverts in the game",
      "Season Pass premium track",
      "Exotic companions",
      "Build your own player world for friends",
    ],
  },
  {
    id: "plus_experience",
    name: "Plus+ Experience",
    forWho: "Students thinking about careers",
    promise: "Everything in Plus, with more jobs to practise.",
    monthly: "£12.99",
    yearly: "£129.90",
    note: "7-day free trial, then £12.99 a month or £129.90 a year.",
    includes: [
      "Everything in Plus",
      "Practice interviews and work shifts at the city’s companies",
      "Professional roles in the city: doctor, nurse, police officer, firefighter, builder and teacher",
    ],
  },
  {
    id: "schools",
    name: "Schools & colleges",
    forWho: "Careers leaders and teachers",
    promise: "Career education students actually do, and progress you can see.",
    monthly: "From £500",
    note: "School pilot £500 a year. Annual licences from £1,500.",
    includes: [
      "Assign workplace simulations and see who completed them",
      "Careers dashboard with CSV and PDF reports",
      "Teacher workspace: classes, assignments and feedback",
      "Student access to every IllumWorld district",
      "Learner seats and onboarding for your classes",
      "Data protection and safeguarding pack before you sign",
    ],
  },
];

/** Planned for paid plans. Shown as "coming next", never as included. */
export const PLAN_ROADMAP: string[] = [];

export const planById = (id: PlanId) => PLANS.find((p) => p.id === id)!;

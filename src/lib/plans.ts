/**
 * One description of what each plan costs and what it unlocks, used by the
 * homepage, /pricing and the upgrade prompts. Paid prices must match the Stripe
 * prices checked at checkout (src/lib/premium-actions.ts). Only list what the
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
      "Completion certificates for the simulations you finish",
      "Career guides, jobs and apprenticeship routes",
      "The 3D world: explore the districts and customise your look",
      "Season Pass free track",
      "Ask Tiggy: 15 messages to try it",
    ],
  },
  {
    id: "plus",
    name: "Plus",
    forWho: "Students revising for exams",
    promise: "A study helper whenever you're stuck.",
    monthly: "£5.99",
    yearly: "£59.90",
    note: "or £59.90 a year (2 months free). Cancel any time.",
    includes: [
      "Ask Tiggy up to 200 messages a day",
      "Full worked solutions and longer explanations",
      "A stronger AI model that remembers more of your chat",
      "No adverts in the game",
      "Season Pass premium track and exotic companions",
      "Build your own player world for friends",
    ],
  },
  {
    id: "plus_experience",
    name: "Plus+ Experience",
    forWho: "Students thinking about careers",
    promise: "Everything in Plus, plus practice at the world of work.",
    monthly: "£12.99",
    yearly: "£129.90",
    note: "7-day free trial, then £12.99 a month or £129.90 a year.",
    includes: [
      "Everything in Plus",
      "Simulated interviews and work shifts in the Career District",
      "Completion records for eligible activities",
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
      "Teacher workspace: classes, assignments and feedback",
      "Student access to every IllumWorld district",
      "Learner seats and onboarding for your classes",
      "Data protection and safeguarding pack before you sign",
    ],
  },
];

/** Planned for paid plans. Shown as "coming next", never as included. */
export const PLAN_ROADMAP = ["A careers-leader dashboard with skills tracking", "Careers-leader reports to export"];

export const planById = (id: PlanId) => PLANS.find((p) => p.id === id)!;

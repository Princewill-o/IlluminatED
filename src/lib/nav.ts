export interface NavLink {
  title: string;
  href: string;
  description: string;
}
export interface NavGroup {
  label: string;
  items: NavLink[];
}

export const NAV: NavGroup[] = [
  {
    label: "Learn",
    items: [
      { title: "Primary to sixth form", href: "/curriculum", description: "Year 1–13 learning, with IllumED Slides for KS1–KS4" },
      {
        title: "GCSE",
        href: "/gcse",
        description: "Years 10–11, with a Year 11 focus",
      },
      {
        title: "A level",
        href: "/a-level",
        description: "Years 12–13 subject routes",
      },
      { title: "BTEC", href: "/btec", description: "Level 2 and 3 by sector" },
      {
        title: "T Levels",
        href: "/t-levels",
        description: "Technical routes with placements",
      },
      {
        title: "Level 2 & 3",
        href: "/level-2-3",
        description: "Functional Skills, Core Maths, EPQ and more",
      },
      {
        title: "All courses",
        href: "/courses",
        description: "Search and filter every course",
      },
    ],
  },
  {
    label: "Practise",
    items: [
      {
        title: "IllumED World",
        href: "/games",
        description: "Join the Open World or a player world, and revise as you play",
      },
      {
        title: "Your dashboard",
        href: "/dashboard",
        description: "Progress by topic and what to revise next",
      },
    ],
  },
  {
    label: "Resources",
    items: [
      {
        title: "Qualification search",
        href: "/qualifications",
        description: "Search the Ofqual register",
      },
      {
        title: "Your next steps",
        href: "/next-steps",
        description: "University, apprenticeships, work experience and events",
      },
      {
        title: "Careers and apprenticeships",
        href: "/careers",
        description: "Explore apprenticeships, T Levels and university routes",
      },
    ],
  },
  {
    label: "Social",
    items: [
      {
        title: "IlluminatEDSocial",
        href: "/social",
        description: "Ask students about sixth form, uni and more",
      },
      {
        title: "Universities",
        href: "/social/universities",
        description: "What students say about each university",
      },
      {
        title: "Community guidelines",
        href: "/social/guidelines",
        description: "How we keep the forum safe",
      },
    ],
  },
  {
    label: "Help",
    items: [
      {
        title: "About IlluminatED",
        href: "/about",
        description: "What we cover and how it works",
      },
      {
        title: "FAQ",
        href: "/faq",
        description: "Exam boards, papers, data and more",
      },
      {
        title: "Your data",
        href: "/your-data",
        description: "What we save and how to delete it",
      },
      {
        title: "Accessibility",
        href: "/accessibility",
        description: "How we make the site usable",
      },
    ],
  },
];

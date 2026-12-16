// Client Resources content: categories and the (placeholder) resource list.
// Photos under /resources/ are MWC's own field and team shots (client Drive).

export const categories = [
  "Brochure",
  "Case Studies",
  "Capability Statements",
  "Workflows",
  "Articles",
] as const;
export type Category = (typeof categories)[number];

/** brochures and case studies are sent after a short form; the rest open directly */
export const gated = (c: Category) => c === "Brochure" || c === "Case Studies";

export type Resource = {
  title: string;
  summary: string;
  category: Category;
  date: string;
  meta: string;
  image: string;
  /** the download's file size (placeholder until the real PDFs are supplied) */
  size?: string;
  /** the PDF itself, once supplied; the download starts from it */
  file?: string;
  /** articles: the address of their page under /client-resources */
  slug?: string;
};

/** where a resource opens: an article's own page, otherwise its file (placeholder) */
export const href = (r: Resource) => (r.slug ? `/client-resources/${r.slug}` : "#");

export const resources: Resource[] = [
  {
    title: "MWC Company Brochure 2026",
    size: "4.8 MB",
    summary:
      "Who we are, the industries we serve and how our project leads support capital programs from planning to closeout.",
    category: "Brochure",
    date: "November 4, 2026",
    meta: "PDF · 12 pages",
    image: "/resources/brochure-2026.jpg",
  },
  {
    title: "Delivering a 230 kV Substation Upgrade on Schedule",
    size: "1.6 MB",
    summary:
      "How owner’s representation kept a utility substation upgrade on track through outages and design changes.",
    category: "Case Studies",
    date: "October 28, 2026",
    meta: "Case study",
    image: "/resources/substation-upgrade-photo.jpg",
  },
  {
    title:
      "What Does an Owner’s Representative Actually Do on a Utility Project?",
    slug: "owners-representative-on-a-utility-project",
    summary:
      "The responsibilities of the role, how it differs from construction management and where it can supplement your team.",
    category: "Articles",
    date: "October 21, 2026",
    meta: "6 min read",
    image: "/resources/owners-rep.jpg",
  },
  {
    title: "Capability Statement: Power Generation",
    summary:
      "Our experience, certifications and past performance across gas, solar and storage generation projects.",
    category: "Capability Statements",
    date: "October 14, 2026",
    meta: "PDF · 2 pages",
    image: "/resources/capability-power.jpg",
  },
  {
    title: "From Kickoff to Closeout: Our Project Workflow",
    summary:
      "The stages, handoffs and checkpoints we follow on every project, and what owners can expect at each one.",
    category: "Workflows",
    date: "September 30, 2026",
    meta: "Workflow",
    image: "/resources/workflow.jpg",
  },
  {
    title: "Restoring a Government Dam’s Spillway Gates",
    size: "2.1 MB",
    summary:
      "Coordinating contractors, regulators and outage windows on a multi-year federal infrastructure project.",
    category: "Case Studies",
    date: "September 23, 2026",
    meta: "Case study",
    image: "/resources/spillway-gates-photo.jpg",
  },
  {
    title: "What Construction Firms Need to Know Before Entering Utility Work",
    slug: "construction-firms-entering-utility-work",
    summary:
      "Documentation, utility coordination and scheduling requirements that affect planning and field execution.",
    category: "Articles",
    date: "September 16, 2026",
    meta: "5 min read",
    image: "/comp1r/res-2.png",
  },
  {
    title: "Capability Statement: Oil & Gas",
    summary:
      "Midstream and downstream project support, from front-end planning through commissioning.",
    category: "Capability Statements",
    date: "September 9, 2026",
    meta: "PDF · 2 pages",
    image: "/resources/capability-oil-gas-photo.jpg",
  },
  {
    title: "Change Order Review Workflow",
    summary:
      "How we review, negotiate and document change orders so scope and cost stay under control.",
    category: "Workflows",
    date: "August 26, 2026",
    meta: "Workflow",
    image: "/resources/change-orders-photo.jpg",
  },
  {
    title: "How Project Leaders Keep Construction Teams Aligned",
    slug: "keeping-construction-teams-aligned",
    summary:
      "Defined responsibilities, regular coordination and documented decisions help teams manage changing field conditions.",
    category: "Articles",
    date: "August 19, 2026",
    meta: "4 min read",
    image: "/resources/team-alignment.jpg",
  },
  {
    title: "Industrial Services Brochure",
    size: "3.2 MB",
    summary:
      "An overview of our support for industrial and commercial facilities, expansions and shutdowns.",
    category: "Brochure",
    date: "August 12, 2026",
    meta: "PDF · 8 pages",
    image: "/resources/industrial-services-photo.jpg",
  },
  {
    title: "How to Read a Project Schedule as an Owner",
    slug: "reading-a-project-schedule-as-an-owner",
    summary:
      "The critical path, the logic behind the dates and the questions that show where a schedule’s risk sits.",
    category: "Articles",
    date: "August 5, 2026",
    meta: "5 min read",
    image: "/resources/project-controls.jpg",
  },
];

// All Services page copy, verbatim from "MWC Website Content 2" (Google Doc
// 1VuwdDmxio7yOoejkj_YUpRWBOS8FNhn3PhC19ocv_0o, section "All Services Page").
// Every draft variant renders from this file: do not edit the words here
// without the client's say-so.

export type Link = { label: string; href: string };
export type Lead = { lead: string; text: string; href?: string };

export const allServices = {
  seo: {
    title: "Project Management Consulting Services | MWC",
    description: "Project management, scheduling, safety and owner’s representation, delivered through eight MWC Workstreams.",
  },

  h1: "Project Management Consulting Services Built on Eight Workstreams",

  quoteTop: {
    quote:
      "MWC helped us move beyond individual project execution into a more mature, scalable delivery model. Their standardized tools, dashboards, and closeout practices improved transparency, audit readiness, and organizational resilience.",
    by: "Operations / PMO Sponsor",
  },

  letter: {
    heading: "Experience Plus a Plan",
    paragraphs: [
      "Large projects can have a steady supply of surprises. A refinery turnaround uncovers corrosion no one expected. Battery containers sit at the port waiting on customs. A manufacturer can’t shut down its line on the day the tie-in was scheduled, and a substation breaker fails testing a week before energization. None of that is unusual. What matters is whether the crew on site has handled it before, and whether the schedule left room to absorb it.",
      "I learned that first inside power plants, then over nearly 30 years in uniform. A strong plan falls apart in inexperienced hands. Seasoned people without one spend their days fighting fires. Put the two together, and the hard days get handled quietly, often before the owner ever hears about them. Your schedule holds its critical path, your budget reflects what the work will actually cost and your crews go home safe.",
      "I hold every MWC project to that standard.",
    ],
    signature: { name: "Andrew Schaaf", role: "Owner and President" },
  },

  workstreams: {
    heading: "The Workstreams Behind Every Service",
    intro:
      "MWC combines experienced project professionals, field oversight and integrated project controls in one team. Eight Workstreams organize that work, each with defined procedures, templates and reports. Your project uses the ones it needs, and they fit together by design, whether you have an established project management office or are building one.",
    items: [
      { lead: "Owner’s Representative", text: "Contractor progress, pay applications, change orders and quality are verified against the contract on your behalf, from bid through closeout.", href: "/services/owners-representative" },
      { lead: "Project Management", text: "Scope, budget, risks and decisions are managed against approved baselines, with leadership briefed on variances and options before they become problems.", href: "/services/project-program-management" },
      { lead: "Project Scheduling", text: "Baseline schedules are built around the critical path and integrated with cost, then updated on a fixed cycle with recovery options when activities slip.", href: "/services/project-controls-scheduling" },
      { lead: "Construction Management", text: "Daily field oversight tracks contractor progress, quality, inspections and documentation through turnover.", href: "/services/construction-management" },
      { lead: "Safety Management", text: "Site-specific safety plans and contractor safety requirements are enforced across every contractor on site.", href: "/services/safety-management" },
      { lead: "Project Coordination", text: "Submittals, action items, permits and decisions are tracked with owners and due dates, so commitments are met.", href: "/services/project-coordination" },
      { lead: "Engineering Services", text: "Designs, constructability and technical issues are reviewed on the owner’s behalf before they reach the field.", href: "/services/engineering-services" },
      { lead: "Technology Project Management", text: "New control systems and software are planned, tested and cut over around your operations.", href: "/services/technology-project-management" },
    ] as Lead[],
    alsoLabel: "Also available:",
    also: [
      { label: "Utility and Interconnection Coordination", href: "/services/utility-interconnection-coordination" },
      { label: "Plant Outage Planning and Management", href: "/services/plant-outage-planning" },
      { label: "Power Plant Decommissioning", href: "/services/power-plant-decommissioning" },
    ] as Link[],
  },

  visibility: {
    heading: "Cost and Schedule Visibility at Every Level",
    intro:
      "Capital planners and project executives need to know where each project stands financially, and why. MWC project controls connect what happens in the field to the numbers leadership reports:",
    items: [
      { lead: "Budget and commitments", text: "Approved budget, committed cost and actual cost are tracked for every project and contract." },
      { lead: "Cost-to-complete forecasting", text: "Forecasts are updated monthly from field progress, not just invoices received." },
      { lead: "Schedule and cost integration", text: "Schedule changes show their cost impact, and cost changes show their schedule impact." },
      { lead: "Change order exposure", text: "Pending and claimed changes are tracked before approval, so leadership sees exposure early." },
      { lead: "Variance reporting", text: "Schedule and budget variances are explained with cause, impact and recovery options." },
      { lead: "Portfolio dashboards", text: "Results roll up from project to program to portfolio for executive and investment committee reporting." },
    ] as Lead[],
  },

  process: {
    heading: "From Kickoff to Closeout",
    steps: [
      { lead: "Start with your definition of success.", text: "Whether it’s the energization date, the approved budget or a clean audit, it’s written down in week one. Scope, schedule and budget baselines are set against it, and every report measures progress from them." },
      { lead: "Walk through the plan together.", text: "Before mobilization, your team and ours step through the baseline schedule, critical path, contractor responsibilities and reporting while questions are still cheap to answer." },
      { lead: "Prepare every contractor.", text: "Each contractor receives a work package, attends a pre-construction meeting and submits an execution plan before mobilizing." },
      { lead: "Work inside your team.", text: "MWC staff use your systems, attend your meetings and report in your formats." },
      { lead: "Keep a steady rhythm.", text: "Field huddles, weekly schedule updates and monthly forecasts of commitments, actuals and cost-to-complete arrive on the same days in the same format. On large programs, that rhythm is how MWC has closed monthly forecasts within hundreds of dollars." },
      { lead: "Raise problems early.", text: "Risks reach you as they appear, with schedule and cost impact and recovery options, so the decision stays yours." },
      { lead: "Hand over complete records.", text: "Punch lists, commissioning records, warranties and as-built documents are closed before turnover, followed by a review of what worked." },
    ] as Lead[],
  },

  work: {
    heading: "See the Work",
    links: [
      { label: "Power Generation", href: "/projects/power-generation" },
      { label: "Solar and Battery Energy Storage", href: "/projects/solar-battery-storage" },
      { label: "Transmission, Distribution and Substations", href: "/projects/transmission-distribution" },
      { label: "Electric Vehicle Charging and Demand-Side Management", href: "/projects/electric-vehicle-charging" },
      { label: "Microgrids", href: "/projects/microgrids" },
      { label: "Commercial and Industrial Projects", href: "/projects/commercial-industrial" },
      { label: "Oil and Gas", href: "/projects/oil-gas" },
    ] as Link[],
  },

  quoteBottom: {
    quote:
      "MWC’s forecasting and project controls capabilities are exceptional. Closing monthly forecasts within hundreds of dollars on large, complex programs is not typical and it has significantly improved our financial confidence and decision-making.",
    by: "Capital Planner / Financial Controls Manager",
  },

  cta: { heading: "Need More Control of Your Next Capital Program?", button: { label: "Scope Your Project", href: "/contact" } },
};

// The 11 service pages' copy, verbatim from "MWC Website Content 3" (Google Doc
// 1hJH0WpabBlwK7fpMS8B26x_0uqlgPW8DzeSjDMvM07A). Do not edit the words here
// without the client's say-so. Each outcome is one sentence in the doc, split
// only so its figure can be set large. Lines the doc marks "[Andrew to supply]"
// are left out until supplied (Technology Project Management).

import type { ScopeFigure } from "../draft6/hairline/HairlineFigure";

type Link = { label: string; href: string };
export type ProjectKey = "power" | "solar" | "ev" | "microgrids" | "td" | "oil" | "government";

export type ServicePageData = {
  slug: string;
  name: string;
  group: "Workstreams" | "Specialized Services";
  seo: { title: string; description: string };
  h1: string;
  sub: string;
  outcomes?: { heading: string; items: [string, string][] };
  story: { heading: string; text: string; alt: string };
  scope: {
    heading: string;
    items?: string[];
    groups?: { label: string; items: string[] }[];
    note?: string;
    /** this page's own figure, made for its heading (./figures) */
    figure: ScopeFigure;
  };
  /** each card has a photo of its own (free stock, Unsplash), chosen for what it says and used nowhere else */
  projects: { heading: string; items: { project: ProjectKey; image: string; text: string }[] };
  download: string;
  cta: string;
  related: { label: string; links: Link[] };
};

/** the project and industry pages the stories point to */
export const PROJECTS: Record<ProjectKey, Link> = {
  power: { label: "Power Generation", href: "/projects/power-generation" },
  solar: { label: "Solar and Battery Energy Storage", href: "/projects/solar-battery-storage" },
  ev: { label: "Electric Vehicle Charging and Demand-Side Management", href: "/projects/electric-vehicle-charging" },
  microgrids: { label: "Microgrids", href: "/projects/microgrids" },
  td: { label: "Transmission, Distribution and Substations", href: "/projects/transmission-distribution" },
  oil: { label: "Oil and Gas", href: "/industries/oil-gas" },
  government: { label: "Government", href: "/industries/government" },
};

const L = {
  owners: { label: "Owner’s Representative", href: "/services/owners-representative" },
  pm: { label: "Project Management", href: "/services/project-management" },
  controls: { label: "Controls and Scheduling", href: "/services/project-controls-scheduling" },
  cm: { label: "Construction Management", href: "/services/construction-management" },
  safety: { label: "Safety Management", href: "/services/safety-management" },
  coordination: { label: "Coordination and Document Control", href: "/services/project-coordination" },
  engineering: { label: "Engineering Services", href: "/services/engineering-services" },
  outage: { label: "Plant Outage Management", href: "/services/plant-outage-planning" },
  interconnection: { label: "Utility Interconnection Coordination", href: "/services/utility-interconnection-coordination" },
  decommissioning: { label: "Power Plant Decommissioning", href: "/services/power-plant-decommissioning" },
};

export const SERVICE_PAGES: ServicePageData[] = [
  {
    slug: "owners-representative",
    name: "Owner’s Representative",
    group: "Workstreams",
    seo: {
      title: "Owner’s Representative Services | MWC",
      description: "Owner’s representative services that verify contractor progress, price and quality. Independent, veteran-led oversight for projects.",
    },
    h1: "Owner’s Representative Services for Capital Projects",
    sub: "Every payment, change order and inspection is checked by someone who answers only to you.",
    outcomes: {
      heading: "Protect Your Project Budget",
      items: [
        ["8.5%", "under authorized budget across $39.7M of sustaining capital work"],
        ["0.6%", "combined variance on 5 projects totaling $9.0M"],
        ["17 projects", "delivered for one owner across two newly acquired plants"],
      ],
    },
    story: {
      heading: "Your Contractor Has a Team on Site. You Should Too.",
      text: "Your engineering, procurement and construction (EPC) contractor reports its progress and prices its changes. With MWC in the field, you pay for verified progress and close every gap long before turnover, when fixes are fastest and least expensive.",
      alt: "Two people in hard hats pointing out work to check on a construction site",
    },
    scope: {
      heading: "Oversight at Every Milestone",
      figure: "milestones",
      items: [
        "Payments released after progress is verified in the field",
        "Change orders reviewed for scope, price and schedule before you sign",
        "Milestone dates enforced against the contract schedule",
        "Installed work checked against your design standards",
        "Reports for your leadership, lenders or investment committee in the format they already use",
        "A complete turnover package with punch lists, warranties and as-built records",
      ],
    },
    projects: {
      heading: "Owner’s Representation on Projects Like Yours",
      items: [
        { project: "power", image: "/services/projects/or-power.jpg", text: "Over 17 sustaining capital projects at two combined cycle plants, including an exhaust upgrade finished about 32% under budget" },
        { project: "solar", image: "/services/projects/or-solar.jpg", text: "Progress verified before each payment, with turnover documentation closed before handover" },
        { project: "microgrids", image: "/services/projects/or-micro.jpg", text: "Dual-feed switchgear and backup generation installed while a critical facility stayed in operation" },
      ],
    },
    download: "Download an Overview",
    cta: "Put Someone on Site Who Works Only for You",
    related: { label: "Related Workstreams", links: [L.cm, L.controls, L.engineering] },
  },
  {
    slug: "project-management",
    name: "Project Management",
    group: "Workstreams",
    seo: {
      title: "Project and Program Management Consulting | MWC",
      description: "Project and program management consulting that turns authorized capital into completed work, with variances reported early with options.",
    },
    h1: "Project and Program Management Consulting for Capital Programs",
    sub: "Your authorized capital becomes on-time completed work.",
    outcomes: {
      heading: "We Have the Capacity to Deliver Your Projects",
      items: [
        ["90%", "of annual authorization put to work, up from 20%"],
        ["30 to 45 days", "for permits, down from three months"],
        ["$60M to $70M", "in program work delivered"],
      ],
    },
    story: {
      // the paragraph that follows the outcomes; it has no heading of its own in the doc
      heading: "",
      text: "Rising electricity demand and regulator-required programs are adding projects faster than you can hire. MWC project and program managers join your team to carry that extra work, keeping budgets on plan and giving leadership early notice of any cost or schedule change while there’s still time to correct it.",
      alt: "Two project managers in hard hats checking plans together on a rooftop",
    },
    scope: {
      heading: "Every Approved Dollar Put to Work on Schedule",
      figure: "budget",
      items: [
        "Scope, budget and risk held to approved baselines",
        "Variance briefings with recovery options, delivered on a fixed cycle",
        "Requests for proposals (RFPs) issued in the prior fiscal year, so contractors start in January",
        "A program management office (PMO) set up or strengthened inside your organization",
        "Portfolio dashboards your executives and regulators can use",
        "Staff who work in your systems and can be funded from the capital budget",
      ],
      note: "Your team keeps the tools, dashboards and closeout practices after the engagement ends.",
    },
    projects: {
      heading: "Programs Delivered for Owners Like You",
      items: [
        { project: "ev", image: "/services/projects/pm-ev.jpg", text: "Over 150 Level 2 chargers and five fast charging sites delivered under one program" },
        { project: "solar", image: "/services/projects/pm-solar.jpg", text: "Permitting cut to 30 to 45 days across a community solar program of about $38M" },
        { project: "power", image: "/services/projects/pm-ash.jpg", text: "A coal ash closure obligation of nearly $500M organized into a 10-year plan with correct co-owner cost shares" },
      ],
    },
    download: "Download the Program Management Overview",
    cta: "Turn Authorizations Into Completed Work",
    related: { label: "Related Workstreams", links: [L.controls, L.coordination, L.cm] },
  },
  {
    slug: "project-controls-scheduling",
    name: "Controls and Scheduling",
    group: "Workstreams",
    seo: {
      title: "Project Controls and Construction Scheduling Services | MWC",
      description: "Critical path scheduling and project controls in Primavera P6 that tie field progress to cost, so monthly forecasts do not slip.",
    },
    h1: "Project Controls and Construction Scheduling Services",
    sub: "Your schedule holds its critical path, and your monthly forecast reflects real progress in the field.",
    outcomes: {
      heading: "Tighten Your Forecast",
      items: [
        ["25+ task orders", "at one plant, grown from a single project controls engagement"],
        ["10-year schedules", "delivered in each federal partner’s required format"],
        ["Monthly updates,", "up from every other month, delivered on time"],
      ],
    },
    story: {
      heading: "One Master Schedule, Every Activity Priced",
      text: "We make sure each contractor’s schedule feeds a single master schedule, and every activity carries its cost. When work shifts in the field, you see the dollar impact that same week and can act while every option is still open.",
      alt: "A laptop on a site workbench showing a phased structural drawing",
    },
    scope: {
      heading: "Numbers Your Finance Team Can Close Against",
      figure: "balance",
      items: [
        "Critical path method (CPM) schedules in Primavera P6 or Microsoft Project, integrated with cost",
        "Every contractor schedule tied into your master schedule",
        "Updates on the same days in the same format, with recovery options when an activity slips",
        "Monthly cost-to-complete forecasts drawn from verified field progress",
        "Pending and claimed change orders visible before approval",
        "Dashboards that roll up by project, program and portfolio",
      ],
    },
    projects: {
      heading: "Schedules Holding on Projects Like Yours",
      items: [
        { project: "power", image: "/services/projects/pc-turbine.jpg", text: "Contractor schedules integrated with a plant’s master outage schedule across turbine overhauls and upgrades" },
        { project: "solar", image: "/services/projects/pc-hydro.jpg", text: "Ten-year pumped storage program schedule updated monthly and delivered on time" },
        { project: "ev", image: "/services/projects/pc-ev.jpg", text: "Integrated schedules, monthly forecasts and accruals supporting the utility’s long-range program forecast" },
      ],
    },
    download: "Download the Controls and Scheduling Overview",
    cta: "Get a Forecast Your Leadership Can Trust",
    related: { label: "Related Workstreams", links: [L.pm, L.owners, L.cm] },
  },
  {
    slug: "construction-management",
    name: "Construction Management",
    group: "Workstreams",
    seo: {
      title: "Construction Management Consulting | MWC",
      description: "Construction management consulting that puts experienced managers in the field every shift verifying progress, quality and claims.",
    },
    h1: "Construction Management Consulting",
    sub: "Experienced construction managers check progress, quality and claims on your site every shift.",
    outcomes: {
      heading: "Strengthen Field Oversight",
      items: [
        ["5 combined cycle projects", "finished inside their outage windows"],
        ["About 32%", "under budget on one exhaust upgrade"],
        ["Same-day reconciliation", "of time and material claims"],
      ],
    },
    story: {
      heading: "Daily Reports Backed by Field Verification",
      text: "With us on site, you receive daily confirmation of that progress, long-lead materials tracked ahead of need and claims settled while the work is fresh, so crews demobilize with the job complete.",
      alt: "Two field managers in high-visibility vests watching an excavator dig",
    },
    scope: {
      heading: "Daily Accountability on Every Shift",
      figure: "shifts",
      items: [
        "Crews aligned each morning on the job of the day",
        "Long-lead equipment tracked against the schedule",
        "Inspections and constructability reviews that resolve issues before installation",
        "Change orders checked against contracted scope",
        "Requests for information (RFIs), submittals and daily logs in Procore kept current",
        "Punch lists and red-lined as-builts verified before you accept the work",
      ],
      note: "Coverage follows your shift plan, including night shift during outages.",
    },
    projects: {
      heading: "Field Oversight on Projects Like Yours",
      items: [
        { project: "power", image: "/services/projects/cm-valve.jpg", text: "An outage that held its schedule after the team changed course on a relief valve repair mid-outage" },
        { project: "microgrids", image: "/services/projects/cm-water.jpg", text: "New switchgear and backup generation installed while a wastewater treatment system kept running" },
        { project: "ev", image: "/services/projects/cm-ev.jpg", text: "Hundreds of sites confirmed in the field before closeout" },
      ],
    },
    download: "Download the Construction Management Overview",
    cta: "Start Mobilization With Oversight in Place",
    related: { label: "Related Workstreams", links: [L.owners, L.safety, L.controls] },
  },
  {
    slug: "safety-management",
    name: "Safety Management",
    group: "Workstreams",
    seo: {
      title: "Construction Safety Management Consultant | MWC",
      description: "Construction safety consultants who enforce your safety program with every contractor on every shift, including nights.",
    },
    h1: "Construction Safety Management for High-Hazard Projects",
    sub: "Every contractor follows your safety program on every shift, and your crews go home safe.",
    outcomes: {
      heading: "Protect Your Crews",
      items: [
        ["Both 12-hour shifts", "covered during turbine overhauls"],
        ["100%", "of coal ash closure team members with 30-hour Occupational Safety and Health Administration (OSHA) training"],
        ["Night shift coverage", "whenever the work requires it"],
      ],
    },
    story: {
      heading: "A Strong Safety Record Across Every Shift",
      text: "Each contractor arrives with its own safety plan but your name is on the site record. We create one standard that covers every contractor, every shift change, every night crew and every subcontractor who joins mid-job.",
      alt: "A crew at work behind scaffolding at dusk",
    },
    scope: {
      heading: "One Safety Standard Across Your Entire Site",
      figure: "hardhats",
      items: [
        "Site-specific plans that control hazards before work begins",
        "Regular inspections confirming OSHA and regulatory compliance",
        "Incidents documented, root causes found and corrective actions closed",
        "Training and personal protective equipment (PPE) enforced daily for every contractor",
        "Environmental monitoring and records kept through closeout",
        "Coverage matched to your shift plan, nights included",
      ],
    },
    projects: {
      heading: "Safe Execution on Projects Like Yours",
      items: [
        { project: "power", image: "/services/projects/sm-night.jpg", text: "Safety management on both 12-hour shifts during turbine overhauls at a supercritical coal plant" },
        { project: "power", image: "/services/projects/sm-haul.jpg", text: "Safe positioning enforced around heavy haul equipment during coal ash closure" },
        { project: "microgrids", image: "/services/projects/sm-switch.jpg", text: "Switchgear cutovers sequenced to keep critical loads energized" },
      ],
    },
    download: "Download the Safety Management Overview",
    cta: "Strengthen Site Safety",
    related: { label: "Related Workstreams", links: [L.cm, L.outage, L.decommissioning] },
  },
  {
    slug: "project-coordination",
    name: "Coordination and Document Control",
    group: "Workstreams",
    seo: {
      title: "Project Coordination and Document Control | MWC",
      description: "Project coordination and document control that keeps permits moving and records audit-ready.",
    },
    h1: "Project Coordination and Document Control Services",
    sub: "Every submittal, permit and decision has an owner and a due date, and your records are ready for audit.",
    outcomes: {
      heading: "Keep Commitments on Track",
      items: [
        ["6 to 8 weeks", "for service requests, down from 12 to 14"],
        ["30 days", "to staff new service areas"],
        ["60 to 120", "active work orders carried by each coordinator"],
      ],
    },
    story: {
      heading: "Every Decision Recorded, Every Drawing Current",
      text: "Your project produces decisions, permits and document revisions every day. Each action item gets an owner and a due date, permits move on schedule and your team always works from the current drawing.",
      alt: "Two site leads in hard hats going over a document together",
    },
    scope: {
      heading: "One Record of Every Commitment on Your Project",
      figure: "logbook",
      items: [
        "One point of contact for your team, contractors and stakeholders",
        "An action log after every meeting, with an owner, due date and status for each item",
        "Permit submittals and inspections scheduled by jurisdiction",
        "Version-controlled drawings, submittals and transmittals",
        "Budget tracking and cost coding to support your controls team",
        "Coordinators trained to your standards through a 90-day plan with quality review",
      ],
    },
    projects: {
      heading: "Coordination on Projects Like Yours",
      items: [
        { project: "td", image: "/services/projects/co-td.jpg", text: "Service request times cut in half during a construction boom" },
        { project: "ev", image: "/services/projects/co-ev.jpg", text: "Permitting and document control across hundreds of program sites" },
        { project: "solar", image: "/services/projects/co-hydro.jpg", text: "One action log shared with every federal partner after every meeting" },
      ],
    },
    download: "Download the Coordination Overview",
    cta: "Keep Every Submittal and Permit Moving",
    related: { label: "Related Workstreams", links: [L.pm, L.controls, L.interconnection] },
  },
  {
    slug: "engineering-services",
    name: "Engineering Services",
    group: "Workstreams",
    seo: {
      title: "Owner’s Engineering Services | MWC",
      description: "Owner’s engineering and design review that resolves design issues before construction begins.",
    },
    h1: "Owner’s Engineering Services and Design Review",
    sub: "Engineers on your side confirm designs are field-ready and evaluate every technical claim before you pay.",
    outcomes: {
      heading: "Reduce Design Risk",
      items: [
        ["20+ years", "of manufacturer field engineering experience among technical advisors"],
        ["Electrical, mechanical, civil and systems", "disciplines covered in one review"],
        ["Standardized piping layouts", "that lower long-term maintenance cost"],
      ],
    },
    story: {
      heading: "Designs Ready for the Field Before Work Begins",
      text: "Your designs come from your contractor’s engineers and the manufacturer. Independent engineers review them before installation, and people who know the equipment as well as the contractor does evaluate every technical claim.",
      alt: "An engineer in a hard hat checking a pump control panel",
    },
    scope: {
      heading: "Independent Review Across Every Discipline",
      figure: "disciplines",
      items: [
        "Electrical: power system, distribution, controls and renewable interconnection",
        "Mechanical: heating, ventilation and air conditioning (HVAC), equipment sizing, piping and systems integration",
        "Civil: grading, drainage, utilities, roads, and water and wastewater, with structural analysis through licensed partners",
        "Systems: interface management, lifecycle cost analysis, and commissioning and startup coordination",
        "Construction phase: field inspection, change order review, performance testing and as-built records",
      ],
      note: "Your owner’s engineer coordinates directly with the engineer of record.",
    },
    projects: {
      heading: "Engineering Review on Projects Like Yours",
      items: [
        { project: "power", image: "/services/projects/en-turbine.jpg", text: "Every claimed change reviewed against contracted scope during turbine overhauls" },
        { project: "microgrids", image: "/services/projects/en-micro.jpg", text: "Dual-feed design coordinated with the serving utility for a critical facility" },
        { project: "solar", image: "/services/projects/en-solar.jpg", text: "One-lines, protection schemes and controls reviewed before construction" },
      ],
    },
    download: "Download the Engineering Services Overview",
    cta: "Request an Independent Design Review",
    related: { label: "Related Workstreams", links: [L.owners, L.outage, L.decommissioning] },
  },
  {
    slug: "technology-project-management",
    name: "Technology Project Management",
    group: "Workstreams",
    seo: {
      title: "Technology Project Management for Utilities | MWC",
      description: "Technology project management for utilities and plants, with cutovers planned around live operations.",
    },
    h1: "Technology Project Management for Utilities and Operating Plants",
    sub: "New control systems and enterprise software go live smoothly while your operations keep running.",
    // "Protect Your Go-Live": [Andrew to supply three outcomes]
    story: {
      heading: "Technology Rollouts Aligned With Live Operations",
      text: "A new control system or customer platform affects crews, regulators and customers on day one. Your information technology (IT), operational technology (OT) and business teams work from one cutover plan with a single owner.",
      alt: "A technician testing network equipment in a rack with a handheld meter",
    },
    scope: {
      heading: "A Cutover Plan With One Owner",
      figure: "handover",
      items: [
        "Decision rights defined across IT, OT and business teams",
        "One schedule for deployments, cutovers and milestones",
        "Risk, cybersecurity and user adoption planned before go-live",
        "Vendor and system integrator commitments tracked against the schedule",
        "Data and configuration control that keeps the project audit-ready",
        "A documented handoff to operations",
      ],
      note: "Your team gains people who already work in PowerPlan, Power BI, PowerClerk, Oracle Customer Care and Billing, Procore and Primavera P6.",
    },
    projects: {
      heading: "Technology Delivery on Projects Like Yours",
      // two more: [Andrew to supply]
      items: [{ project: "ev", image: "/services/projects/te-ev.jpg", text: "Program data, forecasts and field records managed across utility platforms" }],
    },
    download: "Download the Technology Project Management Overview",
    cta: "Plan Your Cutover",
    related: { label: "Related Workstreams", links: [L.pm, L.coordination, L.controls] },
  },
  {
    slug: "plant-outage-planning",
    name: "Plant Outage Management",
    group: "Specialized Services",
    seo: {
      title: "Power Plant Outage Planning and Management | MWC",
      description: "Power plant outage planning and owner-side oversight that protects your return-to-service date.",
    },
    h1: "Power Plant Outage Planning and Management",
    sub: "Your unit returns to service on its scheduled date, and you pay for contracted work.",
    outcomes: {
      heading: "Protect Your Outage Window",
      items: [
        ["5 sustaining capital projects", "finished inside their outage windows"],
        ["Both 12-hour shifts", "covered by owner-side advisors during turbine overhauls"],
        ["25+ task orders", "at one plant, grown from a single engagement"],
      ],
    },
    story: {
      heading: "Every Outage Activity Planned Around Your Restart Date",
      text: "Your outage runs against a return-to-service date. Scope freezes early, parts arrive before teardown and claims are reviewed daily, so the window holds and your unit returns to generation on time.",
      alt: "An MWC advisor in a branded vest walking a unit at a power plant",
    },
    scope: {
      heading: "Owner-Side Control Through Restart",
      figure: "turbine",
      items: [
        "Scope frozen early, so bids and work packages are complete",
        "Long-lead parts identified from prior inspections and ordered before shutdown",
        "Every contractor mobilized with a work package and an execution plan",
        "Contractor schedules tied into your master outage schedule in Primavera P6",
        "Advisors at every shift change and outage meeting, on both shifts",
        "Time and material sheets checked against actual headcount every day",
      ],
      note: "The manufacturer performs the overhaul, and MWC oversees the work on your behalf.",
    },
    projects: {
      heading: "Outages Delivered for Owners Like You",
      items: [
        { project: "power", image: "/services/projects/ou-turbine.jpg", text: "Major and minor turbine overhauls completed inside fixed outage windows at a supercritical coal plant" },
        { project: "power", image: "/services/projects/ou-plant.jpg", text: "Five sustaining capital projects finished within their outage windows at two combined cycle plants" },
        { project: "oil", image: "/services/projects/ou-oil.jpg", text: "One team carries each turnaround through startup, then scales back down" },
      ],
    },
    download: "Download the Outage Management Overview",
    cta: "Plan Your Next Outage",
    related: { label: "Related Services", links: [L.cm, L.safety, L.controls] },
  },
  {
    slug: "utility-interconnection-coordination",
    name: "Utility Interconnection Coordination",
    group: "Specialized Services",
    seo: {
      title: "Utility Interconnection Coordination Services | MWC",
      description: "Utility interconnection coordination that keeps applications, reviews and energization on schedule.",
    },
    h1: "Utility Interconnection and Service Coordination",
    sub: "Your project connects on time, with every application and review worked directly with the serving utility.",
    outcomes: {
      heading: "Move Your Interconnection Forward",
      items: [
        ["6 to 8 weeks", "for service requests, down from 12 to 14"],
        ["35,000", "new meters a year supported in one territory"],
        ["30 days", "to staff new service areas"],
      ],
    },
    story: {
      heading: "Utility Milestones Moving in Step With Construction",
      text: "Applications, protection reviews and service requests follow the utility’s process. Complete submissions reach the utility the first time, and energization lines up with the day your contractor is ready.",
      alt: "A lineworker in a lift working on an overhead line",
    },
    scope: {
      heading: "Energization Kept on Your Schedule",
      figure: "energize",
      groups: [
        {
          label: "For Developers and Facility Owners",
          items: [
            "Applications, interconnection and energization managed with the serving utility",
            "One-lines, protection schemes and controls reviewed before submission",
            "Utility and contractor milestones on one calendar",
          ],
        },
        {
          label: "For Utilities",
          items: [
            "Coordinators completing 10 to 12 field walks a day",
            "Transformers and conductors sized for new load in the field",
            "Line crews, inspectors and electricians scheduled around each request",
          ],
        },
      ],
    },
    projects: {
      heading: "Interconnections Completed for Owners Like You",
      items: [
        { project: "td", image: "/services/projects/ut-td.jpg", text: "Service request times cut in half, and MWC-trained coordinators hired into permanent utility roles" },
        { project: "microgrids", image: "/services/projects/ut-micro.jpg", text: "Dual-feed design and energization coordinated while a treatment system stayed online" },
        { project: "solar", image: "/services/projects/ut-solar.jpg", text: "Interconnection milestones tracked beside construction milestones" },
      ],
    },
    download: "Download the Interconnection Overview",
    cta: "Keep Your Energization Date",
    related: { label: "Related Services", links: [L.coordination, L.cm, L.engineering] },
  },
  {
    slug: "power-plant-decommissioning",
    name: "Power Plant Decommissioning",
    group: "Specialized Services",
    seo: {
      title: "Power Plant Decommissioning Services | MWC",
      description: "Power plant decommissioning oversight with every waste stream tracked and site closure certified.",
    },
    h1: "Power Plant Decommissioning and Demolition Oversight",
    sub: "Your plant retirement closes with every ton accounted for and completion certified on the record.",
    outcomes: {
      heading: "Plan a Clean Closure",
      items: [
        ["230 acres", "demolished to grade under independent oversight"],
        ["19,076 tons", "tracked across 914 truckloads"],
        ["11 storage tank closures", "tracked to completion"],
      ],
    },
    story: {
      heading: "Every Retirement Obligation Closed and Documented",
      text: "A retirement brings abatement, hazardous waste, tank and pond closures, and co-owner cost shares. Every ton is tracked to its destination, and you close the site with records your board and regulators accept.",
      alt: "Aerial view of a power plant’s cooling towers",
    },
    scope: {
      heading: "A Closure You Can Certify",
      figure: "closure",
      items: [
        "Final site condition defined in the plan before demolition begins",
        "Every waste stream verified to its final destination",
        "Tanks, ponds and coal ash units tracked through closure",
        "Costs tracked with correct shares for each co-owner",
        "Demolition contractors held to your site safety program",
        "Monthly reviews and briefings for boards and elected officials",
      ],
      note: "Licensed contractors perform the demolition, and MWC oversees it on your behalf.",
    },
    projects: {
      heading: "Retirements Managed for Owners and Agencies",
      items: [
        { project: "power", image: "/services/projects/de-demo.jpg", text: "Independent oversight of a coal plant demolition for a county board, through certified substantial completion" },
        { project: "power", image: "/services/projects/de-ash.jpg", text: "A coal ash closure obligation of nearly $500M organized into a 10-year plan" },
        { project: "government", image: "/services/projects/de-gov.jpg", text: "Chosen through competitive selection as a county’s independent technical advisor" },
      ],
    },
    download: "Download the Decommissioning Overview",
    cta: "Plan Your Plant Retirement",
    related: { label: "Related Services", links: [L.owners, L.safety, L.engineering] },
  },
];

export const servicePage = (slug: string) => SERVICE_PAGES.find((p) => p.slug === slug);

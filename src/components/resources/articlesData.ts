// Article bodies for /client-resources/[slug]. PLACEHOLDER copy, written to
// sound like MWC so the layout can be judged; replace with the real articles.

export type Block =
  | { p: string }
  | { h2: string }
  | { list: string[] }
  | { quote: string; by?: string }
  | { figure: string; caption: string };

export type ArticleBody = {
  /** read time, shown beside the date */
  read: string;
  blocks: Block[];
};

export const articleBodies: Record<string, ArticleBody> = {
  "owners-representative-on-a-utility-project": {
    read: "6 min read",
    blocks: [
      { p: "Utility capital programs are getting larger, and the teams that own them are not growing at the same pace. An owner’s representative fills the gap between the people who approve a project and the contractors who build it, so decisions get made on time and on the record." },
      { p: "This article walks through what the role covers on a typical substation or distribution project, where it stops, and how to tell whether your team needs one." },
      { h2: "Where the Role Starts" },
      { p: "The work begins before a contractor is selected. The owner’s representative helps set the scope, reviews the schedule and budget for realism, and builds the bid package so that every bidder is pricing the same job." },
      { list: [
        "Scope definition and constructability reviews",
        "Bid package preparation and bid leveling",
        "Schedule and budget baselines the owner can defend",
        "Permitting and right-of-way coordination",
      ] },
      { h2: "During Construction" },
      { p: "Once work starts, the representative is the owner’s eyes in the field. That means daily presence on site, tracking progress against the baseline, reviewing pay applications and change orders, and raising issues while they are still small." },
      { quote: "An owner’s representative usually pays for itself in avoided rework." },
      { figure: "/resources/field-oversight.jpg", caption: "Field oversight during a substation upgrade" },
      { h2: "How It Differs From Construction Management" },
      { p: "A construction manager directs the work. An owner’s representative protects the owner’s interests in it. On smaller programs one firm may do both; on larger ones keeping them separate gives the owner an independent view of cost, schedule and quality." },
      { h2: "When to Bring One In" },
      { p: "If your internal team is stretched across more projects than it can attend in person, if outages and tie-ins have to be sequenced around live operations, or if a single project is large enough to need full-time attention, an owner’s representative usually pays for itself in avoided rework." },
    ],
  },
  "construction-firms-entering-utility-work": {
    read: "5 min read",
    blocks: [
      { p: "Utility work rewards contractors who plan around the utility’s calendar, not their own. Outage windows, switching orders and documentation requirements shape the job as much as the drawings do." },
      { h2: "Documentation Comes First" },
      { p: "Utilities expect a level of record keeping that surprises many commercial builders: daily reports, material traceability, test results and as-builts that match the field to the inch." },
      { list: [
        "Daily reports tied to the schedule activity",
        "Material certifications collected before installation",
        "Test and inspection records signed at each hold point",
        "As-built drawings updated as the work proceeds",
      ] },
      { h2: "Outages Set the Schedule" },
      { p: "An outage is booked weeks or months ahead and cannot slip without cost to the utility and its customers. Work that depends on an outage has to be ready, staffed and inspected before the window opens." },
      { figure: "/resources/project-controls.jpg", caption: "Planning outage windows against the construction schedule" },
      { h2: "Safety Is the Utility’s, Too" },
      { p: "Contractors working near energized equipment follow the utility’s own safety rules on top of their own. Learning those rules early avoids stopped work and failed audits." },
    ],
  },
  "keeping-construction-teams-aligned": {
    read: "4 min read",
    blocks: [
      { p: "Field conditions change faster than meeting schedules. Teams that stay aligned share three habits: clear responsibilities, a regular coordination rhythm and decisions that are written down." },
      { h2: "Name Who Decides" },
      { p: "Every open item needs one owner and one date. A responsibility matrix that is reviewed at each coordination meeting keeps questions from bouncing between the owner, the engineer and the contractor." },
      { h2: "Keep a Weekly Rhythm" },
      { list: [
        "A two-week look-ahead reviewed with the field",
        "An open-items log with owners and due dates",
        "A short written summary sent the same day",
      ] },
      { quote: "Every open item needs one owner and one date." },
      { h2: "Write It Down" },
      { p: "Decisions made in the field are easy to forget and hard to prove. A one-line entry in the decision log, made on the day, saves days of reconstruction when a claim comes later." },
    ],
  },
  "reading-a-project-schedule-as-an-owner": {
    read: "5 min read",
    blocks: [
      { p: "A contractor’s schedule tells you more than the finish date. Read it well and it shows where the risk sits, which activities have no room to slip and whether the plan matches the crews on site." },
      { h2: "Start With the Critical Path" },
      { p: "The critical path is the chain of activities with no float. Any delay there moves the finish date. Ask to see it highlighted, and ask what changed on it since the last update." },
      { h2: "Check the Logic, Not Just the Dates" },
      { list: [
        "Activities without predecessors or successors",
        "Hard constraints that hide real logic",
        "Durations that don’t match the crew size",
        "Float that disappears between updates",
      ] },
      { figure: "/resources/team-alignment.jpg", caption: "A schedule review with the project team" },
      { h2: "Ask for the Story" },
      { p: "Each update should come with a short narrative: what moved, why, and what is being done about it. A schedule without a narrative is a set of dates; with one, it is a plan you can manage." },
    ],
  },
};

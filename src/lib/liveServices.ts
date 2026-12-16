// Service pages the client can see: all of them. Take a slug out to hold its
// page back; it still opens in local development, and shows the 404 page (the
// building site) on the deployed site.
export const LIVE_SERVICES = [
  "owners-representative",
  "project-management",
  "project-controls-scheduling",
  "construction-management",
  "safety-management",
  "project-coordination",
  "engineering-services",
  "technology-project-management",
  "plant-outage-planning",
  "utility-interconnection-coordination",
  "power-plant-decommissioning",
];

/** whether a service page can be opened here */
export const isLiveService = (slug: string) => process.env.NODE_ENV === "development" || LIVE_SERVICES.includes(slug);

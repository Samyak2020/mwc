// Service pages the client can see. The rest are built but held back: they open
// in local development, and on the deployed site they show the 404 page (the
// building site). Add a slug here to publish its page.
export const LIVE_SERVICES = ["owners-representative", "project-management", "project-controls-scheduling", "construction-management"];

/** whether a service page can be opened here */
export const isLiveService = (slug: string) => process.env.NODE_ENV === "development" || LIVE_SERVICES.includes(slug);

import type { Metadata } from "next";
import { NotFoundPage, notFoundMetadata } from "@/components/not-found/NotFoundPage";

// TEMPORARY: lets the client open the 404 page from the nav. To remove it,
// delete this file, the "404" items in SiteNavV2 and MegaMenu, and the path in
// PageTransition.
export const metadata: Metadata = { ...notFoundMetadata, robots: { index: false } };

export default NotFoundPage;

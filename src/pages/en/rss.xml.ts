import type { APIRoute } from "astro";
import { buildRssFeed } from "../../lib/rss";

export const GET: APIRoute = async (context) => {
    return buildRssFeed("en", context.site);
};

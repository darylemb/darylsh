import rss from "@astrojs/rss";
import { getAllPosts } from "./blog";
import { slugifyPostId } from "./blog-ids";
import { SITE, type Lang } from "./seo";

export async function buildRssFeed(lang: Lang, site: URL | undefined) {
    const posts = await getAllPosts(lang);
    const title =
        lang === "es"
            ? "Daryl Mendoza · Blog"
            : "Daryl Mendoza · Blog";
    const description =
        lang === "es"
            ? "Artículos técnicos sobre DevOps, SRE, Kubernetes, Terraform y cloud."
            : "Technical articles on DevOps, SRE, Kubernetes, Terraform, and cloud.";

    return rss({
        title,
        description,
        site: site ?? SITE.siteUrl,
        items: posts.map((post) => ({
            title: post.data.title,
            description: post.data.description,
            pubDate: post.data.pubDate,
            link: `/${lang}/blog/${slugifyPostId(post)}/`,
        })),
        customData: `<language>${lang === "es" ? "es-mx" : "en-us"}</language>`,
    });
}

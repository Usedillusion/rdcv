import type { MetadataRoute } from "next";
import { createClient } from "@/prismicio";
import { SITE_URL } from "@/lib/metadata";

/** Generated from Prismic, so new pages, posts and projects appear automatically. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const client = createClient();
  const [homepage, pages, posts, projects] = await Promise.all([
    client.getSingle("homepage"),
    client.getAllByType("page"),
    client.getAllByType("blog_post"),
    client.getAllByType("project"),
  ]);

  return [homepage, ...pages, ...posts, ...projects]
    .filter((doc) => typeof doc.url === "string" && doc.url.startsWith("/"))
    .map((doc) => ({
      url: new URL(doc.url as string, SITE_URL).toString(),
      lastModified: doc.last_publication_date,
    }));
}

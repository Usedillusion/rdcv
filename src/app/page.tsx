import { Metadata } from "next";
import { SliceZone } from "@prismicio/react";

import { createClient } from "@/prismicio";
import { components } from "@/slices";
import { buildMetadata } from "@/lib/metadata";

export default async function Page() {
  const client = createClient();
  const page = await client.getSingle("homepage");

  return <SliceZone slices={page.data.slices} components={components} />;
}

export async function generateMetadata(): Promise<Metadata> {
  const client = createClient();
  const [page, settings] = await Promise.all([
    client.getSingle("homepage"),
    client.getSingle("settings"),
  ]);

  // The homepage uses the site-level title and description from Settings
  // (the homepage SEO fields only supply its social image).
  return buildMetadata({
    settings,
    images: [page.data.meta_image],
    path: "/",
  });
}

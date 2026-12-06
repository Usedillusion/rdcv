import { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/prismicio";
import { buildMetadata } from "@/lib/metadata";
import ContentBody from "@/components/ContentBody";

type Params = { uid: string };

export default async function Page({ params }: { params: Promise<Params> }) {
  const { uid } = await params;
  const client = createClient();
  const page = await client
    .getByUID("blog_post", uid)
    .catch(() => notFound());



  return (
  <ContentBody page={page}></ContentBody>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { uid } = await params;
  const client = createClient();
  const [page, settings] = await Promise.all([
    client.getByUID("blog_post", uid).catch(() => notFound()),
    client.getSingle("settings"),
  ]);

  return buildMetadata({
    settings,
    title: page.data.meta_title || page.data.title,
    description: page.data.meta_description,
    images: [page.data.meta_image],
    path: `/blog/${uid}`,
    type: "article",
    publishedTime: page.data.date,
  });
}

export async function generateStaticParams() {
  const client = createClient();
  const pages = await client.getAllByType("blog_post");

  return pages.map((page) => {
    return { uid: page.uid };
  });
}

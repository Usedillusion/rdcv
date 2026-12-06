import { Metadata } from "next";
import { notFound } from "next/navigation";
import { SliceZone } from "@prismicio/react";
import { createClient } from "@/prismicio";
import { components } from "@/slices";
import { buildMetadata } from "@/lib/metadata";
type Params = { uid: string };
export default async function Page({ params }: { params: Promise<Params> }) {
  const { uid } = await params;
  const client = createClient();
  const page = await client
    .getByUID("page", uid)
    .catch(() => notFound());
  return <SliceZone slices={page.data.slices} components={components} />;
}
export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { uid } = await params;
  const client = createClient();
  const [page, settings] = await Promise.all([
    client.getByUID("page", uid).catch(() => notFound()),
    client.getSingle("settings"),
  ]);

  return buildMetadata({
    settings,
    title: page.data.meta_title,
    description: page.data.meta_description,
    images: [page.data.meta_image],
    path: `/${uid}`,
  });
}

export async function generateStaticParams() {
  const client = createClient();
  const pages = await client.getAllByType("page");
  return pages.map((page) => {
    return { uid: page.uid };
  });
}

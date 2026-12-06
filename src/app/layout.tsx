import "./globals.css";
import clsx from "clsx";
import type { Metadata } from "next";
import { Urbanist } from "next/font/google";
import { PrismicPreview } from "@prismicio/next";
import { createClient, repositoryName } from "@/prismicio";
import { SITE_URL, buildMetadata } from "@/lib/metadata";

import Footer from "@/components/Footer";
import Header from "@/components/Header";

const urbanist = Urbanist({ subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const client = createClient();
  const settings = await client.getSingle("settings");
  // Site-wide defaults. Every page builds its own full set of metadata, so the
  // canonical URL is deliberately not set here.
  const { alternates: _alternates, ...defaults } = buildMetadata({
    settings,
    path: "/",
  });

  return {
    metadataBase: new URL(SITE_URL),
    ...defaults,
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-GB" className="bg-slate-900">
      <body className={clsx(urbanist.className, "relative min-h-screen")}>
        <Header />
        {children}
        <Footer />
        <PrismicPreview repositoryName={repositoryName} />
      </body>
    </html>
  );
}
import type { Metadata } from "next";
import { asImageSrc, isFilled } from "@prismicio/client";
import type { Content, ImageField } from "@prismicio/client";

export const SITE_URL = "https://www.rdowner.com";
export const DEFAULT_SITE_NAME = "Richard Downer";
export const DEFAULT_DESCRIPTION =
  "Richard Downer's personal site: projects, blog posts and experience.";

/** Open Graph / Twitter images are cropped to the recommended 1.91:1 size. */
function socialImage(...images: Array<ImageField | undefined>) {
  for (const image of images) {
    if (image && isFilled.image(image)) {
      const url = asImageSrc(image, { w: 1200, h: 630, fit: "crop" });
      if (url) {
        return { url, width: 1200, height: 630, alt: image.alt || undefined };
      }
    }
  }
  return undefined;
}

type BuildMetadataArgs = {
  settings: Content.SettingsDocument;
  /** Page title. Omit to use the site-level title on its own. */
  title?: string | null;
  description?: string | null;
  /** Images to try in order; the site-wide OG image is always the last resort. */
  images?: Array<ImageField | undefined>;
  /** Path of the page, used for the canonical URL and og:url. */
  path: string;
  type?: "website" | "article";
  publishedTime?: string | null;
};

/**
 * Builds the metadata shared by every page: title, description, canonical URL,
 * Open Graph and Twitter. Values come from the page's Prismic SEO fields first,
 * then the Settings document, then sensible defaults.
 */
export function buildMetadata({
  settings,
  title,
  description,
  images = [],
  path,
  type = "website",
  publishedTime,
}: BuildMetadataArgs): Metadata {
  const siteName = settings.data.name || DEFAULT_SITE_NAME;
  const siteTitle = settings.data.meta_title || siteName;
  const fullTitle = title ? `${title} | ${siteName}` : siteTitle;
  const desc =
    description || settings.data.meta_description || DEFAULT_DESCRIPTION;
  const image = socialImage(...images, settings.data.og_image);

  return {
    title: title ? { absolute: fullTitle } : { absolute: siteTitle },
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description: desc,
      url: path,
      siteName,
      locale: "en_GB",
      type,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      ...(image ? { images: [image] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: fullTitle,
      description: desc,
      ...(image ? { images: [image.url] } : {}),
    },
  };
}

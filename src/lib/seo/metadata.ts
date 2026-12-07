import type { Metadata } from "next";
import type { ToolDefinition } from "@/types/tool";

export const SITE_NAME = "Product We Use Daily";
export const SITE_SLOGAN = "Get Your Work Done in Seconds.";
export const SITE_TAGLINE = "Simple tools. Instant results. No sign-up.";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://productweusedaily.com";

export function buildToolMetadata(tool: ToolDefinition): Metadata {
  const title = `${tool.name} — Free Online PDF Tool | ${SITE_NAME}`;
  const description = `${tool.shortDescription} Runs locally in your browser with no sign-up and no file uploads.`;
  const canonicalUrl = `${SITE_URL}${tool.route}`;

  return {
    title,
    description,
    keywords: [...tool.keywords, ...tool.aliases, "free pdf tool", "privacy-first pdf"],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      creator: "@Sathish06189501",
    },
  };
}

export function buildToolJsonLd(tool: ToolDefinition) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    description: tool.shortDescription,
    url: `${SITE_URL}${tool.route}`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    author: {
      "@type": "Person",
      name: "Sathish A",
    },
  };
}

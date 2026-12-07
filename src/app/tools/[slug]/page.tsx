import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { PDF_TOOLS, getToolBySlug } from "@/data/tools";
import { ToolRenderer } from "@/features/pdf/ToolRenderer";
import { buildToolJsonLd, buildToolMetadata } from "@/lib/seo/metadata";

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return PDF_TOOLS.filter((t) => t.implemented).map((tool) => ({
    slug: tool.slug,
  }));
}

export async function generateMetadata({ params }: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool || !tool.implemented) {
    return { title: "Tool Not Found | Product We Use Daily" };
  }
  return buildToolMetadata(tool);
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool || !tool.implemented) {
    notFound();
  }

  const jsonLd = buildToolJsonLd(tool);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ToolLayout tool={tool}>
        <ToolRenderer slug={tool.slug} />
      </ToolLayout>
    </>
  );
}

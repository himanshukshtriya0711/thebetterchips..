/** Facts about the page for search engines. */
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  // Escaped, so that no text from the admin panel can close the script tag
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />;
}

/** The path to a page, for the line above its title on Google. */
export const trail = (home: string, ...steps: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Home", ""] as const, ...steps].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${home}${path}` || home })),
});

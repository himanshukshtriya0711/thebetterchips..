/** Facts about the page for search engines. */
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  // Escaped, so that no text from the admin panel can close the script tag
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />;
}

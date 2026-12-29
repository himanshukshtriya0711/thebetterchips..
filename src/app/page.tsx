import JsonLd from "@/components/JsonLd";
import Hero from "@/components/hero/Hero";
import SiteHeader from "@/components/SiteHeader";
import Beliefs from "@/components/sections/Beliefs";
import Footer from "@/components/Footer";
import { Business, Chips, Questions } from "@/components/sections/More";
import Products from "@/components/sections/Products";
import Process from "@/components/sections/Process";
import Roots from "@/components/sections/Roots";
import Reels from "@/components/sections/Reels";
import Story from "@/components/sections/Story";
import { addressOf, getSite, seoFor } from "@/server/site";

export const generateMetadata = () => seoFor("/");

export default async function Home() {
  const site = await getSite(), home = addressOf(site);
  return (
    <>
      <JsonLd data={{
        "@type": "Organization", "@id": `${home}/#brand`, name: "The Better Chips", alternateName: "TBC", url: home, logo: `${home}/icon-512.png`, description: site.seo.pages[0].description,
        email: site.contact.email, telephone: site.contact.phones[0], sameAs: [site.contact.instagram],
        address: { "@type": "PostalAddress", addressRegion: "Uttar Pradesh", addressCountry: "IN" },
        contactPoint: site.contact.phones.map((telephone) => ({ "@type": "ContactPoint", contactType: "customer service", telephone, email: site.contact.email, areaServed: "IN" })),
      }} />
      <JsonLd data={{ "@type": "WebSite", "@id": `${home}/#site`, name: "The Better Chips", alternateName: "TBC", url: home, inLanguage: "en-IN", publisher: { "@id": `${home}/#brand` } }} />
      <JsonLd data={{ "@type": "FAQPage", mainEntity: site.questions.items.map((q) => ({ "@type": "Question", name: q.question, acceptedAnswer: { "@type": "Answer", text: q.answer } })) }} />
      <SiteHeader />
      <main>
        <Hero />
        <Products />
        <Story />
        <Beliefs />
        <Process />
        <Chips />
        <Roots />
        <Reels />
        <Business />
        <Questions />
      </main>
      <Footer />
    </>
  );
}

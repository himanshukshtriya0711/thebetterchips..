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
  const site = await getSite();
  return (
    <>
      <JsonLd data={{ "@type": "Organization", name: "The Better Chips", url: addressOf(site), logo: `${addressOf(site)}/icon.svg`, email: site.contact.email, telephone: site.contact.phones[0], sameAs: [site.contact.instagram] }} />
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

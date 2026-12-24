import Hero from "@/components/hero/Hero";
import SiteHeader from "@/components/SiteHeader";
import Beliefs from "@/components/sections/Beliefs";
import { Business, Chips, Footer, Questions } from "@/components/sections/More";
import Process from "@/components/sections/Process";
import Reels from "@/components/sections/Reels";
import Story from "@/components/sections/Story";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Story />
        <Beliefs />
        <Process />
        <Chips />
        <Reels />
        <Business />
        <Questions />
      </main>
      <Footer />
    </>
  );
}

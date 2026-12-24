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

export default function Home() {
  return (
    <>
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

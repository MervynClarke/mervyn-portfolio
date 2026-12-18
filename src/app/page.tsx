"use client";

import Hero from "@/components/Hero";
import About from "@/components/About";
import Experience from "@/components/Experience";
import Projects from "@/components/Projects";
import RecentWork from "@/components/RecentWork";
import Toolkit from "@/components/Toolkit";
import Impact from "@/components/Impact";
import BeyondWork from "@/components/BeyondWork";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <main id="main-content">
        <Hero />
        <Impact />
        <Projects />
        <RecentWork />
        <Experience />
        <Toolkit />
        <About />
        <BeyondWork />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

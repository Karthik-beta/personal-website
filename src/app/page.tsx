import type { Metadata } from "next";
import { Contact } from "@/components/home/contact";
import { Dawn } from "@/components/home/dawn";
import { Hero } from "@/components/home/hero";
import { OpenSource } from "@/components/home/open-source";
import { Proof } from "@/components/home/proof";
import { Showcase } from "@/components/home/showcase";
import { JsonLd } from "@/components/site/json-ld";
import { NightPage } from "@/components/site/night-page";
import { site } from "@/lib/site";
import { homeStructuredData } from "@/lib/structured-data";

// openGraph replaces the layout's object rather than merging, so repeat the shared fields.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "en_GB", siteName: site.name, url: "/" },
};

export default function Home() {
  return (
    // Night, then day, then night again: the page follows the light (ADR 0038).
    <main id="content">
      <NightPage />
      <JsonLd data={homeStructuredData()} />
      <Hero />
      <Dawn />
      <div data-theme="light" className="bg-paper text-ink">
        <Showcase />
        <Proof />
      </div>
      <Dawn dusk />
      <OpenSource />
      <Contact />
    </main>
  );
}

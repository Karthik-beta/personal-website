import type { Metadata } from "next";
import { Contact } from "@/components/home/contact";
import { Experience } from "@/components/home/experience";
import { Hero } from "@/components/home/hero";
import { Invitation } from "@/components/home/invitation";
import { NotesAndCode } from "@/components/home/notes-and-code";
import { Products } from "@/components/home/products";
import { JsonLd } from "@/components/site/json-ld";
import { site } from "@/lib/site";
import { homeStructuredData } from "@/lib/structured-data";

// openGraph replaces the layout's object rather than merging, so repeat the shared fields.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "en_GB", siteName: site.name, url: "/" },
};

export default function Home() {
  return (
    <main id="content">
      <JsonLd data={homeStructuredData()} />
      <Hero />
      <Products />
      <Invitation />
      <Experience />
      <NotesAndCode />
      <Contact />
    </main>
  );
}

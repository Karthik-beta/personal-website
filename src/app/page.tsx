import type { Metadata } from "next";
import { getImageProps } from "next/image";
import { Suspense } from "react";
import { helloImage } from "@/components/about/hello-image";
import { Contact } from "@/components/home/contact";
import { Dawn } from "@/components/home/dawn";
import { Hero } from "@/components/home/hero";
import { OpenSource } from "@/components/home/open-source";
import { Proof } from "@/components/home/proof";
import { Showcase } from "@/components/home/showcase";
import { JsonLd } from "@/components/site/json-ld";
import { NightPage } from "@/components/site/night-page";
import { WarmUp } from "@/components/site/warm-up";
import { site } from "@/lib/site";
import { homeStructuredData } from "@/lib/structured-data";

// openGraph replaces the layout's object rather than merging, so repeat the shared fields.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "en_GB", siteName: site.name, url: "/" },
};

export default function Home() {
  const { src, srcSet, sizes } = getImageProps({ ...helloImage, alt: "" }).props;
  return (
    // Each section is in a Suspense so that React starts them one at a time, letting taps in between.
    // Night, then day, then night again: the page follows the light (ADR 0038).
    <main id="content">
      <NightPage />
      <JsonLd data={homeStructuredData()} />
      <Hero />
      <Dawn />
      <div data-theme="light" className="bg-paper text-ink">
        <Suspense>
          <Showcase />
        </Suspense>
        <Suspense>
          <Proof />
        </Suspense>
      </div>
      <Dawn dusk />
      <Suspense>
        <OpenSource />
      </Suspense>
      <Suspense>
        <Contact />
      </Suspense>
      <WarmUp image={{ src, srcSet, sizes }} />
    </main>
  );
}

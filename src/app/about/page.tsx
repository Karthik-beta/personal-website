import type { Metadata } from "next";
import { Hours } from "@/components/about/hours";
import { Company, Facts, Hello, Next, Story } from "@/components/about/sections";
import { Chapters } from "@/components/home/chapters";
import { MarginGrid } from "@/components/home/margin-grid";
import { Work } from "@/components/home/work";
import { AskAi, McpConnect } from "@/components/site/ask-ai";
import { CopyEmail } from "@/components/site/copy-email";
import { JsonLd } from "@/components/site/json-ld";
import { Container } from "@/components/ui/container";
import { askAi } from "@/content/ask-ai";
import { home } from "@/content/home";
import { site } from "@/lib/site";
import { aboutStructuredData } from "@/lib/structured-data";

const { searchTitle: title, description } = home.about;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/about" },
  // openGraph and twitter replace the layout's objects rather than merging, so repeat the shared fields.
  openGraph: {
    type: "profile",
    locale: "en_GB",
    siteName: site.name,
    url: "/about",
    title: `${title} | ${site.name}`,
    description,
  },
  twitter: {
    card: "summary_large_image",
    creator: site.x,
    title: `${title} | ${site.name}`,
    description,
  },
};

export default function AboutPage() {
  return (
    <Hours>
      <JsonLd data={aboutStructuredData()} />
      <Hello />
      <Story />
      <Company />
      {/* Its own dark block, so the long read never changes colour under the reader. */}
      <div data-theme="dark" data-at="night" className="bg-paper pb-16 text-ink lg:pb-24">
        <Facts />
        <Chapters />
        <Work />
        <Container>
          <MarginGrid className="border-t border-rule pt-10">
            <div data-track-placement="about_contact" className="grid max-w-[65ch] gap-6">
              <CopyEmail email={site.email} />
              <AskAi copy={askAi.home} />
              <McpConnect />
            </div>
          </MarginGrid>
        </Container>
      </div>
      <Next />
    </Hours>
  );
}

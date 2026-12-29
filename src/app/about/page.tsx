import type { Metadata } from "next";
import { About } from "@/components/home/about";
import { Chapters } from "@/components/home/chapters";
import { MarginGrid } from "@/components/home/margin-grid";
import { Work } from "@/components/home/work";
import { AskAi, McpConnect } from "@/components/site/ask-ai";
import { CopyEmail } from "@/components/site/copy-email";
import { Container } from "@/components/ui/container";
import { askAi } from "@/content/ask-ai";
import { home } from "@/content/home";
import { site } from "@/lib/site";

const { title, description } = home.about;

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
    <main id="content" className="pt-8 pb-16 lg:pt-12 lg:pb-24">
      <About />
      <Chapters />
      <Work />
      <Container>
        <MarginGrid className="border-t border-rule pt-10">
          <div className="grid max-w-[65ch] gap-6">
            <CopyEmail email={site.email} />
            <AskAi copy={askAi.home} />
            <McpConnect />
          </div>
        </MarginGrid>
      </Container>
    </main>
  );
}

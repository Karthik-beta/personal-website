import type { Metadata } from "next";
import { MarginGrid } from "@/components/site/margin-grid";
import { Container } from "@/components/ui/container";
import { TextLink } from "@/components/ui/text-link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What karthik.nz records about visits, and how to opt out.",
  alternates: { canonical: "/privacy" },
  // Kept out of search results: it's here for visitors who look for it, not as a landing page.
  robots: { index: false, follow: true },
};

export default function Privacy() {
  return (
    <main id="content" className="pt-6 pb-8 sm:pt-10">
      <Container>
        <h1 className="mb-8 text-display headline">Privacy</h1>
        <MarginGrid margin="Updated 5 Nov 2026">
          <div className="grid max-w-[65ch] gap-4">
            <p className="text-lg">
              I use three analytics tools to learn which pages and projects people find useful, and
              which posts and ads bring them here, so I can keep improving the site. I never sell
              this data.
            </p>

            <h2 className="mt-6 text-xl headline">Google Analytics</h2>
            <p>
              Google Analytics uses a small cookie to count returning visits. It shows me things
              like which pages get read, which links get clicked and roughly where visitors are
              (country or city). It doesn&rsquo;t tell me who you are. Google doesn&rsquo;t keep IP
              addresses, and the data is deleted after two months.
            </p>
            <p>
              If you&rsquo;d rather not be counted, a content blocker or Google&rsquo;s{" "}
              <TextLink href="https://tools.google.com/dlpage/gaoptout">opt-out add-on</TextLink>{" "}
              turns it off. Google explains how it handles this data in its{" "}
              <TextLink href="https://policies.google.com/technologies/partner-sites">
                partner-sites policy
              </TextLink>
              .
            </p>

            <h2 className="mt-6 text-xl headline">X (Twitter) pixel</h2>
            <p>
              X&rsquo;s pixel uses cookies to tell me whether people who came from my posts or ads
              on X went on to read the site, open the resume or get in touch. X may also use it to
              choose which ads to show you. You can turn that off in your{" "}
              <TextLink href="https://x.com/settings/ads_preferences">X ad preferences</TextLink>,
              and X explains how it uses this data in its{" "}
              <TextLink href="https://x.com/en/privacy">privacy policy</TextLink>.
            </p>

            <h2 className="mt-6 text-xl headline">Cloudflare Web Analytics</h2>
            <p>Cloudflare only counts visits and checks how fast pages load. It uses no cookies.</p>

            <h2 className="mt-6 text-xl headline">Email</h2>
            <p>
              If you email me at <TextLink href={`mailto:${site.email}`}>{site.email}</TextLink>,
              I&rsquo;ll only use your message to reply. Any questions about this page are welcome
              there too.
            </p>
          </div>
        </MarginGrid>
      </Container>
    </main>
  );
}

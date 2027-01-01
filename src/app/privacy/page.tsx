import type { Metadata } from "next";
import { MarginGrid } from "@/components/home/margin-grid";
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
    <main id="content" className="py-16 lg:py-24">
      <Container>
        <MarginGrid margin="Updated 1 Jan 2027">
          <div className="grid max-w-[65ch] gap-4">
            <h1 className="text-3xl font-medium tight-heading">Privacy</h1>
            <p className="text-lg">
              I use three analytics tools to learn which pages and projects people find useful, and
              which posts and ads bring them here, so I can keep improving the site. I never sell
              this data. Google Tag Manager loads the first two, a few seconds after the page.
            </p>

            <h2 className="mt-6 text-xl font-medium tight-heading">Google Analytics</h2>
            <p>
              Google Analytics uses cookies to count returning visits. It shows me things like which
              pages and parts of pages get read, which links and buttons get pressed, and roughly
              where visitors are (country or city). It doesn&rsquo;t tell me who you are. Google
              doesn&rsquo;t keep IP addresses, and the data is deleted after two months.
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
            <p>
              My photo&rsquo;s link, karthik.nz/photo.jpg, is counted too. Each time it&rsquo;s
              opened, my server tells Google Analytics when, which site it was opened from, and
              roughly where (country or city). It uses no cookies and doesn&rsquo;t send your IP
              address. The opt-out add-on can&rsquo;t turn this off, because it only works on pages.
            </p>

            <h2 className="mt-6 text-xl font-medium tight-heading">X (Twitter) pixel</h2>
            <p>
              X&rsquo;s pixel uses cookies to tell me whether people who came from my posts or ads
              on X went on to read the site, open the resume or get in touch. X may also use it to
              choose which ads to show you. You can turn that off in your{" "}
              <TextLink href="https://x.com/settings/ads_preferences">X ad preferences</TextLink>,
              and X explains how it uses this data in its{" "}
              <TextLink href="https://x.com/en/privacy">privacy policy</TextLink>.
            </p>

            <h2 className="mt-6 text-xl font-medium tight-heading">Cloudflare Web Analytics</h2>
            <p>Cloudflare only counts visits and checks how fast pages load. It uses no cookies.</p>

            <h2 className="mt-6 text-xl font-medium tight-heading">Kept in your browser</h2>
            <p>
              If you pick the light or dark theme, your browser remembers it. If you find your own
              light on the home page&rsquo;s Earth, your browser remembers roughly where it is,
              guessed from your time zone. Neither is ever sent to me.
            </p>

            <h2 className="mt-6 text-xl font-medium tight-heading">Email</h2>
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

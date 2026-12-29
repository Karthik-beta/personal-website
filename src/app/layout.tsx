import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk } from "next/font/google";
import { getImageProps } from "next/image";
import { helloImage } from "@/components/about/hello-image";
import { Eggs } from "@/components/eggs/eggs";
import { Analytics } from "@/components/site/analytics";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SkipLink } from "@/components/site/skip-link";
import { OpeningLine } from "@/components/site/opening-line";
import { WarmUp } from "@/components/site/warm-up";
import { caseStudies } from "@/content/case-studies";
import { pageLightScript } from "@/lib/page-light";
import { nav, site } from "@/lib/site";
import "./globals.css";

const familjenGrotesk = Familjen_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-familjen",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  // Site-wide fields only. The canonical URL and og:url belong to each page, and Next fills the
  // og and twitter title and description from the page's own.
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: site.name,
  },
  twitter: {
    card: "summary_large_image",
    creator: site.x,
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e8f0ed" },
    { media: "(prefers-color-scheme: dark)", color: "#07303a" },
  ],
};

// Applies a stored theme choice before first paint, so there is no flash of the wrong theme.
const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  const { src, srcSet, sizes } = getImageProps({ ...helloImage, alt: "" }).props;
  return (
    // data-scroll-behavior: Next.js turns smooth scrolling off while it changes page, so a link
    // from a case study to /#work jumps straight there instead of scrolling the whole home page.
    <html
      lang="en-GB"
      className={familjenGrotesk.variable}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: `${themeScript};${pageLightScript}` }} />
        {/* In the layout, not in metadata: each page's own `alternates` would replace it. */}
        <link
          rel="alternate"
          type="application/rss+xml"
          title={`Notes | ${site.name}`}
          href={`${site.url}/notes/feed.xml`}
        />
      </head>
      <body className="flex min-h-dvh flex-col">
        <SkipLink />
        <OpeningLine />
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
        <Eggs />
        <Analytics />
        <WarmUp
          pages={[
            "/",
            ...nav.map((item) => item.href),
            site.resume,
            ...caseStudies.map((study) => `/work/${study.slug}`),
          ]}
          picture={{ src, srcSet, sizes }}
        />
      </body>
    </html>
  );
}

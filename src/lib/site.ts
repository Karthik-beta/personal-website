// Confirmed facts only (see docs/content, local). Change here, not in components.
export const site = {
  name: "Karthik Parameshwara",
  title: "Karthik Parameshwara | Full-stack software engineer",
  description:
    "Full-stack software engineer who builds products end to end, with a backend focus and 3+ years of experience. Co-founded Pivotr. Available now in Bengaluru or remote in India.",
  url: "https://karthik.nz",
  x: "@K4rthik__",
  email: "karthikparam10@gmail.com",
  // The resume page (ADR 0016); the PDF is downloaded from there.
  resume: "/resume",
  resumePdf: "/resume.pdf",
  resumePdfName: "Karthik_Parameshwara_Resume.pdf",
  repo: "https://github.com/Karthik-beta/personal-website",
  // Public by design: IndexNow proves ownership by fetching public/<key>.txt.
  indexNowKey: "15225cfc06039e2c92109a1d4bed20eb",
  copyrightYear: 2026,
  // ISO dates for search engines (sitemap, structured data). Bump `updated` when the home page's
  // content changes in a way a reader would notice, not for code or styling changes.
  published: "2026-10-27",
  updated: "2026-12-25",
  links: {
    github: "https://github.com/Karthik-beta",
    linkedin: "https://www.linkedin.com/in/karthik-paramesh",
    x: "https://x.com/K4rthik__",
    devto: "https://dev.to/k4rthik_",
    hashnode: "https://hashnode.com/@karthik-beta",
  },
} as const;

/** Main nav: home sections, plus decisions (ADR 0039), open source (0017) and notes (0033). */
export const nav = [
  { href: "/#work", label: "Products" },
  { href: "/decisions", label: "Decisions" },
  { href: "/open-source", label: "Open source" },
  { href: "/notes", label: "Notes" },
  { href: "/#contact", label: "Contact" },
] as const;

/** Marks the nav item for where the reader is: "page" on a page it links to, "true" on a case
 *  study (its link leads to the home page's products, not to the page being read). */
export function navCurrent(href: string, pathname: string) {
  if (href === pathname) return "page";
  if (href === "/notes" && pathname.startsWith("/notes/")) return "true";
  if (href === "/#work" && pathname.startsWith("/work")) return "true";
  return undefined;
}

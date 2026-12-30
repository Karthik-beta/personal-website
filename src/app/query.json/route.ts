import { home } from "@/content/home";
import type { Tables } from "@/lib/eggs/sql";
import { getOpenSource } from "@/lib/open-source";
import { site } from "@/lib/site";

/** The tables behind the "query me" easter egg (ADR 0045): the same facts as the pages. */
export async function GET() {
  const { contributions } = await getOpenSource();
  const tables: Tables = {
    projects: home.work.projects.map(({ title, years, stack, summary, links }) => ({
      name: title,
      years,
      stack: stack.join(", "),
      summary,
      url: new URL(links[0].href, site.url).href,
    })),
    contributions: contributions
      .flatMap(({ repo, pullRequests, reports = [] }) => [
        ...pullRequests.map((pr) => ({
          project: repo,
          kind: "pull request",
          title: pr.title,
          status: pr.state,
          opened: pr.opened,
          url: pr.url,
        })),
        // An issue Karthik also fixed is kept on its pull request, but it is an issue all the same.
        ...pullRequests.flatMap(({ report, state }) =>
          report
            ? [
                {
                  project: repo,
                  kind: "issue",
                  title: report.title,
                  status: state === "merged" ? "fixed" : "open",
                  opened: report.filed,
                  url: report.url,
                },
              ]
            : [],
        ),
        ...reports.map((report) => ({
          project: repo,
          kind: "issue",
          title: report.title,
          status: report.state,
          opened: report.filed,
          url: report.url,
        })),
      ])
      .sort((a, b) => b.opened.localeCompare(a.opened)),
  };
  return Response.json(tables, { headers: { "X-Robots-Tag": "noindex" } });
}

import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/", // /mcp only answers MCP clients (GET is a 405), so crawling it is wasted.
      disallow: ["/styleguide", "/mcp"],
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}

import { expect, test } from "bun:test";
import config from "../../next.config";

test("Google Analytics can send its hits", async () => {
  const rules = await config.headers!();
  const csp = rules.flatMap((rule) => rule.headers).find((h) => h.key.endsWith("Policy"))!.value;
  const allowed = csp.match(/connect-src ([^;]+)/)![1].split(" ");
  // `*.` never covers the bare host, and Analytics uses that one too.
  for (const host of ["analytics.google.com", "region1.analytics.google.com", "www.google.com"]) {
    const sources = [`https://${host}`, `https://*.${host.split(".").slice(1).join(".")}`];
    expect(allowed.some((source) => sources.includes(source))).toBe(true);
  }
});

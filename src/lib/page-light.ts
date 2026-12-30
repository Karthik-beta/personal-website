/**
 * Pages that choose their own light instead of following the visitor's theme (ADR 0038, 0039), as
 * attributes on <html> that globals.css reads. They sit on the root, not found with :has(), which
 * made the browser recheck the whole page every time the hero's count changed.
 */
export const pageLight = {
  "/": { night: "" },
  "/open-source": { night: "" },
  "/hello/bugs": { night: "" },
  "/about": { hour: "dawn" },
} as const;

/** Sets it before the first paint. After a page change, NightPage and Hours do. */
export const pageLightScript = `Object.assign(document.documentElement.dataset,${JSON.stringify(pageLight)}[location.pathname])`;

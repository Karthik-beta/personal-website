/** How long after the page has loaded the tags wait, so they don't compete with the first look. */
const DELAY = 3000;

/** Starts Google Tag Manager once the page has settled (ADR 0044). Its queue is open from the
 *  start, so clicks before then are kept and sent when it loads. */
export function startTagManager(id: string) {
  window.dataLayer ??= [];
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

  const load = () => {
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
  };
  const settle = () =>
    setTimeout(() => {
      // Safari has no requestIdleCallback.
      if ("requestIdleCallback" in window) requestIdleCallback(load, { timeout: 2000 });
      else load();
    }, DELAY);
  if (document.readyState === "complete") settle();
  else window.addEventListener("load", settle, { once: true });
}

type Link = Pick<HTMLAnchorElement, "origin" | "pathname" | "target" | "download">;
type Press = Pick<MouseEvent, "button" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey">;

/** Whether pressing this link takes this tab to another page of the site. Files (/resume.pdf) and
 *  /api/ don't count: the page may stay as it is. */
export function opensAnotherPage(
  link: Link,
  press: Press,
  here: Pick<Location, "origin" | "pathname">,
) {
  if (press.button !== 0 || press.metaKey || press.ctrlKey || press.shiftKey || press.altKey)
    return false;
  if ((link.target && link.target !== "_self") || link.download) return false;
  if (link.origin !== here.origin || link.pathname === here.pathname) return false;
  return !/^\/api\/|\.[a-z0-9]+$/i.test(link.pathname);
}

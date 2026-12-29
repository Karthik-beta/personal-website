import type { getImageProps } from "next/image";

type Connection = { saveData?: boolean; effectiveType?: string };
type Picture = Pick<ReturnType<typeof getImageProps>["props"], "src" | "srcSet" | "sizes">;

/** How much may be fetched before it is asked for: nothing with data saver on or on 2G, pages but
 *  no pictures or films on 3G. */
export function spare(): "all" | "pages" | "nothing" {
  const { connection } = navigator as Navigator & { connection?: Connection };
  const speed = connection?.effectiveType ?? "4g";
  if (connection?.saveData || speed.endsWith("2g")) return "nothing";
  return speed === "4g" ? "all" : "pages";
}

/** Puts a picture in the browser's cache at the size the page would choose. */
export function warmPicture({ src, srcSet, sizes }: Picture) {
  const picture = new Image();
  picture.fetchPriority = "low";
  // `sizes` before `srcset`, or the browser starts on a full-width copy.
  if (sizes) picture.sizes = sizes;
  if (srcSet) picture.srcset = srcSet;
  picture.src = src;
}

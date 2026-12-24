import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/cn";

/** A picture with a dark-theme version, or the same one in both themes. */
export type Picture = {
  src: StaticImageData;
  darkSrc?: StaticImageData;
  alt: string;
  /** For SVGs, which the image optimiser leaves alone. */
  unoptimized?: boolean;
};

/** Both versions are lazy, so the browser only downloads the one on show. */
export function ThemedImage({
  picture: { src, darkSrc, alt, unoptimized },
  sizes,
  className,
}: {
  picture: Picture;
  sizes: string;
  className?: string;
}) {
  const props = { sizes, unoptimized };
  return (
    <>
      <Image {...props} alt={alt} src={src} className={cn(className, darkSrc && "dark:hidden")} />
      {darkSrc && (
        <Image {...props} alt={alt} src={darkSrc} className={cn(className, "hidden dark:block")} />
      )}
    </>
  );
}

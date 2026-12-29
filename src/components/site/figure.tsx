import Image, { type ImageProps, type StaticImageData } from "next/image";
import { skeleton } from "@/lib/skeleton";

type FigureProps = Pick<ImageProps, "src" | "width" | "height" | "unoptimized" | "priority"> & {
  /** Says what the image shows and why it matters, not "screenshot". */
  alt: string;
  caption?: React.ReactNode;
  /** Optional dark-theme version (e.g. a diagram drawn for dark backgrounds). */
  darkSrc?: string | StaticImageData;
};

const imageClasses = "h-auto w-full rounded-media border border-rule bg-surface";

/** A blurred copy of the picture where the build made one, a plain skeleton otherwise. */
const placeholderFor = (src: ImageProps["src"]) =>
  typeof src === "object" && "blurDataURL" in src && src.blurDataURL ? "blur" : skeleton;

export function Figure({ caption, alt, darkSrc, ...image }: FigureProps) {
  const sizes = "(min-width: 1024px) 48rem, 100vw";
  return (
    <figure className="grid gap-2">
      <Image
        {...image}
        alt={alt}
        sizes={sizes}
        placeholder={placeholderFor(image.src)}
        className={darkSrc ? `${imageClasses} dark:hidden` : imageClasses}
      />
      {darkSrc && (
        <Image
          {...image}
          src={darkSrc}
          alt={alt}
          sizes={sizes}
          placeholder={placeholderFor(darkSrc)}
          className={`${imageClasses} hidden dark:block`}
        />
      )}
      {caption && <figcaption className="text-xs text-muted">{caption}</figcaption>}
    </figure>
  );
}

/** Stands in for a screenshot that hasn't been taken yet. Must be replaced before launch. */
export function FigurePlaceholder({ label }: { label: string }) {
  return (
    <figure className="grid gap-2">
      <div className="flex aspect-video items-center justify-center rounded-media border border-dashed border-rule-strong p-6 text-center text-sm text-muted">
        {label}
      </div>
    </figure>
  );
}

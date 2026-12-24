import { cn } from "@/lib/cn";
import { ThemedImage, type Picture } from "./themed-image";

/**
 * A field of a product's colour that runs off one side of the screen (ADR 0038). The page around
 * it sets the colour with `data-product`. `bleed` says which side: products alternate.
 */
export function Stage({
  bleed = "right",
  className,
  children,
}: {
  bleed?: "right" | "left";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "on-field overflow-hidden bg-field text-on-field",
        bleed === "right" ? "ml-edge" : "mr-edge",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** A screenshot set into the field, running off its lower edge and the screen's side. */
export function StageShot({
  picture,
  bleed = "right",
}: {
  picture: Picture;
  bleed?: "right" | "left";
}) {
  return (
    <Stage bleed={bleed} className="h-72 sm:h-96 lg:h-140">
      <div
        className={cn(
          "h-full pt-5 sm:pt-10 lg:pt-14",
          bleed === "right" ? "pl-5 sm:pl-10 lg:pl-14" : "pr-5 sm:pr-10 lg:pr-14",
        )}
      >
        <ThemedImage
          picture={picture}
          sizes="(min-width: 1024px) 90vw, 640px"
          className={cn(
            "h-auto w-full max-w-none min-w-160",
            bleed === "right" ? "rounded-tl-control" : "rounded-tr-control",
          )}
        />
      </div>
    </Stage>
  );
}

/** Diagrams on white cards: they are drawn to be read whole, so nothing runs off the edge. */
export function StageDiagrams({
  pictures,
  bleed = "right",
}: {
  pictures: Picture[];
  bleed?: "right" | "left";
}) {
  return (
    <Stage bleed={bleed}>
      <div
        className={cn(
          "grid gap-3 py-6 sm:gap-5 lg:py-14",
          bleed === "right" ? "px-5 sm:px-10 lg:px-14" : "pr-5 pl-edge sm:pr-10 lg:pr-14",
        )}
      >
        {pictures.map((picture) => (
          <ThemedImage
            key={picture.alt}
            picture={picture}
            sizes="(min-width: 960px) 860px, 100vw"
            className="h-auto w-full max-w-4xl rounded-control bg-paper p-2 sm:p-6"
          />
        ))}
      </div>
    </Stage>
  );
}

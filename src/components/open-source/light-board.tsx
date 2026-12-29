"use client";

import { useState, useSyncExternalStore } from "react";
import { TextLink } from "@/components/ui/text-link";
import { cn } from "@/lib/cn";
import type { Light } from "@/lib/open-source/words";

/** `when` is its status in words: "Merged in 2 days". */
export type BoardLight = Light & { when: string };
export type BoardProject = { name: string; stars: string | null; lights: BoardLight[] };

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/** Every pull request as a light, by project. Pick one to read what it was. */
export function LightBoard({ projects, latest }: { projects: BoardProject[]; latest: string }) {
  const [picked, setPicked] = useState<string | null>(null);
  // A light on the home page links to the same light here.
  const linked = useSyncExternalStore(
    subscribe,
    () => decodeURIComponent(window.location.hash.slice(1)),
    () => "",
  );
  const all = projects.flatMap((project) =>
    project.lights.map((light) => ({ ...light, stars: project.stars })),
  );
  const find = (id: string | null) => all.find((light) => light.id === id);
  const current = find(picked) ?? find(linked) ?? find(latest) ?? all[0];
  if (!current) return null;

  return (
    <div className="grid gap-x-20 gap-y-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <ul className="grid content-start gap-3">
        {projects.map((project) => (
          <li
            key={project.name}
            className="grid gap-x-4 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-center"
          >
            <span className={cn(project.name === current.project ? "text-ink" : "text-muted")}>
              {project.name}
            </span>
            <span className="-ml-1 flex flex-wrap">
              {project.lights.map((light) => (
                <button
                  key={light.id}
                  id={light.id}
                  type="button"
                  aria-pressed={light.id === current.id}
                  aria-label={`${light.title}. ${light.when}`}
                  title={light.title}
                  onClick={() => setPicked(light.id)}
                  className="group grid size-10 cursor-pointer scroll-mt-56 place-items-center rounded-full md:scroll-mt-24"
                >
                  <span
                    className={cn(
                      "size-6 rounded-full outline-offset-3 outline-ink transition-[scale] duration-150 group-hover:scale-115 group-aria-pressed:outline-2",
                      light.merged ? "bg-lit" : "border-2 border-lit",
                    )}
                  />
                </button>
              ))}
            </span>
          </li>
        ))}
      </ul>
      {/* Stays in view while a long list of lights scrolls: at the side, or above them on
          phones, where the strip over it hides the lights passing behind. */}
      <div
        aria-live="polite"
        className="sticky top-12 z-10 order-first grid min-h-44 content-start justify-items-start gap-2 self-start border-b border-rule bg-paper py-4 before:absolute before:inset-x-0 before:bottom-full before:h-12 before:bg-paper md:top-24 md:order-none md:border-b-0 md:py-0 md:before:hidden"
      >
        <p className="text-sm text-muted">
          {current.project}
          {current.stars && ` (${current.stars})`}
        </p>
        <p className="text-xl font-medium tight-title">{current.title}</p>
        <p className="text-muted">{current.when}</p>
        <TextLink href={current.url} data-track="pr_link">
          Read it on GitHub
        </TextLink>
      </div>
    </div>
  );
}

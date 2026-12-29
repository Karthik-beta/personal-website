"use client";

import { useState } from "react";
import { Container } from "@/components/ui/container";
import { TrackView } from "@/components/site/track-view";
import { TextLink } from "@/components/ui/text-link";
import { home } from "@/content/home";
import { cn } from "@/lib/cn";
import { createPlayer } from "@/lib/motion/player";
import { createTiles } from "@/lib/motion/tiles";
import { PauseButton } from "./pause-button";
import { usePlayer } from "./use-player";

const ZOOM = 3600;

/** The projects as one endless zoom. It plays by itself; a picked project stays on screen. */
export function Showcase() {
  const { title, picture, projects } = home.showcase;
  const [current, setCurrent] = useState(0);
  const { canvas, player, running } = usePlayer((canvas, onRunning) =>
    createPlayer({
      canvas,
      count: projects.length,
      zoom: ZOOM,
      hold: 2600,
      start: ZOOM * 0.45,
      draw: createTiles(),
      onPicture: setCurrent,
      onRunning,
    }),
  );

  return (
    <section
      id="work"
      aria-labelledby="work-title"
      data-track-placement="home_projects"
      className="pb-16 lg:pb-28"
    >
      <Container className="grid items-center gap-x-16 gap-y-8 md:grid-cols-[1.15fr_1fr] lg:gap-x-24">
        <canvas
          ref={canvas}
          role="img"
          aria-label={picture}
          className="h-[88vw] w-full md:h-[min(44vw,40rem)]"
        />
        <div>
          <h2 id="work-title" className="max-w-[9em] text-3xl font-medium tight-heading">
            {title}
            <TrackView event="section_view" params={{ placement: "home_projects" }} />
          </h2>
          <ul className="mt-8 grid justify-items-start">
            {projects.map((project, i) => (
              <li key={project.name} className="flex items-center gap-6">
                <button
                  type="button"
                  aria-pressed={i === current}
                  data-track="demo_use"
                  onClick={() => player.current?.show(i)}
                  className="group flex min-h-10 cursor-pointer items-center gap-3 text-xl font-medium tight-title text-muted transition-colors duration-300 hover:text-ink aria-pressed:text-ink"
                >
                  <span
                    aria-hidden
                    className="size-4 rounded-mark bg-unlit transition-colors duration-300 group-aria-pressed:bg-lit group-aria-pressed:outline-[1.5px] group-aria-pressed:outline-ink"
                  />
                  {project.name}
                </button>
                {i === projects.length - 1 && (
                  <PauseButton running={running} onClick={() => player.current?.toggle()} />
                )}
              </li>
            ))}
          </ul>
          {/* Every caption keeps its place in one cell, so changing project moves nothing. */}
          <div className="mt-5 grid max-w-[26rem]">
            {projects.map((project, i) => (
              <div
                key={project.name}
                className={cn(
                  "col-start-1 row-start-1 grid content-start justify-items-start gap-2",
                  i !== current && "invisible",
                )}
              >
                <p className="text-muted">{project.text}</p>
                <TextLink
                  href={project.link.href}
                  data-track={
                    project.link.href.startsWith("/work/") ? "case_study_open" : undefined
                  }
                >
                  {project.link.label}
                </TextLink>
              </div>
            ))}
          </div>
          <p className="mt-6">
            <TextLink href="/about#work">See everything I’ve built</TextLink>
          </p>
        </div>
      </Container>
    </section>
  );
}

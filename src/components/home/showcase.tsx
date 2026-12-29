"use client";

import { getImageProps } from "next/image";
import { useState } from "react";
import { FilmPlayer } from "@/components/site/film-player";
import { TrackView } from "@/components/site/track-view";
import { Container } from "@/components/ui/container";
import { Photo } from "@/components/ui/photo";
import { TextLink } from "@/components/ui/text-link";
import { films } from "@/content/films";
import { home } from "@/content/home";
import { cn } from "@/lib/cn";
import { warmFilm } from "@/lib/film-stream";
import { spare, warmPicture } from "@/lib/warm";

const sizes = "(min-width: 1280px) 54rem, (min-width: 1024px) calc(100vw - 27rem), 100vw";

/** Gets a film ready before it is picked or its turn comes. */
function warm(slug: keyof typeof films) {
  if (spare() !== "all") return;
  const { thumbnail } = films[slug];
  warmPicture(getImageProps({ src: thumbnail, alt: "", fill: true, sizes }).props);
  warmFilm(slug);
}

/** The product films as one playlist: each starts the next, and a picked one plays at once. */
export function Showcase() {
  const { title, projects, next } = home.showcase;
  const [playing, setPlaying] = useState({ index: 0, picked: false });
  const [sound, setSound] = useState(false);
  const project = projects[playing.index];

  return (
    <section
      id="work"
      aria-labelledby="work-title"
      data-track-placement="home_projects"
      className="pb-16 lg:pb-28"
    >
      <Container>
        <h2 id="work-title" className="max-w-[9em] text-3xl font-medium tight-heading">
          {title}
          <TrackView event="section_view" params={{ placement: "home_projects" }} />
        </h2>
        <div className="mt-8 grid gap-x-8 gap-y-5 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_19rem]">
          <FilmPlayer
            key={project.film}
            film={films[project.film]}
            name={project.name}
            sizes={sizes}
            onStart={() => warm(projects[(playing.index + 1) % projects.length].film)}
            sound={sound}
            picked={playing.picked}
            onSound={() => setSound(true)}
            onEnded={() =>
              setPlaying(({ index, picked }) => ({ index: (index + 1) % projects.length, picked }))
            }
            className="max-lg:-mx-5 max-lg:rounded-none sm:max-lg:-mx-8"
          />
          <ul className="flex snap-x gap-3 overflow-x-auto p-1 max-lg:-mx-5 max-lg:scroll-px-5 max-lg:px-5 sm:max-lg:-mx-8 sm:max-lg:scroll-px-8 sm:max-lg:px-8 lg:grid lg:content-between lg:gap-2">
            {projects.map(({ name, film }, i) => (
              <li key={name} className="w-40 shrink-0 snap-start lg:w-auto">
                <button
                  type="button"
                  aria-pressed={i === playing.index}
                  data-track="demo_use"
                  onPointerEnter={() => warm(film)}
                  onFocus={() => warm(film)}
                  onClick={() => setPlaying({ index: i, picked: true })}
                  className="group grid w-full cursor-pointer gap-2 text-left lg:grid-cols-[7.5rem_1fr] lg:items-center lg:gap-4"
                >
                  <span className="relative block aspect-video overflow-hidden rounded-band outline-offset-2 outline-lit group-aria-pressed:outline-3">
                    <Photo
                      src={films[film].thumbnail}
                      alt=""
                      fill
                      sizes="10rem"
                      className="object-cover transition-[scale] duration-300 group-hover:scale-105 motion-reduce:transition-none"
                    />
                  </span>
                  <span className="grid">
                    <span className="font-medium">{name}</span>
                    <span className="text-xs text-muted">{films[film].title}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {/* Every caption keeps its place in one cell, so changing film moves nothing. */}
          <div className="grid max-w-[36rem]">
            {projects.map(({ name, text, link }, i) => (
              <div
                key={name}
                className={cn(
                  "col-start-1 row-start-1 grid content-start justify-items-start gap-2",
                  i !== playing.index && "invisible",
                )}
              >
                <p>{text}</p>
                <TextLink
                  href={link.href}
                  data-track={link.href.startsWith("/work/") ? "case_study_open" : undefined}
                >
                  {link.label}
                </TextLink>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-12 max-w-[24em] text-xl font-medium tight-title">{next.text}</p>
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          <TextLink href={next.link.href}>{next.link.label}</TextLink>
          <TextLink href="/about#work">See everything I’ve built</TextLink>
        </p>
      </Container>
    </section>
  );
}

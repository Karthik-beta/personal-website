import Image from "next/image";
import { FactsRow } from "@/components/site/facts-row";
import { Container } from "@/components/ui/container";
import { home } from "@/content/home";
import { MarginGrid } from "./margin-grid";
import photo from "../../../assets/photo/karthik-parameshwara-square.jpg";

/** The top of the About page: the short version, then the facts a recruiter looks for. */
export function About() {
  const { about, facts } = home;
  return (
    <Container className="pb-16 lg:pb-24">
      <MarginGrid
        margin={
          <Image
            src={photo}
            alt={about.photoAlt}
            sizes="(min-width: 768px) 160px, 128px"
            placeholder="blur"
            className="size-32 rounded-full md:size-40"
          />
        }
      >
        <div className="grid max-w-[65ch] gap-6">
          <h1 className="text-3xl font-medium tight-heading">{about.title}</h1>
          <p className="text-lg">{about.story}</p>
          <FactsRow items={[...facts, ...about.details]} className="@4xl:grid-cols-2" />
        </div>
      </MarginGrid>
    </Container>
  );
}

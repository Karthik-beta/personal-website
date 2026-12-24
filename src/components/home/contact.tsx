import Image from "next/image";
import { AskAi, McpConnect } from "@/components/site/ask-ai";
import { CopyEmail } from "@/components/site/copy-email";
import { LocalTime } from "@/components/site/local-time";
import { Container } from "@/components/ui/container";
import { askAi } from "@/content/ask-ai";
import { home } from "@/content/home";
import { site } from "@/lib/site";
import { getWorkingPeriods } from "@/lib/working-hours";
import photo from "../../../assets/photo/karthik-parameshwara-square.jpg";

/** The ask, a face, and whether it's a good time: the clock and working hours (ADR 0034). */
export async function Contact() {
  const { contact } = home;
  const periods = await getWorkingPeriods();
  return (
    <section id="contact" aria-labelledby="contact-title" className="pt-16 lg:pt-26">
      <Container className="grid items-center gap-x-14 gap-y-7 md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="grid gap-4 max-md:order-2">
          <h2 id="contact-title" className="text-2xl headline">
            {contact.title}
          </h2>
          <p>{contact.lead}</p>
          <CopyEmail email={site.email} />
          <div>
            <LocalTime periods={periods} />
          </div>
        </div>
        <Image
          src={photo}
          alt={contact.photoAlt}
          sizes="(min-width: 768px) 208px, 128px"
          placeholder="blur"
          className="size-32 rounded-control md:size-52"
        />
        <div className="grid max-w-[65ch] gap-3 border-t border-rule pt-6 text-sm max-md:order-3 md:col-span-full">
          <AskAi copy={askAi.home} />
          <McpConnect />
        </div>
      </Container>
    </section>
  );
}

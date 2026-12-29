import Image from "next/image";
import { CopyEmail } from "@/components/site/copy-email";
import { LocalTime } from "@/components/site/local-time";
import { TrackView } from "@/components/site/track-view";
import { Container } from "@/components/ui/container";
import { TextLink } from "@/components/ui/text-link";
import { home } from "@/content/home";
import { site } from "@/lib/site";
import { getWorkingPeriods } from "@/lib/working-hours";
import photo from "../../../assets/photo/karthik-parameshwara-square.jpg";

export async function Contact() {
  const { contact, about } = home;
  const periods = await getWorkingPeriods();
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      data-track-placement="home_contact"
      className="pb-16 lg:pb-24"
    >
      <Container className="grid items-end gap-x-16 gap-y-8 md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="order-1 grid gap-6 md:order-none">
          <h2 id="contact-title" className="max-w-[12em] text-3xl font-medium tight-heading">
            {contact.title}
            <TrackView event="section_view" params={{ placement: "home_contact" }} />
          </h2>
          <p className="max-w-[33rem]">{contact.lead}</p>
          <p className="max-w-[33rem] text-muted">{contact.role}</p>
          <CopyEmail email={site.email} />
          <ul className="flex flex-wrap gap-x-6 gap-y-3">
            {[
              { label: contact.actions.resume, href: site.resume },
              { label: contact.actions.github, href: site.links.github },
              { label: contact.actions.linkedin, href: site.links.linkedin },
              { label: contact.actions.x, href: site.links.x },
            ].map((link) => (
              <li key={link.label}>
                <TextLink href={link.href}>{link.label}</TextLink>
              </li>
            ))}
          </ul>
          <div>
            <LocalTime periods={periods} />
          </div>
        </div>
        <Image
          src={photo}
          alt={about.photoAlt}
          sizes="(min-width: 768px) 220px, 130px"
          placeholder="blur"
          className="size-32 rounded-full md:size-55"
        />
      </Container>
    </section>
  );
}

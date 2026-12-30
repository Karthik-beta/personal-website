import type { Metadata } from "next";
import { CopyEmail } from "@/components/site/copy-email";
import { buttonClasses, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Photo } from "@/components/ui/photo";
import { TextLink } from "@/components/ui/text-link";
import { hello, helloWords, messageLink, type HelloKey } from "@/content/hello";
import { home } from "@/content/home";
import { site } from "@/lib/site";
import photo from "../../../assets/photo/karthik-parameshwara-square.jpg";

export const helloMetadata = (key: HelloKey): Metadata => ({
  title: hello[key].title,
  description: site.description,
  alternates: { canonical: `/hello/${key}` },
  // For people who come from an ad: the same facts are on pages that search engines do list.
  robots: { index: false, follow: true },
});

/** A page an ad opens (ADR 0051): who, the claim, the proof and how to reply, on one phone screen. */
export function HelloPage({ ad, children }: { ad: HelloKey; children: React.ReactNode }) {
  const { title, placement, message, more, links } = hello[ad];
  return (
    <main id="content" data-track-placement={placement} className="pt-4 pb-16 lg:pt-12 lg:pb-24">
      <Container className="grid gap-x-16 lg:grid-cols-2">
        <div className="grid content-start gap-5">
          <div className="flex items-center gap-3">
            <Photo
              src={photo}
              alt={home.about.photoAlt}
              sizes="56px"
              loading="eager"
              className="size-14 rounded-full"
            />
            <p className="text-sm">
              <strong className="block text-base font-semibold">{site.name}</strong>
              {helloWords.role}
            </p>
          </div>
          <h1 className="max-w-[13em] text-3xl font-medium tight-heading">{title}</h1>
        </div>
        <div className="mt-5 lg:row-span-2 lg:mt-0">{children}</div>
        <div className="mt-5 flex flex-wrap items-center gap-3 self-start">
          <a
            href={messageLink(message)}
            target="_blank"
            rel="noopener noreferrer"
            data-track="dm_click"
            className={buttonClasses("primary")}
          >
            {helloWords.message}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <ButtonLink href={site.resume} variant="quiet">
            {helloWords.resume}
          </ButtonLink>
        </div>
        <div className="mt-12 grid max-w-[33rem] gap-4 lg:col-span-2 lg:mt-20">
          {more.map((part) =>
            typeof part === "string" ? (
              <p key={part}>{part}</p>
            ) : (
              <section key={part.title} className="mt-4 grid gap-2">
                <h2 className="text-xl font-medium tight-heading">{part.title}</h2>
                <p>{part.text}</p>
              </section>
            ),
          )}
          {links.map((link) => (
            <p key={link.href}>
              <TextLink href={link.href}>{link.label}</TextLink>
            </p>
          ))}
          <h2 className="mt-10 text-xl font-medium tight-heading">{helloWords.closing}</h2>
          <CopyEmail email={site.email} />
        </div>
      </Container>
    </main>
  );
}

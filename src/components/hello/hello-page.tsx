import type { Metadata } from "next";
import { CopyEmail } from "@/components/site/copy-email";
import { buttonClasses, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Photo } from "@/components/ui/photo";
import { hello, helloWords, messageLink, type HelloKey } from "@/content/hello";
import { home } from "@/content/home";
import { cn } from "@/lib/cn";
import { site } from "@/lib/site";
import photo from "../../../assets/photo/karthik-parameshwara-square.jpg";

export const helloMetadata = (key: HelloKey): Metadata => ({
  title: hello[key].title,
  description: site.description,
  alternates: { canonical: `/hello/${key}` },
  // For people who come from an ad: the same facts are on pages that search engines do list.
  robots: { index: false, follow: true },
});

function HelloPerson() {
  return (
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
  );
}

function HelloActions({ message, className }: { message: string; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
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
  );
}

/** The shell of a page an ad opens (ADR 0051): the claim and the message button first, email last. */
export function HelloShell({
  ad,
  children,
  aside,
}: {
  ad: "bugs" | "speed";
  children: React.ReactNode;
  /** Beside the email, at the end. */
  aside: React.ReactNode;
}) {
  const { title, placement, message, intro } = hello[ad];
  return (
    <main id="content" data-track-placement={placement} className="pt-4 pb-16 lg:pt-10 lg:pb-24">
      <Container className="grid gap-14 lg:gap-20">
        <div className="grid items-end gap-x-16 gap-y-5 lg:grid-cols-[3fr_2fr]">
          <div className="grid gap-5 lg:gap-8">
            <HelloPerson />
            <h1 className="max-w-[13em] text-3xl font-medium tight-heading">{title}</h1>
          </div>
          <div className="grid gap-5">
            <p>{intro}</p>
            <HelloActions message={message} />
          </div>
        </div>
        {children}
        <div className="grid gap-x-16 gap-y-12 border-t border-rule pt-8 lg:grid-cols-[3fr_2fr]">
          <section className="grid max-w-[38rem] content-start gap-3">{aside}</section>
          <section className="grid content-start gap-3">
            <h2 className="text-xl font-medium tight-heading">{helloWords.closing}</h2>
            <CopyEmail email={site.email} />
          </section>
        </div>
      </Container>
    </main>
  );
}

/** Three short explanations side by side. */
export function HelloPoints({
  title,
  items,
}: {
  title: string;
  items: readonly { title: string; text: string }[];
}) {
  return (
    <section>
      <h2 className="text-2xl font-medium tight-heading">{title}</h2>
      <div className="mt-6 grid gap-x-12 gap-y-8 lg:grid-cols-3">
        {items.map((item) => (
          <div key={item.title} className="max-w-[33rem]">
            <h3 className="text-xl font-medium tight-heading">{item.title}</h3>
            <p className="mt-2">{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/** A page an ad opens (ADR 0051): who, the claim, the proof and how to reply, on one phone screen. */
export function HelloPage({ ad, children }: { ad: "footnotes"; children: React.ReactNode }) {
  const { title, placement, message, more } = hello[ad];
  return (
    <main id="content" data-track-placement={placement} className="pt-4 pb-16 lg:pt-12 lg:pb-24">
      <Container className="grid gap-x-16 lg:grid-cols-2">
        <div className="grid content-start gap-5">
          <HelloPerson />
          <h1 className="max-w-[13em] text-3xl font-medium tight-heading">{title}</h1>
        </div>
        <div className="mt-5 lg:row-span-2 lg:mt-0">{children}</div>
        <HelloActions message={message} className="mt-5 self-start" />
        <div className="mt-12 grid max-w-[33rem] gap-4 lg:col-span-2 lg:mt-20">
          {more.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <h2 className="mt-10 text-xl font-medium tight-heading">{helloWords.closing}</h2>
          <CopyEmail email={site.email} />
        </div>
      </Container>
    </main>
  );
}

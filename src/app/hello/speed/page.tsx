import { HelloActions, helloMetadata, HelloPerson } from "@/components/hello/hello-page";
import { ThreadRuns } from "@/components/hello/thread-runs";
import { CopyEmail } from "@/components/site/copy-email";
import { Container } from "@/components/ui/container";
import { TextLink } from "@/components/ui/text-link";
import { hello, helloWords } from "@/content/hello";
import { site } from "@/lib/site";

export const metadata = helloMetadata("speed");

const { title, placement, message, intro, broke, next } = hello.speed;

export default function Page() {
  return (
    <main id="content" data-track-placement={placement} className="pt-4 pb-16 lg:pt-10 lg:pb-24">
      <Container className="grid gap-14 lg:gap-20">
        <div className="grid items-end gap-x-16 gap-y-5 lg:grid-cols-[3fr_2fr]">
          <div className="grid gap-5 lg:gap-8">
            <HelloPerson />
            <h1 className="text-3xl font-medium tight-heading">{title}</h1>
          </div>
          <div className="grid gap-5">
            <p>{intro}</p>
            <HelloActions message={message} />
          </div>
        </div>
        <ThreadRuns />
        <section aria-labelledby="broke">
          <h2 id="broke" className="text-2xl font-medium tight-heading">
            {broke.title}
          </h2>
          <div className="mt-6 grid gap-x-12 gap-y-8 lg:grid-cols-3">
            {broke.items.map((item) => (
              <div key={item.title} className="max-w-[33rem]">
                <h3 className="text-xl font-medium tight-heading">{item.title}</h3>
                <p className="mt-2">{item.text}</p>
              </div>
            ))}
          </div>
        </section>
        <div className="grid gap-x-16 gap-y-12 border-t border-rule pt-8 lg:grid-cols-[3fr_2fr]">
          <section className="grid max-w-[38rem] content-start gap-3">
            <h2 className="text-xl font-medium tight-heading">{next.title}</h2>
            <p>{next.text}</p>
            <p>
              <TextLink href={next.link.href}>{next.link.label}</TextLink>
            </p>
          </section>
          <section className="grid content-start gap-3">
            <h2 className="text-xl font-medium tight-heading">{helloWords.closing}</h2>
            <CopyEmail email={site.email} />
          </section>
        </div>
      </Container>
    </main>
  );
}

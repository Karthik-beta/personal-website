import { helloMetadata, HelloPoints, HelloShell } from "@/components/hello/hello-page";
import { ThreadRuns } from "@/components/hello/thread-runs";
import { TextLink } from "@/components/ui/text-link";
import { hello } from "@/content/hello";

export const metadata = helloMetadata("speed");

const { broke, next } = hello.speed;

export default function Page() {
  return (
    <HelloShell
      ad="speed"
      aside={
        <>
          <h2 className="text-xl font-medium tight-heading">{next.title}</h2>
          <p>{next.text}</p>
          <p>
            <TextLink href={next.link.href}>{next.link.label}</TextLink>
          </p>
        </>
      }
    >
      <ThreadRuns />
      <HelloPoints {...broke} />
    </HelloShell>
  );
}

import { helloMetadata, HelloPoints, HelloShell } from "@/components/hello/hello-page";
import { PlantedBugs } from "@/components/hello/planted-bugs";
import { NightPage } from "@/components/site/night-page";
import { hello } from "@/content/hello";

export const metadata = helloMetadata("bugs");

const { missed, how } = hello.bugs;

export default function Page() {
  return (
    <HelloShell
      ad="bugs"
      aside={
        <>
          <h2 className="text-xl font-medium tight-heading">{missed.title}</h2>
          {missed.text.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </>
      }
    >
      <NightPage />
      <PlantedBugs />
      <HelloPoints {...how} />
    </HelloShell>
  );
}

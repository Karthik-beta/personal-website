import { HelloPage, helloMetadata } from "@/components/hello/hello-page";
import { PlantedBugs } from "@/components/hello/planted-bugs";
import { NightPage } from "@/components/site/night-page";

export const metadata = helloMetadata("bugs");

export default function Page() {
  return (
    <HelloPage ad="bugs">
      <NightPage />
      <PlantedBugs />
    </HelloPage>
  );
}

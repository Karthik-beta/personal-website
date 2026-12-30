import { HelloPage, helloMetadata } from "@/components/hello/hello-page";
import { RaceDemo } from "@/components/home/demos/race";

export const metadata = helloMetadata("speed");

export default function Page() {
  return (
    <HelloPage ad="speed">
      <RaceDemo />
    </HelloPage>
  );
}

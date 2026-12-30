import { Footnotes } from "@/components/hello/footnotes";
import { HelloPage, helloMetadata } from "@/components/hello/hello-page";

export const metadata = helloMetadata("footnotes");

export default function Page() {
  return (
    <HelloPage ad="footnotes">
      <Footnotes />
    </HelloPage>
  );
}

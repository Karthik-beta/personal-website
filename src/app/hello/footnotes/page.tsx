import { Footnotes } from "@/components/hello/footnotes";
import { helloMetadata, HelloPoints, HelloShell } from "@/components/hello/hello-page";
import { TextLink, textLinkClasses } from "@/components/ui/text-link";
import { hello } from "@/content/hello";
import { site } from "@/lib/site";

export const metadata = helloMetadata("footnotes");

const { more, whole } = hello.footnotes;

export default function Page() {
  return (
    <HelloShell
      ad="footnotes"
      aside={
        <>
          <h2 className="text-xl font-medium tight-heading">{whole.title}</h2>
          <p>{whole.text}</p>
          <p className="flex gap-x-5">
            <TextLink href={site.resume}>Read the resume</TextLink>
            <a
              href={site.resumePdf}
              download={site.resumePdfName}
              data-track="resume_download"
              className={textLinkClasses()}
            >
              Download the PDF
            </a>
          </p>
        </>
      }
    >
      <Footnotes />
      <HelloPoints {...more} />
    </HelloShell>
  );
}

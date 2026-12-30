"use client";

import { MarginGrid } from "@/components/home/margin-grid";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { TextLink } from "@/components/ui/text-link";
import { site } from "@/lib/site";

export default function PageError({ retry }: { retry: () => void }) {
  return (
    <main id="content" className="py-16 lg:py-24">
      <Container>
        <MarginGrid margin="Error">
          <div className="grid max-w-[65ch] justify-items-start gap-4">
            <h1 className="text-3xl font-medium tight-heading">Something broke on this page</h1>
            <p className="text-lg">
              Trying again often fixes it. If it doesn&rsquo;t, please{" "}
              <TextLink href={`mailto:${site.email}`}>tell me</TextLink>.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button onClick={retry}>Try again</Button>
              <TextLink href="/" kind="action">
                Go to the home page
              </TextLink>
            </div>
          </div>
        </MarginGrid>
      </Container>
    </main>
  );
}

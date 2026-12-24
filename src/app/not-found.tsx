import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { TextLink } from "@/components/ui/text-link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="content" className="py-16 lg:py-24">
      <Container className="grid gap-5">
        <p className="text-muted">404</p>
        <h1 className="max-w-[22ch] text-display headline">
          This page never made it to production
        </h1>
        <p className="text-lg">The link may be old, or the address mistyped.</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <ButtonLink href="/">Go to the home page</ButtonLink>
          <TextLink href="/#work" kind="action">
            See the products
          </TextLink>
        </div>
      </Container>
    </main>
  );
}
